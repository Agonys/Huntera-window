import { app } from 'electron';
import { autoUpdater } from 'electron-updater';
import { UPDATES } from '../../config/updates';
import { logger } from './logger';

/**
 * Downloads new versions; the user decides when to restart.
 *
 * @see docs/decisions/app/updates.md
 */
export class Updater {
  /** The downloaded version, waiting for a restart. */
  readyVersion: string | null = null;

  start(onReady: () => void): void {
    if (!app.isPackaged) return;

    autoUpdater.logger = logger;
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.disableWebInstaller = true;

    autoUpdater.on('update-downloaded', ({ version }) => {
      this.readyVersion = version;
      onReady();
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

  private check(): void {
    // The updater logs its own errors; the next check tries again.
    autoUpdater.checkForUpdates().catch(() => undefined);
  }
}
