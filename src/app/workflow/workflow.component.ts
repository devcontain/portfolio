import {
  Component,
  HostListener,
  OnInit,
  OnDestroy,
  signal,
  computed,
  effect,
  inject
} from '@angular/core';

import {
  DevnextService,
  ContributionDay
} from '../shared/services/devnext.service';

import { Language } from '../global/language';

interface ActivityDay {
  date: string;
  dateLabel: string;
  developmentMinutes: number;
  duration: string;
  sessions: number;
  commits: number;
  projects: string[];
  level: number;
}

interface CalendarMonth {
  name: string;
  column: number;
}

interface TooltipPosition {
  x: number;
  y: number;
  arrow: number;
  below: boolean;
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

  calendarYear = new Date().getFullYear();

  calendarWeeks: (ActivityDay | null)[][] = [];
  calendarMonths: CalendarMonth[] = [];
  calendarColumns = '';

  activityLevels = [0, 1, 2, 3, 4];

  monthNames = [
    'JAN', 'FEB', 'MAR', 'APR',
    'MAY', 'JUN', 'JUL', 'AUG',
    'SEP', 'OCT', 'NOV', 'DEC'
  ];

  private activityData = new Map<string, ContributionDay>();

  selectedDay = signal<ActivityDay | null>(null);

  tooltipPosition = signal<TooltipPosition>({
    x: 0,
    y: 0,
    arrow: 0,
    below: false
  });

  constructor() {
    effect(() => {
      const contributions =
        this.devnextService.contributions();

      this.updateActivityData(contributions);
    });
  }

  ngOnInit(): void {
    this.createCalendar();
    this.devnextService.start();
  }

  ngOnDestroy(): void {
    this.devnextService.stop();
  }

  private updateActivityData(
    contributions: ContributionDay[]
  ): void {

    this.activityData = new Map(
      contributions.map(day => [day.date, day])
    );

    if (contributions.length > 0) {
      this.calendarYear = Number(
        contributions[0].date.substring(0, 4)
      );
    }

    this.createCalendar();

    const selected = this.selectedDay();

    if (selected) {
      this.selectedDay.set(
        this.createActivityDay(
          new Date(`${selected.date}T00:00:00`)
        )
      );
    }
  }

  createCalendar(): void {
    this.calendarWeeks = [];
    this.calendarMonths = [];

    const firstDay = new Date(this.calendarYear, 0, 1);
    const currentDay = new Date(this.calendarYear, 0, 1);
    const offset = (firstDay.getDay() + 6) % 7;

    const days: (ActivityDay | null)[] = [];

    for (let i = 0; i < offset; i++) {
      days.push(null);
    }

    while (currentDay.getFullYear() === this.calendarYear) {

      if (currentDay.getDate() === 1) {
        this.calendarMonths.push({
          name: this.monthNames[currentDay.getMonth()],
          column: Math.floor(days.length / 7) + 1
        });
      }

      days.push(this.createActivityDay(currentDay));

      currentDay.setDate(currentDay.getDate() + 1);
    }

    while (days.length % 7 !== 0) {
      days.push(null);
    }

    for (let i = 0; i < days.length; i += 7) {
      this.calendarWeeks.push(days.slice(i, i + 7));
    }

    this.calendarColumns =
      `repeat(${this.calendarWeeks.length}, minmax(0, 1fr))`;
  }

  createActivityDay(date: Date): ActivityDay {
    const dateKey = this.formatDateKey(date);

    const activity = this.activityData.get(dateKey);

    const developmentMinutes = Math.floor(
      (activity?.developmentSeconds ?? 0) / 60
    );

    return {
      date: dateKey,

      dateLabel: date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),

      developmentMinutes,

      duration: this.formatDevelopmentTime(
        developmentMinutes
      ),

      sessions: activity?.sessions ?? 0,
      commits: activity?.count ?? 0,
      projects: activity?.projects ?? [],
      level: activity?.level ?? 0
    };
  }

  formatDateKey(date: Date): string {
    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
      .padStart(2, '0');

    const day = String(date.getDate())
      .padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatDevelopmentTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  }

  formatSessionTime(totalSeconds: number): string {
    const elapsedSeconds = Math.max(
      0,
      Math.floor(totalSeconds)
    );

    const hours = Math.floor(elapsedSeconds / 3600);

    const minutes = Math.floor(
      (elapsedSeconds % 3600) / 60
    );

    const seconds = elapsedSeconds % 60;

    return (
      `${String(hours).padStart(2, '0')}:` +
      `${String(minutes).padStart(2, '0')}:` +
      `${String(seconds).padStart(2, '0')}`
    );
  }

  formatSessionDate(timestamp: string | null): string {
    if (!timestamp) {
      return '—';
    }

    const date = new Date(timestamp);

    const formattedDate = date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Europe/Berlin'
    });

    const formattedTime = date.toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Berlin'
    });

    return `${formattedDate} · ${formattedTime}`;
  }

  showTooltip(day: ActivityDay, event: Event): void {
    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();

    const tooltipWidth = Math.min(
      280,
      window.innerWidth - 32
    );

    const tooltipHeight = 210 + day.projects.length * 28;
    const center = rect.left + rect.width / 2;
    const below = rect.top < tooltipHeight + 24;

    let x = center - tooltipWidth / 2;

    x = Math.max(
      16,
      Math.min(x, window.innerWidth - tooltipWidth - 16)
    );

    const y = below
      ? rect.bottom + 12
      : rect.top - 12;

    this.tooltipPosition.set({
      x,
      y,
      arrow: center - x,
      below
    });

    this.selectedDay.set(day);
  }

  hideTooltip(): void {
    this.selectedDay.set(null);
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  closeTooltip(): void {
    this.hideTooltip();
  }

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