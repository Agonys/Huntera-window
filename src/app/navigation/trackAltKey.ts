import type { Event, Input } from 'electron';
import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

function setAltHeld(isAltHeld: boolean): void {
  if (appState.isAltHeld === isAltHeld) return;

  appState.isAltHeld = isAltHeld;
  layoutViews();
}

/**
 * Only watches: the key still reaches the page.
 *
 * @see docs/decisions/app/interactive-overview.md
 */
export function trackAltKey(_event: Event, { key, type }: Input): void {
  if (key !== 'Alt') return;

  setAltHeld(type === 'keyDown');
}

/** The key-up goes elsewhere once the window loses focus. */
export function releaseAltKey(): void {
  setAltHeld(false);
}
