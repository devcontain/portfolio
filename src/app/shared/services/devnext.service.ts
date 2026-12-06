import { Injectable, signal, computed } from '@angular/core';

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
  private readonly requestError = signal<string | null>(null);
  private readonly currentTime = signal(Date.now());

  readonly data = this.snapshot.asReadonly();
  readonly error = this.requestError.asReadonly();

  /**
   * Determine whether the server is online based on the latest heartbeat
   * @returns {boolean} Whether the server heartbeat is within the allowed time range
   */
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

  /**
   * Retrieve the current or most recently recorded project
   * @returns {string} Project name or fallback value
   */
  readonly currentProject = computed(() => {
    const data = this.snapshot();

    return data?.statistics.session.project
      ?? data?.activityHistory.latestProject
      ?? '—';
  });

  /**
   * Retrieve the current development session status
   * @returns {'active' | 'paused' | 'inactive'} Current session status
   */
  readonly sessionStatus = computed(() => {
    return this.snapshot()?.statistics.session.status
      ?? 'inactive';
  });

  /**
   * Determine whether a development session is currently active
   * @returns {boolean} Whether the server is online and the session is active
   */
  readonly sessionActive = computed(() => {
    return this.serverOnline()
      && this.sessionStatus() === 'active';
  });

  /**
   * Determine whether a development session is currently paused
   * @returns {boolean} Whether the server is online and the session is paused
   */
  readonly sessionPaused = computed(() => {
    return this.serverOnline()
      && this.sessionStatus() === 'paused';
  });

  /**
   * Calculate the current session duration using the recorded duration
   * and the elapsed time since the statistics were generated
   * @returns {number} Current session duration in seconds
   */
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

  /**
   * Retrieve the duration of the most recently completed session
   * @returns {number} Latest session duration in seconds
   */
  readonly latestSessionSeconds = computed(() => {
    return this.snapshot()?.statistics.latestSessionSeconds
      ?? 0;
  });

  /**
   * Retrieve the end timestamp of the most recently completed session
   * @returns {string | null} Session end timestamp or null
   */
  readonly latestSessionEndedAt = computed(() => {
    return this.snapshot()?.statistics.latestSessionEndedAt
      ?? null;
  });

  /**
   * Retrieve the recorded daily development contributions
   * @returns {ContributionDay[]} List of daily contributions
   */
  readonly contributions = computed(() => {
    return this.snapshot()?.activityHistory.contributions
      ?? [];
  });

  /**
   * Retrieve the recorded Git activity history
   * @returns {GitLogEntry[]} List of Git activity entries
   */
  readonly gitLog = computed(() => {
    return this.snapshot()?.activityHistory.gitLog
      ?? [];
  });

  /**
   * Retrieve the latest development statistics
   * @returns {DevNextStatistics | null} Development statistics or null
   */
  readonly statistics = computed(() => {
    return this.snapshot()?.statistics
      ?? null;
  });

  /**
   * Initialize snapshot polling and the session clock
   * while preventing duplicate polling timers
   * @returns {void}
   */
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

  /**
   * Stop snapshot polling and the session clock
   * and abort any ongoing snapshot request
   * @returns {void}
   */
  stop(): void {
    clearInterval(this.pollingTimer);
    clearInterval(this.clockTimer);

    this.pollingTimer = undefined;
    this.clockTimer = undefined;

    this.requestController?.abort();
  }

  /**
   * Load the latest snapshot while preventing concurrent requests
   * @returns {Promise<void>}
   */
  private async loadSnapshot(): Promise<void> {
    if (this.requestRunning) {
      return;
    }

    this.requestRunning = true;

    const controller = new AbortController();
    this.requestController = controller;

    await this.executeRequest(controller);
  }

  /**
   * Execute the snapshot request with timeout and error handling
   * @param {AbortController} controller Request cancellation controller
   * @returns {Promise<void>}
   */
  private async executeRequest(controller: AbortController): Promise<void> {
    const timeout = setTimeout(() => {
      controller.abort();
    }, this.requestTimeout);

    try {
      await this.updateSnapshot(controller);

      if (!controller.signal.aborted) {
        this.requestError.set(null);
      }
    } catch (error) {
      this.handleRequestError(error);
    } finally {
      this.finishRequest(timeout);
    }
  }

  /**
 * Store the request error for subsequent inspection
 * @param {unknown} error Error thrown during the snapshot request
 * @returns {void}
 */
  private handleRequestError(error: unknown): void {
    this.requestError.set(
      error instanceof Error
        ? error.message
        : 'DevNext: Unknown request error'
    );
  }

  /**
   * Fetch and validate the latest snapshot before updating the service state
   * @param {AbortController} controller Request cancellation controller
   * @returns {Promise<void>}
   * @throws {Error} If the received snapshot is invalid
   */
  private async updateSnapshot(controller: AbortController): Promise<void> {
    const data = await this.fetchSnapshot(controller);

    if (!this.isSnapshotValid(data)) {
      throw new Error('DevNext: Invalid snapshot');
    }

    if (!controller.signal.aborted) {
      this.snapshot.set(data);
    }
  }

  /**
   * Fetch the latest DevNext snapshot from the API without using cached data
   * @param {AbortController} controller Request cancellation controller
   * @returns {Promise<DevNextSnapshot>} Retrieved API snapshot
   * @throws {Error} If the HTTP response indicates a failure
   */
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

  /**
   * Validate the snapshot version, heartbeat timestamp,
   * development statistics and activity history
   * @param {DevNextSnapshot} data Snapshot to validate
   * @returns {boolean} Whether the checked snapshot requirements are met
   */
  private isSnapshotValid(data: DevNextSnapshot): boolean {
    return !!data
      && data.version === 1
      && Number.isFinite(Date.parse(data.heartbeatAt))
      && this.isStatisticsValid(data.statistics)
      && this.isActivityHistoryValid(data.activityHistory);
  }

  /**
   * Validate the statistics timestamp, session state,
   * statistic counters and latest session duration
   * @param {DevNextStatistics} data Development statistics to validate
   * @returns {boolean} Whether the checked statistics requirements are met
   */
  private isStatisticsValid(data: DevNextStatistics): boolean {
    return !!data
      && Number.isFinite(Date.parse(data.generatedAt))
      && this.isSessionValid(data.session)
      && this.isCounterValid(data.commits)
      && this.isCounterValid(data.sessions)
      && this.isCounterValid(data.hours)
      && Number.isFinite(data.latestSessionSeconds);
  }

  /**
   * Validate the session status and ensure a non-negative session duration
   * @param {SessionStatistics} session Session statistics to validate
   * @returns {boolean} Whether the session status and duration are valid
   */
  private isSessionValid(session: SessionStatistics): boolean {
    return !!session
      && ['active', 'paused', 'inactive'].includes(session.status)
      && Number.isFinite(session.durationSeconds)
      && session.durationSeconds >= 0;
  }

  /**
   * Validate that weekly and total statistic values are finite and non-negative
   * @param {StatisticCounter} counter Statistic counter to validate
   * @returns {boolean} Whether both counter values are valid
   */
  private isCounterValid(counter: StatisticCounter): boolean {
    return !!counter
      && Number.isFinite(counter.week)
      && Number.isFinite(counter.total)
      && counter.week >= 0
      && counter.total >= 0;
  }

  /**
   * Validate that the activity history contains Git log and contribution arrays
   * @param {ActivityHistory} history Activity history to validate
   * @returns {boolean} Whether both required arrays are present
   */
  private isActivityHistoryValid(history: ActivityHistory): boolean {
    return !!history
      && Array.isArray(history.gitLog)
      && Array.isArray(history.contributions);
  }

  /**
   * Clear the request timeout and reset the request state
   * @param {ReturnType<typeof setTimeout>} timeout Request timeout reference
   * @returns {void}
   */
  private finishRequest(
    timeout: ReturnType<typeof setTimeout>
  ): void {
    clearTimeout(timeout);

    this.requestRunning = false;
    this.requestController = undefined;
  }
}