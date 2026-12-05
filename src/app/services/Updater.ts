import { app } from 'electron';
import { autoUpdater } from 'electron-updater';
import { UPDATES } from '../../config/updates';
import type { UpdateActivity } from '../../shared/types';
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

  private onChange: () => void = () => undefined;

  /** `onChange` runs whenever `readyVersion` or `activity` changes. */
  start(onChange: () => void): void {
    if (!app.isPackaged) return;

    this.onChange = onChange;

    autoUpdater.logger = logger;
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.disableWebInstaller = true;

    autoUpdater.on('checking-for-update', () => this.setActivity({ kind: 'checking' }));
    autoUpdater.on('update-not-available', () => this.setActivity(null));
    autoUpdater.on('error', () => this.setActivity(null));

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

  private setActivity(activity: UpdateActivity | null): void {
    this.activity = activity;
    this.onChange();
  }

  /** Whole percents, so the tab bar isn't redrawn on every chunk. */
  private setProgress(percent: number): void {
    const { activity } = this;
    const wholePercent = Math.floor(percent);

    if (activity?.kind !== 'downloading' || activity.percent === wholePercent) return;

    this.setActivity({ ...activity, percent: wholePercent });
  }

  private check(): void {
    // The updater logs its own errors; the next check tries again.
    autoUpdater.checkForUpdates().catch(() => undefined);
  }
}
