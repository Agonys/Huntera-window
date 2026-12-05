import { readFileSync, writeFileSync } from 'node:fs';
import { version } from '../../package.json';
import { CHANGELOG } from '../config/changelog.mts';
import { openModal } from './navigation/openModal';
import { logger, settings } from './services';
import { getUnseenReleases } from './utils';

function readLastVersion(file: string): string | null {
  try {
    return readFileSync(file, 'utf8').trim() || null;
  } catch {
    return null;
  }
}

function saveVersion(file: string): void {
  try {
    writeFileSync(file, version);
  } catch (error) {
    logger.warn('the version could not be saved', error);
  }
}

/**
 * Opens What's new once after an update. Call after the settings are loaded.
 * @see docs/decisions/app/changelog.md
 */
export function showWhatsNew(lastVersionFile: string): void {
  const lastVersion = readLastVersion(lastVersionFile);

  if (lastVersion === version) return;

  saveVersion(lastVersionFile);

  const unseen = getUnseenReleases(CHANGELOG, {
    lastVersion,
    currentVersion: version,
    isFirstStart: settings.isFirstStart,
  });

  if (unseen.length) openModal('whats-new');
}
