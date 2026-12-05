import { createNode } from '../../shared/dom';
import type { UpdateBadge } from './getUpdateBadge';

const BADGE_CLASS = 'update';
const PENDING_CLASS = 'pending';

/** A Restart button once a version is downloaded; before that, what the updater is doing. */
export function createUpdateBadge({ text, title, isReady }: UpdateBadge): HTMLElement {
  if (!isReady) {
    return createNode('span', {
      className: `${BADGE_CLASS} ${PENDING_CLASS}`,
      text,
      title,
      attributes: { role: 'status' },
    });
  }

  const button = createNode('button', {
    className: BADGE_CLASS,
    text,
    title,
    attributes: { type: 'button' },
  });

  button.addEventListener('click', () => window.multiview.installUpdate());

  return button;
}
