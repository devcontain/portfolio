import {
  Component,
  HostListener,
  OnInit,
  OnDestroy,
  signal,
  computed,
  effect,
  inject,
  untracked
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

  /**
   * Initializes a reactive effect to update the calendar
   * whenever new contribution data is received.
   */
  constructor() {
    effect(() => {
      const contributions =
        this.devnextService.contributions();

      untracked(() => {
        this.updateActivityData(contributions);
      });
    });
  }

  /**
   * Initializes the calendar and starts DevNext polling.
   */
  ngOnInit(): void {
    this.createCalendar();
    this.devnextService.start();
  }

  /**
   * Stops DevNext polling when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.devnextService.stop();
  }

  /**
   * Updates the activity data, calendar year and selected day.
   *
   * @param contributions - Daily contribution data from DevNext.
   */
  private updateActivityData(
    contributions: ContributionDay[]
  ): void {
    this.activityData = new Map(
      contributions.map(day => [day.date, day])
    );

    this.updateCalendarYear(contributions);
    this.createCalendar();
    this.updateSelectedDay();
  }

  /**
   * Updates the displayed calendar year based on the received data.
   *
   * @param contributions - Daily contribution data from DevNext.
   */
  private updateCalendarYear(
    contributions: ContributionDay[]
  ): void {
    if (contributions.length > 0) {
      this.calendarYear = Number(
        contributions[0].date.substring(0, 4)
      );
    }
  }

  /**
   * Refreshes the currently selected day with updated activity data.
   */
  private updateSelectedDay(): void {
    const selected = this.selectedDay();

    if (selected) {
      this.selectedDay.set(
        this.createActivityDay(
          new Date(`${selected.date}T00:00:00`)
        )
      );
    }
  }

  /**
   * Generates the calendar weeks, month labels and grid columns.
   */
  createCalendar(): void {
    this.calendarMonths = [];

    const days = this.createCalendarDays();

    this.completeCalendarWeek(days);

    this.calendarWeeks = this.createCalendarWeeks(days);

    this.calendarColumns =
      `repeat(${this.calendarWeeks.length}, minmax(0, 1fr))`;
  }

  /**
   * Creates all calendar days for the selected year,
   * including empty cells before the first day.
   *
   * @returns Calendar days with initial empty cells.
   */
  private createCalendarDays(): (ActivityDay | null)[] {
    const currentDay = new Date(this.calendarYear, 0, 1);
    const offset = (currentDay.getDay() + 6) % 7;

    const days: (ActivityDay | null)[] =
      Array(offset).fill(null);

    while (currentDay.getFullYear() === this.calendarYear) {
      this.addCalendarMonth(currentDay, days.length);

      days.push(this.createActivityDay(currentDay));

      currentDay.setDate(currentDay.getDate() + 1);
    }

    return days;
  }

  /**
   * Adds a month label when the first day of a month is reached.
   *
   * @param date - Current calendar date.
   * @param dayIndex - Position of the day in the calendar.
   */
  private addCalendarMonth(
    date: Date,
    dayIndex: number
  ): void {
    if (date.getDate() === 1) {
      this.calendarMonths.push({
        name: this.monthNames[date.getMonth()],
        column: Math.floor(dayIndex / 7) + 1
      });
    }
  }

  /**
   * Adds empty cells until the final calendar week is complete.
   *
   * @param days - Calendar days to be completed.
   */
  private completeCalendarWeek(
    days: (ActivityDay | null)[]
  ): void {
    while (days.length % 7 !== 0) {
      days.push(null);
    }
  }

  /**
   * Groups calendar days into weeks containing seven cells.
   *
   * @param days - Complete list of calendar days.
   * @returns Calendar weeks containing seven cells each.
   */
  private createCalendarWeeks(
    days: (ActivityDay | null)[]
  ): (ActivityDay | null)[][] {
    const weeks: (ActivityDay | null)[][] = [];

    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return weeks;
  }

  /**
   * Creates a calendar day containing its formatted date,
   * development time, sessions, commits and projects.
   *
   * @param date - Date of the calendar day.
   * @returns Formatted activity data for the specified day.
   */
  createActivityDay(date: Date): ActivityDay {
    const dateKey = this.formatDateKey(date);
    const activity = this.activityData.get(dateKey);

    const developmentMinutes = Math.floor(
      (activity?.developmentSeconds ?? 0) / 60
    );

    return {
      date: dateKey,
      dateLabel: this.formatDateLabel(date),
      developmentMinutes,
      duration: this.formatDevelopmentTime(developmentMinutes),
      sessions: activity?.sessions ?? 0,
      commits: activity?.count ?? 0,
      projects: activity?.projects ?? [],
      level: activity?.level ?? 0
    };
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
   * Formats a date for the calendar tooltip.
   *
   * @param date - Date to be formatted.
   * @returns Human-readable date in English.
   */
  private formatDateLabel(date: Date): string {
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  /**
   * Converts development minutes into hours and minutes.
   *
   * @param minutes - Total development time in minutes.
   * @returns Formatted duration, for example "2h 30m".
   */
  formatDevelopmentTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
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
   * Displays the activity tooltip for the selected calendar day.
   *
   * @param day - Selected calendar day.
   * @param event - Event triggered by the calendar element.
   */
  showTooltip(day: ActivityDay, event: Event): void {
    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();

    this.tooltipPosition.set(
      this.calculateTooltipPosition(rect, day)
    );

    this.selectedDay.set(day);
  }

  /**
   * Calculates the tooltip position relative to the calendar day.
   *
   * @param rect - Bounding rectangle of the calendar element.
   * @param day - Selected calendar day.
   * @returns Tooltip coordinates, arrow position and orientation.
   */
  private calculateTooltipPosition(
    rect: DOMRect,
    day: ActivityDay
  ): TooltipPosition {
    const tooltipWidth = Math.min(280, window.innerWidth - 32);
    const tooltipHeight = 210 + day.projects.length * 28;

    const center = rect.left + rect.width / 2;
    const below = rect.top < tooltipHeight + 24;

    const x = this.calculateTooltipX(center, tooltipWidth);

    const y = below
      ? rect.bottom + 12
      : rect.top - 12;

    return {
      x,
      y,
      arrow: center - x,
      below
    };
  }

  /**
   * Calculates the horizontal tooltip position while maintaining
   * a minimum distance from the viewport edges.
   *
   * @param center - Horizontal center of the calendar element.
   * @param tooltipWidth - Calculated width of the tooltip.
   * @returns Horizontal tooltip position in pixels.
   */
  private calculateTooltipX(
    center: number,
    tooltipWidth: number
  ): number {
    const x = center - tooltipWidth / 2;

    return Math.max(
      16,
      Math.min(x, window.innerWidth - tooltipWidth - 16)
    );
  }

  /**
   * Hides the currently displayed activity tooltip.
   */
  hideTooltip(): void {
    this.selectedDay.set(null);
  }

  /**
   * Closes the tooltip when the viewport is scrolled or resized.
   */
  @HostListener('window:scroll')
  @HostListener('window:resize')
  closeTooltip(): void {
    this.hideTooltip();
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