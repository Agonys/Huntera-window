import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { getElement } from '../utils';
import { getUpdateBadge, type UpdateBadge } from './getUpdateBadge';

const BADGE_CLASS = 'update';
const PENDING_CLASS = 'pending';
const bar = getElement('bar');

function createUpdateButton({ text, title }: UpdateBadge): HTMLElement {
  const button = createNode('button', { className: BADGE_CLASS, text, title });

  button.addEventListener('click', () => window.multiview.installUpdate());

  return button;
}

function createPendingBadge({ text, title }: UpdateBadge): HTMLElement {
  return createNode('span', {
    className: `${BADGE_CLASS} ${PENDING_CLASS}`,
    text,
    title,
    attributes: { role: 'status' },
  });
}

/** Takes the place of the hotkey hint. */
export function renderUpdateButton(state: OverlayState): void {
  bar.querySelector(`.${BADGE_CLASS}`)?.remove();

  const badge = getUpdateBadge(state);

  if (!badge) return;

  bar.append(badge.isReady ? createUpdateButton(badge) : createPendingBadge(badge));
}
