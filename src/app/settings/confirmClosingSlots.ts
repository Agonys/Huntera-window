import { dialog } from 'electron';
import { appState, type Slot } from '../state';

const BUTTONS = { CLOSE: 0, CANCEL: 1 };

/** Asks only when a character is in game in one of them. */
export async function confirmClosingSlots(slots: Slot[]): Promise<boolean> {
  const { window } = appState;
  const names = slots.map(({ name }) => name).filter(Boolean);

  if (!window || !names.length) return true;

  const { response } = await dialog.showMessageBox(window, {
    type: 'question',
    message: `Close ${names.join(' and ')}?`,
    detail: 'Slots outside the new layout are closed. They stay logged in for the next time.',
    buttons: ['Close', 'Cancel'],
    defaultId: BUTTONS.CANCEL,
    cancelId: BUTTONS.CANCEL,
    noLink: true,
  });

  return response === BUTTONS.CLOSE;
}
