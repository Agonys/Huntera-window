import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { WINDOW_SPOTS } from '../../config/app';
import type { WindowSpot, WindowSpots } from '../../shared/types';
import { isWindowName, sanitizeWindowSpot } from '../ipc/sanitizeWindowSpot';
import { logger } from './logger';

/**
 * Where the game windows were left, shared by every game view; in window-spots.json.
 * @see docs/decisions/tweaks/window-positions.md
 */
export class WindowSpotStore {
  spots: WindowSpots = {};

  private file: string | null = null;

  load(file: string): void {
    this.file = file;

    try {
      const values = Object(JSON.parse(readFileSync(file, 'utf8'))) as Record<string, unknown>;

      for (const [name, value] of Object.entries(values)) {
        const spot = sanitizeWindowSpot(value);

        if (isWindowName(name) && spot) this.spots[name] = spot;
      }
    } catch (error) {
      const isFirstStart = (error as NodeJS.ErrnoException).code === 'ENOENT';

      if (!isFirstStart) logger.warn('window spots could not be read', error);
    }
  }

  save(name: string, spot: WindowSpot): void {
    const isNew = !(name in this.spots);

    if (isNew && Object.keys(this.spots).length >= WINDOW_SPOTS.MAX_WINDOWS) return;

    this.spots = { ...this.spots, [name]: spot };
    this.write();
  }

  private write(): void {
    if (!this.file) return;

    const temporaryFile = `${this.file}.tmp`;

    try {
      writeFileSync(temporaryFile, JSON.stringify(this.spots, null, 2));
      renameSync(temporaryFile, this.file);
    } catch (error) {
      logger.error('window spots could not be saved', error);
    }
  }
}
