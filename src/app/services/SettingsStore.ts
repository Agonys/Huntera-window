import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { DEFAULT_SETTINGS } from '../../config/ui';
import type { AppSettings } from '../../shared/types';
import { sanitizeSettings } from '../utils';
import { logger } from './logger';

/** The app's settings, in settings.json in the data folder. */
export class SettingsStore {
  values: AppSettings = { ...DEFAULT_SETTINGS };

  /** No settings file yet: the app was just installed. */
  isFirstStart = false;

  private file: string | null = null;

  load(file: string): void {
    this.file = file;

    try {
      this.values = sanitizeSettings(JSON.parse(readFileSync(file, 'utf8')), DEFAULT_SETTINGS);
    } catch (error) {
      this.isFirstStart = (error as NodeJS.ErrnoException).code === 'ENOENT';

      if (!this.isFirstStart) logger.warn('settings could not be read; using the defaults', error);
    }
  }

  save(values: AppSettings): void {
    this.values = values;

    if (!this.file) return;

    const temporaryFile = `${this.file}.tmp`;

    try {
      writeFileSync(temporaryFile, JSON.stringify(values, null, 2));
      renameSync(temporaryFile, this.file);
    } catch (error) {
      logger.error('settings could not be saved', error);
    }
  }
}
