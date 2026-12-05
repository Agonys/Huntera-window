import { compareVersions } from '../../shared/utils';
import type { Release } from '../../shared/types';

interface Start {
  /** null when no version was saved yet. */
  lastVersion: string | null;
  currentVersion: string;
  /** Nothing in the data folder: a new install, not an update. */
  isFirstStart: boolean;
}

/**
 * The releases a player hasn't seen yet, newest first.
 * @see docs/decisions/app/changelog.md
 */
export function getUnseenReleases(
  changelog: Release[],
  { lastVersion, currentVersion, isFirstStart }: Start,
): Release[] {
  if (isFirstStart) return [];

  const released = changelog.filter(({ version }) => compareVersions(version, currentVersion) <= 0);

  if (lastVersion === null) return released.slice(0, 1);

  return released.filter(({ version }) => compareVersions(version, lastVersion) > 0);
}
