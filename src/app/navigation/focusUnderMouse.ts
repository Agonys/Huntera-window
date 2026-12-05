import type { Event, MouseInputEvent } from 'electron';
import { settings } from '../services';
import { appState, type Slot } from '../state';

/**
 * In the interactive overview the keyboard goes to the window under the mouse.
 *
 * @see docs/decisions/app/interactive-overview.md
 */
export function focusUnderMouse(slot: Slot, _event: Event, mouse: MouseInputEvent): void {
  const isInteractive = appState.focusedView === 'overview' && settings.values.interactiveOverview;
  const { webContents } = slot.view;

  if (!isInteractive || mouse.type !== 'mouseMove' || appState.modal) return;
  if (webContents.isFocused()) return;

  webContents.focus();
}
