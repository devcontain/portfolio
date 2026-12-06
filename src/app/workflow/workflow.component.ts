import { Component, OnInit, OnDestroy, signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { DevnextService } from '../shared/services/devnext.service';
import { Language } from '../global/language';

type GrowthMetric = 'hours' | 'commits' | 'sessions';

interface GrowthPoint {
  date: string;
  value: number;
}

@Component({
    selector: 'app-workflow',
    imports: [],
    templateUrl: './workflow.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './workflow.component.scss'
})
export class WorkflowComponent implements OnInit, OnDestroy {

  private readonly devnextService = inject(DevnextService);
  public readonly languageService = inject(Language);

  readonly serverOnline = this.devnextService.serverOnline;
  readonly currentProject = this.devnextService.currentProject;

  readonly sessionActive = this.devnextService.sessionActive;
  readonly sessionPaused = this.devnextService.sessionPaused;

  readonly sessionStatus = this.devnextService.sessionStatus;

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

  readonly growthMetric = signal<GrowthMetric>('sessions');
  readonly growthPeriod = signal<30 | 180 | 365>(30);

  readonly growthData = computed<GrowthPoint[]>(() => {
    const metric = this.growthMetric();
    const period = this.growthPeriod();

    const statistics = this.devnextService.statistics();

    if (!statistics) return [];

    const today = this.formatDateKey(new Date());

    const days = this.devnextService.contributions()
      .filter(day => day.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date));

    const getValue = (day: typeof days[number]): number => {
      switch (metric) {
        case 'hours':
          return day.developmentSeconds / 3600;

        case 'commits':
          return day.count;

        case 'sessions':
          return day.sessions;
      }
    };

    const recordedTotal = days.reduce(
      (total, day) => total + getValue(day),
      0
    );

    const historicalTotal = Math.max(
      0,
      statistics[metric].total - recordedTotal
    );

    let total = historicalTotal;

    const cumulative = days.map(day => {
      total += getValue(day);

      return {
        date: day.date,
        value: total
      };
    });

    const firstActivity = days.findIndex(day =>
      day.developmentSeconds > 0 ||
      day.count > 0 ||
      day.sessions > 0
    );

    if (firstActivity === -1 && historicalTotal === 0) {
      return [];
    }

    const startIndex = Math.max(
      0,
      cumulative.length - period,
      historicalTotal === 0 ? firstActivity : 0
    );

    const visible = cumulative.slice(startIndex);

    if (visible.length === 0) return [];

    const previousDate = new Date(
      `${visible[0].date}T00:00:00`
    );

    previousDate.setDate(previousDate.getDate() - 1);

    return [
      {
        date: this.formatDateKey(previousDate),
        value: startIndex > 0
          ? cumulative[startIndex - 1].value
          : historicalTotal
      },
      ...visible
    ];
  });

  readonly growthTotal = computed(() =>
    this.devnextService.statistics()?.[this.growthMetric()].total ?? 0
  );

  readonly growthMin = computed(() => {
    const first = this.growthData()[0]?.value ?? 0;

    return Math.floor(first);
  });

  readonly growthStep = computed(() =>
    Math.max(
      1,
      Math.ceil(
        (this.growthTotal() - this.growthMin()) / 4
      )
    )
  );

  readonly growthMax = computed(() =>
    this.growthMin() + this.growthStep() * 4
  );

  readonly growthTicks = computed(() =>
    Array.from({ length: 5 }, (_, index) => ({
      value: this.growthMax() - index * this.growthStep(),
      y: 20 + index * 45
    }))
  );

  getGrowthY(value: number): number {
    const min = this.growthMin();
    const max = this.growthMax();

    return 200 - (value - min) / (max - min) * 180;
  }

  readonly growthLine = computed(() => {
    const data = this.growthData();

    return data.map((point, index) => {
      const x = index / Math.max(1, data.length - 1) * 1000;
      const y = this.getGrowthY(point.value);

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