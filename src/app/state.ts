import type { BaseWindow, WebContentsView } from 'electron';
import type { Character, FocusedView } from '../shared/types';

export interface Slot {
  view: WebContentsView;
  /** Nickname; empty until a character is in game. */
  name: string;
  character: Character | null;
}

interface AppState {
  window: BaseWindow | null;
  overlay: WebContentsView | null;
  live: WebContentsView | null;
  slots: Slot[];
  focusedView: FocusedView;
  isSettingsOpen: boolean;
}

export const appState: AppState = {
  window: null,
  overlay: null,
  live: null,
  slots: [],
  focusedView: 'overview',
  isSettingsOpen: false,
};
