import { app } from 'electron';
import { autoUpdater } from 'electron-updater';
import { UPDATES } from '../../config/updates';
import type { UpdateActivity, UpdateResult } from '../../shared/types';
import { logger } from './logger';

/**
 * Downloads new versions; the user decides when to restart.
 *
 * @see docs/decisions/app/updates.md
 */
export class Updater {
  /** The downloaded version, waiting for a restart. */
  readyVersion: string | null = null;
  activity: UpdateActivity | null = null;
  /** How the last check ended when it found nothing; shown in the settings. */
  result: UpdateResult | null = null;

  private isStarted = false;

  private onChange: () => void = () => undefined;

  /** `onChange` runs whenever `readyVersion` or `activity` changes. */
  start(onChange: () => void): void {
    if (!app.isPackaged) return;

    this.isStarted = true;
    this.onChange = onChange;

    autoUpdater.logger = logger;
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.disableWebInstaller = true;

    autoUpdater.on('checking-for-update', () => this.setActivity({ kind: 'checking' }, null));
    autoUpdater.on('update-not-available', () => this.setActivity(null, 'up-to-date'));
    autoUpdater.on('error', () => this.setActivity(null, 'failed'));

    autoUpdater.on('update-available', ({ version }) => {
      this.setActivity({ kind: 'downloading', version, percent: 0 });
    });

    autoUpdater.on('download-progress', ({ percent }) => this.setProgress(percent));

    autoUpdater.on('update-downloaded', ({ version }) => {
      this.readyVersion = version;
      this.setActivity(null);
    });

    setTimeout(() => this.check(), UPDATES.FIRST_CHECK_MS);
    setInterval(() => this.check(), UPDATES.CHECK_INTERVAL_MS);
  }

  install(): void {
    if (!this.readyVersion) return;

    const isSilent = true;
    const runAfterInstall = true;

    autoUpdater.quitAndInstall(isSilent, runAfterInstall);
  }

  /** Now, also from the settings; a download that is found starts by itself. */
  check(): void {
    if (!this.isStarted || this.activity || this.readyVersion) return;

    // The updater logs its own errors; the next check tries again.
    autoUpdater.checkForUpdates().catch(() => undefined);
  }

  private setActivity(activity: UpdateActivity | null, result = this.result): void {
    this.activity = activity;
    this.result = result;
    this.onChange();
  }

  /** Whole percents, so the tab bar isn't redrawn on every chunk. */
  private setProgress(percent: number): void {
    const { activity } = this;
    const wholePercent = Math.floor(percent);

    if (activity?.kind !== 'downloading' || activity.percent === wholePercent) return;

    this.setActivity({ ...activity, percent: wholePercent });
  }
}
