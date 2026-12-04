import { DEFAULT_SETTINGS } from '../../config/ui';
import type { GameViewSettings } from '../../shared/types';

type Listener = (settings: GameViewSettings) => void;

let current: GameViewSettings = DEFAULT_SETTINGS.gameViews;
let isListening = false;

const listeners: Listener[] = [];

function listen(): void {
  if (isListening) return;

  isListening = true;

  window.hunteraMultiview.onSettings((settings) => {
    current = settings;

    for (const listener of listeners) listener(settings);
  });
}

/** The app's settings for every game view, from the settings window. */
export const viewSettings = {
  get current(): GameViewSettings {
    return current;
  },

  /** Now, and again on every change. */
  onChange(listener: Listener): void {
    listeners.push(listener);
    listen();
    listener(current);
  },
};
