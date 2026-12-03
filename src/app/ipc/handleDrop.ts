import { CHANNELS } from '../../shared/channels';
import type { DropAlert } from '../../shared/types';
import { dropStore, liveUpdates } from '../services';
import { appState } from '../state';
import { sanitizeDrop } from './sanitizeDrop';

export function handleDrop(message: unknown): void {
  const reportedDrop = sanitizeDrop(message);

  if (!reportedDrop) return;

  const { alertMs, ...drop } = reportedDrop;
  const storedDrop = dropStore.add(drop);

  if (alertMs !== null) {
    const alert: DropAlert = { ...storedDrop, durationMs: alertMs };

    appState.overlay?.webContents.send(CHANNELS.OVERLAY_ALERT, alert);
  }

  liveUpdates.addDrop(storedDrop);
}
