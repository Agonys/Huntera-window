import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { LOOT_PRESETS } from '../../config/app';
import type { LootPreset, NewLootPreset } from '../../shared/types';
import { sanitizeLootPreset } from '../ipc/sanitizeLootPreset';
import { logger } from './logger';

/**
 * Loot rules saved from any game view, in loot-presets.json in the data folder.
 * @see docs/decisions/tweaks/loot-presets.md
 */
export class LootPresetStore {
  /** The newest first. */
  presets: LootPreset[] = [];

  private file: string | null = null;

  load(file: string): void {
    this.file = file;

    try {
      const values: unknown = JSON.parse(readFileSync(file, 'utf8'));
      const presets = Array.isArray(values) ? values.map(sanitizeLootPreset) : [];

      this.presets = presets.filter((preset) => preset !== null).slice(0, LOOT_PRESETS.MAX_PRESETS);
    } catch (error) {
      const isFirstStart = (error as NodeJS.ErrnoException).code === 'ENOENT';

      if (!isFirstStart) logger.warn('loot presets could not be read', error);
    }
  }

  /** Replaces what the same character saved for the same place. */
  save(preset: NewLootPreset): LootPreset {
    const saved: LootPreset = { id: randomUUID(), savedAt: Date.now(), ...preset };
    const others = this.presets.filter(
      (old) => old.huntId !== saved.huntId || old.character !== saved.character,
    );

    this.presets = [saved, ...others].slice(0, LOOT_PRESETS.MAX_PRESETS);
    this.write();

    return saved;
  }

  delete(id: unknown): boolean {
    const count = this.presets.length;

    this.presets = this.presets.filter((preset) => preset.id !== id);

    if (this.presets.length === count) return false;

    this.write();
    return true;
  }

  private write(): void {
    if (!this.file) return;

    const temporaryFile = `${this.file}.tmp`;

    try {
      writeFileSync(temporaryFile, JSON.stringify(this.presets, null, 2));
      renameSync(temporaryFile, this.file);
    } catch (error) {
      logger.error('loot presets could not be saved', error);
    }
  }
}
