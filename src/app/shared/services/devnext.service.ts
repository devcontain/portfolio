import { Injectable, signal, computed } from '@angular/core';

// ============================================================
// Interfaces
// ============================================================

export interface StatisticCounter {
  week: number;
  total: number;
}

export interface SessionStatistics {
  status: 'active' | 'paused' | 'inactive';
  project: string | null;
  startedAt: string | null;
  durationSeconds: number;
}

export interface DevNextStatistics {
  generatedAt: string;
  session: SessionStatistics;
  commits: StatisticCounter;
  sessions: StatisticCounter;
  hours: StatisticCounter;
  latestSessionSeconds: number;
  latestSessionEndedAt: string | null;
}

export interface GitLogEntry {
  hash: string;
  message: string;
  project: string;
  committedAt: string;
  type: 'session' | 'commit';
}

export interface ContributionDay {
  date: string;
  developmentSeconds: number;
  sessions: number;
  count: number;
  projects: string[];
  level: number;
}

export interface ActivityHistory {
  latestProject: string | null;
  latestCommitAt: string | null;
  gitLog: GitLogEntry[];
  contributions: ContributionDay[];
}

export interface DevNextSnapshot {
  version: number;
  heartbeatAt: string;
  receivedAt: string;
  statistics: DevNextStatistics;
  activityHistory: ActivityHistory;
}

@Injectable({
  providedIn: 'root'
})
export class DevnextService {

  private readonly apiUrl =
    'https://devcontain.de/api/devnext/status.json';

  private readonly pollingInterval = 10_000;
  private readonly offlineThreshold = 90_000;
  private readonly requestTimeout = 8_000;

  private pollingTimer?: ReturnType<typeof setInterval>;
  private clockTimer?: ReturnType<typeof setInterval>;

  private requestRunning = false;
  private requestController?: AbortController;

  private readonly snapshot = signal<DevNextSnapshot | null>(null);
  private readonly currentTime = signal(Date.now());

  readonly data = this.snapshot.asReadonly();

  readonly serverOnline = computed(() => {
    const data = this.snapshot();

    if (!data) {
      return false;
    }

    const heartbeat = Date.parse(data.heartbeatAt);
    const difference = this.currentTime() - heartbeat;

    return Number.isFinite(heartbeat)
      && difference >= -30_000
      && difference < this.offlineThreshold;
  });

  readonly currentProject = computed(() => {
    const data = this.snapshot();

    return data?.statistics.session.project
      ?? data?.activityHistory.latestProject
      ?? '—';
  });

  readonly sessionStatus = computed(() => {
    return this.snapshot()?.statistics.session.status
      ?? 'inactive';
  });

  readonly sessionActive = computed(() => {
    return this.serverOnline()
      && this.sessionStatus() === 'active';
  });

  readonly sessionPaused = computed(() => {
    return this.serverOnline()
      && this.sessionStatus() === 'paused';
  });

  readonly currentSessionSeconds = computed(() => {
    const data = this.snapshot();

    if (!data || this.sessionStatus() === 'inactive') {
      return 0;
    }

    const duration = data.statistics.session.durationSeconds;

    if (!this.sessionActive()) {
      return duration;
    }

    const generatedAt = Date.parse(
      data.statistics.generatedAt
    );

    const elapsed = Math.max(
      0,
      Math.floor(
        (this.currentTime() - generatedAt) / 1000
      )
    );

    return duration + elapsed;
  });

  readonly latestSessionSeconds = computed(() => {
    return this.snapshot()?.statistics.latestSessionSeconds
      ?? 0;
  });

  readonly latestSessionEndedAt = computed(() => {
    return this.snapshot()?.statistics.latestSessionEndedAt
      ?? null;
  });

  readonly contributions = computed(() => {
    return this.snapshot()?.activityHistory.contributions
      ?? [];
  });

  readonly gitLog = computed(() => {
    return this.snapshot()?.activityHistory.gitLog
      ?? [];
  });

  readonly statistics = computed(() => {
    return this.snapshot()?.statistics
      ?? null;
  });

  start(): void {
    if (this.pollingTimer !== undefined) {
      return;
    }

    this.currentTime.set(Date.now());

    void this.loadSnapshot();

    this.pollingTimer = setInterval(() => {
      void this.loadSnapshot();
    }, this.pollingInterval);

    this.clockTimer = setInterval(() => {
      this.currentTime.set(Date.now());
    }, 1000);
  }

  stop(): void {
    clearInterval(this.pollingTimer);
    clearInterval(this.clockTimer);

    this.pollingTimer = undefined;
    this.clockTimer = undefined;

    this.requestController?.abort();
  }

  private async loadSnapshot(): Promise<void> {
    if (this.requestRunning) {
      return;
    }

    this.requestRunning = true;

    const controller = new AbortController();
    this.requestController = controller;

    const timeout = setTimeout(() => {
      controller.abort();
    }, this.requestTimeout);

    try {
      await this.updateSnapshot(controller);
    } catch (error) {

    } finally {
      this.finishRequest(timeout);
    }
  }

  private async updateSnapshot(controller: AbortController): Promise<void> {
    const data = await this.fetchSnapshot(controller);

    if (!this.isSnapshotValid(data)) {
      throw new Error('DevNext: Invalid snapshot');
    }

    if (!controller.signal.aborted) {
      this.snapshot.set(data);
    }
  }

  private async fetchSnapshot(
    controller: AbortController
  ): Promise<DevNextSnapshot> {
    const response = await fetch(this.apiUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`DevNext: HTTP ${response.status}`);
    }

    return response.json();
  }

  private isSnapshotValid(data: DevNextSnapshot): boolean {
    return data.version === 1
      && Number.isFinite(Date.parse(data.heartbeatAt))
      && Number.isFinite(Date.parse(data.statistics?.generatedAt))
      && !!data.statistics?.session
      && Array.isArray(data.activityHistory?.contributions);
  }

  private finishRequest(
    timeout: ReturnType<typeof setTimeout>
  ): void {
    clearTimeout(timeout);

    this.requestRunning = false;
    this.requestController = undefined;
  }
}