import { Component, OnInit, OnDestroy, signal, computed, inject } from '@angular/core';
import { DevnextService } from '../shared/services/devnext.service';
import { Language } from '../global/language';

type GrowthMetric = 'hours' | 'commits' | 'sessions';

interface GrowthPoint {
  date: string;
  value: number;
}

@Component({
  selector: 'app-workflow',
  standalone: true,
  imports: [],
  templateUrl: './workflow.component.html',
  styleUrl: './workflow.component.scss'
})
export class WorkflowComponent implements OnInit, OnDestroy {

  private readonly devnextService = inject(DevnextService);
  public readonly languageService = inject(Language);

  readonly serverOnline = this.devnextService.serverOnline;
  readonly currentProject = this.devnextService.currentProject;

  readonly sessionActive = this.devnextService.sessionActive;
  readonly sessionPaused = this.devnextService.sessionPaused;

  readonly currentSessionTime = computed(() =>
    this.formatSessionTime(
      this.devnextService.currentSessionSeconds()
    )
  );

  readonly latestSession = computed(() => ({
    duration: this.formatSessionTime(
      this.devnextService.latestSessionSeconds()
    ),

    date: this.formatSessionDate(
      this.devnextService.latestSessionEndedAt()
    )
  }));

  readonly calendarYear = computed(() =>
    Number(
      this.devnextService.contributions()[0]?.date.substring(0, 4)
      ?? new Date().getFullYear()
    )
  );

  readonly growthMetric = signal<GrowthMetric>('hours');

  readonly growthData = computed<GrowthPoint[]>(() => {
    const metric = this.growthMetric();
    const today = this.formatDateKey(new Date());

    const days = this.devnextService.contributions()
      .filter(day => day.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date));

    const firstActivity = days.findIndex(day =>
      day.developmentSeconds > 0 ||
      day.count > 0 ||
      day.sessions > 0
    );

    if (firstActivity === -1) return [];

    let total = 0;

    return days.slice(firstActivity).map(day => {
      switch (metric) {
        case 'hours':
          total += day.developmentSeconds / 3600;
          break;

        case 'commits':
          total += day.count;
          break;

        case 'sessions':
          total += day.sessions;
          break;
      }

      return {
        date: day.date,
        value: total
      };
    });
  });

  readonly growthTotal = computed(() => {
    const data = this.growthData();
    return data[data.length - 1]?.value ?? 0;
  });

  readonly growthMax = computed(() =>
    Math.max(1, this.growthTotal())
  );

  readonly growthLine = computed(() => {
    const data = this.growthData();
    const max = this.growthMax();

    if (data.length === 1) {
      const y = 200 - data[0].value / max * 180;
      return `M 0 200 L 1000 ${y}`;
    }

    return data.map((point, index) => {
      const x = index / (data.length - 1) * 1000;
      const y = 200 - point.value / max * 180;

      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  });

  readonly growthArea = computed(() => {
    const line = this.growthLine();

    return line
      ? `${line} L 1000 200 L 0 200 Z`
      : '';
  });

  /**
   * Initializes the calendar and starts DevNext polling.
   */
  ngOnInit(): void {
    this.devnextService.start();
  }

  /**
   * Stops DevNext polling when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.devnextService.stop();
  }

  /**
   * Formats a date as a local calendar key.
   *
   * @param date - Date to be formatted.
   * @returns Date in YYYY-MM-DD format.
   */
  formatDateKey(date: Date): string {
    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
      .padStart(2, '0');

    const day = String(date.getDate())
      .padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  /**
   * Converts session seconds into a digital time format.
   *
   * @param totalSeconds - Total session duration in seconds.
   * @returns Formatted duration in HH:MM:SS format.
   */
  formatSessionTime(totalSeconds: number): string {
    const elapsedSeconds = Math.max(
      0,
      Math.floor(totalSeconds)
    );

    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor((elapsedSeconds % 3600) / 60);
    const seconds = elapsedSeconds % 60;

    return [hours, minutes, seconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  }

  /**
   * Formats a session timestamp using the Europe/Berlin time zone.
   *
   * @param timestamp - Session timestamp or null.
   * @returns Formatted date and time or a placeholder.
   */
  formatSessionDate(timestamp: string | null): string {
    if (!timestamp) {
      return '—';
    }

    const date = new Date(timestamp);

    return `${this.formatSessionDatePart(date)} · ` +
      `${this.formatSessionTimePart(date)}`;
  }

  /**
   * Formats the date portion of a session timestamp.
   *
   * @param date - Session date.
   * @returns Date in DD.MM.YYYY format.
   */
  private formatSessionDatePart(date: Date): string {
    return date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Europe/Berlin'
    });
  }

  /**
   * Formats the time portion of a session timestamp.
   *
   * @param date - Session date.
   * @returns Time in HH:MM format.
   */
  private formatSessionTimePart(date: Date): string {
    return date.toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Berlin'
    });
  }

  /**
   * Smoothly scrolls to the element with the specified ID.
   *
   * @param id - ID of the target element.
   */
  scrollToId(id: string): void {
    const sliderElement = document.getElementById(id);

    if (sliderElement) {
      const offsetTop = sliderElement.offsetTop;

      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  }
}