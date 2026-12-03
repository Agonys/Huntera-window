import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { getElement } from '../utils';

const BUTTON_CLASS = 'update';
const bar = getElement('bar');

function createUpdateButton(version: string): HTMLElement {
  const button = createNode('button', {
    className: BUTTON_CLASS,
    text: `${version} ready · Restart`,
    title: 'A new version is downloaded. It also updates when you close the app.',
  });

  button.addEventListener('click', () => window.multiview.installUpdate());

  return button;
}

/** Takes the place of the hotkey hint. */
export function renderUpdateButton({ updateVersion }: OverlayState): void {
  bar.querySelector(`.${BUTTON_CLASS}`)?.remove();

  if (updateVersion) bar.append(createUpdateButton(updateVersion));
}
