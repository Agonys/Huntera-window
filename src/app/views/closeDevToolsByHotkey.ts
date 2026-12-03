import type { Input, InputEvent, WebContents } from 'electron';
import { isDevToolsKey } from '../navigation/isDevToolsKey';

// Electron's types leave out the keys of keyboard events.
type KeyEvent = InputEvent & Input;

/** @see docs/decisions/app/devtools-hotkey.md */
export function closeDevToolsByHotkey(webContents: WebContents): void {
  webContents.on('devtools-opened', () => {
    webContents.devToolsWebContents?.on('input-event', (_event, input) => {
      if (input.type !== 'rawKeyDown' || !isDevToolsKey(input as KeyEvent)) return;

      setImmediate(() => webContents.closeDevTools());
    });
  });
}
