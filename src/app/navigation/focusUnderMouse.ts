import type { Event, MouseInputEvent } from 'electron';
import { isInteractiveOverview } from '../layout/isInteractiveOverview';
import { appState, type Slot } from '../state';

/**
 * In the interactive overview the keyboard goes to the window under the mouse.
 *
 * @see docs/decisions/app/interactive-overview.md
 */
export function focusUnderMouse(slot: Slot, _event: Event, mouse: MouseInputEvent): void {
  const { webContents } = slot.view;

  if (
    appState.focusedView !== 'overview' ||
    !isInteractiveOverview() ||
    mouse.type !== 'mouseMove' ||
    appState.modal
  )
    return;
  if (webContents.isFocused()) return;

  webContents.focus();
}
