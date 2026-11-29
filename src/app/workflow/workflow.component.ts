import { Component, HostListener, OnInit, OnDestroy, signal } from '@angular/core';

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

interface ActivityData {
  developmentMinutes: number;
  sessions: number;
  commits: number;
  projects: string[];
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

  serverOnline = true;
  currentProject = 'Join – Angular Migration';

  sessionActive = signal(true);
  currentSessionTime = signal('01:37:24');
  latestSession = {
    duration: '03:24:18',
    date: '26.11.2026 · 23:48'
  };

  private sessionStartedAt = Date.now() - 5844000;
  private sessionInterval?: ReturnType<typeof setInterval>;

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


  selectedDay = signal<ActivityDay | null>(null);

  tooltipPosition = signal<TooltipPosition>({
    x: 0,
    y: 0,
    arrow: 0,
    below: false
  });

  activityData: Record<string, ActivityData> = {

    '2026-11-26': {
      developmentMinutes: 384,
      sessions: 3,
      commits: 8,
      projects: ['Join – Angular Migration']
    },

    '2026-11-27': {
      developmentMinutes: 245,
      sessions: 2,
      commits: 4,
      projects: ['Mindora']
    },

    '2026-11-28': {
      developmentMinutes: 192,
      sessions: 1,
      commits: 3,
      projects: ['Portfolio – Workflow']
    }

  };

  ngOnInit(): void {
    this.createCalendar();
    this.startSessionTimer();
  }

  ngOnDestroy(): void {
    clearInterval(this.sessionInterval);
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

    const activity = this.activityData[dateKey] ?? {
      developmentMinutes: 0,
      sessions: 0,
      commits: 0,
      projects: []
    };

    return {
      date: dateKey,

      dateLabel: date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),

      developmentMinutes: activity.developmentMinutes,
      duration: this.formatDevelopmentTime(
        activity.developmentMinutes
      ),

      sessions: activity.sessions,
      commits: activity.commits,
      projects: activity.projects,
      level: this.getActivityLevel(
        activity.developmentMinutes
      )
    };

  }

  getActivityLevel(minutes: number): number {

    if (minutes === 0) {
      return 0;
    }

    if (minutes < 60) {
      return 1;
    }

    if (minutes < 180) {
      return 2;
    }

    if (minutes < 360) {
      return 3;
    }

    return 4;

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

  /* CURRENT SESSION TIMER */

  startSessionTimer(): void {
    this.updateSessionTime();
    this.sessionInterval = setInterval(() => {
      if (this.sessionActive()) {
        this.updateSessionTime();
      }
    }, 1000);
  }

  updateSessionTime(): void {
    const elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - this.sessionStartedAt) / 1000)
    );

    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor(
      (elapsedSeconds % 3600) / 60
    );

    const seconds = elapsedSeconds % 60;
    this.currentSessionTime.set(
      `${String(hours).padStart(2, '0')}:` +
      `${String(minutes).padStart(2, '0')}:` +
      `${String(seconds).padStart(2, '0')}`
    );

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

  scrollToId(id: string) {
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