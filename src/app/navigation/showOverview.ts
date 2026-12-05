import { OVERVIEW_LOADING } from '../../config/ui';
import { layoutViews } from '../layout/layoutViews';
import { waitForFrames } from '../layout/waitForFrames';
import { waitForViewSize } from '../layout/waitForViewSize';
import { sendOverlayState } from '../sendOverlayState';
import { appState } from '../state';
import { focusSlot } from './focusSlot';
import { transitions } from './transitions';

const FIRST_SLOT = 0;
const OVERLAY_PAINT_FRAMES = 2;

function coverWithOverlay(): void {
  const { window, overlay } = appState;

  if (!window || !overlay) return;

  const { width, height } = window.getContentBounds();

  overlay.setBounds({ x: 0, y: 0, width, height });
  sendOverlayState();
}

function isStillCurrent(transition: number): boolean {
  return transitions.isCurrent(transition) && appState.focusedView === 'overview';
}

/** @see docs/decisions/app/stacked-game-views.md */
export async function showOverview(): Promise<void> {
  const hasOneSlot = appState.slots.length === 1;
  const wasOverview = appState.focusedView === 'overview';

  if (hasOneSlot) {
    await focusSlot(FIRST_SLOT);
    return;
  }

  appState.focusedView = 'overview';
  appState.modal = null;
  appState.openingSlot = null;
  appState.overlay?.webContents.focus();

  if (wasOverview || !appState.overlay) {
    layoutViews();
    return;
  }

  const transition = transitions.start();
  const { READY_FRAMES, TIMEOUT_MS } = OVERVIEW_LOADING;

  // Spinners first, over the views as they are.
  appState.isOverviewLoading = true;
  coverWithOverlay();
  await waitForFrames(appState.overlay.webContents, OVERLAY_PAINT_FRAMES, TIMEOUT_MS);

  if (!isStillCurrent(transition)) return;

  // Then the views shrink behind them.
  layoutViews();

  await Promise.all(
    appState.slots.map(({ view }) => waitForViewSize(view, READY_FRAMES, TIMEOUT_MS)),
  );

  if (!isStillCurrent(transition)) return;

  appState.isOverviewLoading = false;
  sendOverlayState();
}
