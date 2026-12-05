import type { OverlayState } from '../../shared/types';

export interface UpdateBadge {
  text: string;
  title: string;
  /** Only a downloaded version can be installed. */
  isReady: boolean;
}

/** A downloaded version comes first: later checks run while it waits. */
export function getUpdateBadge({
  updateVersion,
  updateActivity,
}: Pick<OverlayState, 'updateVersion' | 'updateActivity'>): UpdateBadge | null {
  if (updateVersion) {
    return {
      text: `${updateVersion} ready · Restart`,
      title: 'A new version is downloaded. It also updates when you close the app.',
      isReady: true,
    };
  }

  if (updateActivity?.kind === 'checking') {
    return {
      text: 'Checking for updates…',
      title: 'Looking for a new version on GitHub.',
      isReady: false,
    };
  }

  if (updateActivity?.kind === 'downloading') {
    return {
      text: `Downloading ${updateActivity.version} · ${updateActivity.percent}%`,
      title: 'A new version is downloading. You can keep playing.',
      isReady: false,
    };
  }

  return null;
}
