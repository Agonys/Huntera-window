import type { OverlayState } from '../../shared/types';
import { getElement } from '../utils';
import { createUpdateBadge } from './createUpdateBadge';
import { getUpdateBadge } from './getUpdateBadge';

const BADGE_SELECTOR = '.update';
const bar = getElement('bar');

/** Takes the place of the hotkey hint. */
export function renderUpdateButton(state: OverlayState): void {
  bar.querySelector(BADGE_SELECTOR)?.remove();

  const badge = getUpdateBadge(state);

  if (badge) bar.append(createUpdateBadge(badge));
}
