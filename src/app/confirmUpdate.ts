import { dialog } from 'electron';
import { updater } from './services';
import { appState } from './state';

const BUTTONS = { RESTART: 0, LATER: 1 };

/** Restarting ends what the characters are doing on screen, so it asks first. */
export async function confirmUpdate(): Promise<void> {
  const { window } = appState;
  const version = updater.readyVersion;

  if (!window || !version) return;

  const { response } = await dialog.showMessageBox(window, {
    type: 'question',
    message: `Restart now to update to ${version}?`,
    detail:
      'All game views will close and open again. Otherwise it updates when you close the app.',
    buttons: ['Restart', 'Later'],
    defaultId: BUTTONS.LATER,
    cancelId: BUTTONS.LATER,
    noLink: true,
  });

  if (response === BUTTONS.RESTART) updater.install();
}
