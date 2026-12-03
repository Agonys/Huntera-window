import type { BaseWindow, WebContentsView } from 'electron';
import type { Character, FocusedView, ModalName } from '../shared/types';

export interface Slot {
  /** See docs/decisions/app/accounts-and-places.md */
  account: number;
  view: WebContentsView;
  /** Nickname; empty until a character is in game. */
  name: string;
  character: Character | null;
}

interface AppState {
  window: BaseWindow | null;
  overlay: WebContentsView | null;
  live: WebContentsView | null;
  /** In the order of their places. */
  slots: Slot[];
  focusedView: FocusedView;
  /** The window open over the app. */
  modal: ModalName | null;
}

export const appState: AppState = {
  window: null,
  overlay: null,
  live: null,
  slots: [],
  focusedView: 'overview',
  modal: null,
};
