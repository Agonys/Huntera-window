import type { Event, Input } from 'electron';
import { APP } from '../../config/app';
import { focusSlot } from './focusSlot';
import { isDevToolsKey } from './isDevToolsKey';
import { showLive } from './showLive';
import { showOverview } from './showOverview';
import { toggleDevTools } from './toggleDevTools';

const LIVE_KEY = String(APP.SLOT_COUNT + 1);

function isOverviewKey({ key, code }: Input): boolean {
  // See docs/decisions/app/backquote-hotkey.md
  return key === '0' || key === '`' || code === 'Backquote';
}

function isSlotKey({ key }: Input): boolean {
  return /^[1-9]$/.test(key) && Number(key) <= APP.SLOT_COUNT;
}

function getAction(input: Input): (() => void) | null {
  const { key, control, shift, alt, meta } = input;

  if (isDevToolsKey(input)) return toggleDevTools;
  if (!control || alt || meta || shift) return null;
  if (isOverviewKey(input)) return showOverview;
  if (key === LIVE_KEY) return showLive;
  if (isSlotKey(input)) return () => focusSlot(Number(key) - 1);

  return null;
}

export function handleHotkey(event: Event, input: Input): void {
  if (input.type !== 'keyDown') return;

  const action = getAction(input);

  if (!action) return;

  event.preventDefault();
  action();
}
