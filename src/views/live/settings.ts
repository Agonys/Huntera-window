import { LIVE_SETTINGS_KEY } from '../../config/storageKeys';
import { LIVE_DEFAULT_SETTINGS } from '../../config/ui';

type LiveSettings = typeof LIVE_DEFAULT_SETTINGS;

function loadSettings(): LiveSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(LIVE_SETTINGS_KEY) ?? '{}');

    return { ...LIVE_DEFAULT_SETTINGS, ...saved };
  } catch {
    return { ...LIVE_DEFAULT_SETTINGS };
  }
}

export const settings = loadSettings();

export function saveSettings(): void {
  try {
    localStorage.setItem(LIVE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage is full or blocked: the settings last until the app closes.
  }
}
