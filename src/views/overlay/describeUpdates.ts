import type { OverlayState } from '../../shared/types';

type UpdateState = Pick<
  OverlayState,
  'updateVersion' | 'updateActivity' | 'updateResult' | 'isInstalled'
>;

/** The line under the version in the settings. */
export function describeUpdates({
  updateVersion,
  updateActivity,
  updateResult,
  isInstalled,
}: UpdateState): string {
  if (!isInstalled) return 'Running from source, so it doesn’t update itself.';
  if (updateVersion) return `${updateVersion} is downloaded and installs when you restart.`;
  if (updateActivity?.kind === 'checking') return 'Checking for updates…';

  if (updateActivity?.kind === 'downloading') {
    return `Downloading ${updateActivity.version} (${updateActivity.percent}%).`;
  }

  if (updateResult === 'up-to-date') return 'You have the newest version.';
  if (updateResult === 'failed') return 'The check failed. Try again later.';

  return 'Updates itself from the GitHub releases.';
}
