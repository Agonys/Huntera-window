import { CHANGELOG } from '../../config/changelog.mts';
import { createNode } from '../../shared/dom';
import type { Change, ChangeKind, OverlayState, Release } from '../../shared/types';
import { Modal } from './Modal';

const KIND_LABELS: Record<ChangeKind, string> = {
  new: 'New',
  improved: 'Better',
  fixed: 'Fixed',
};

function createChange({ kind, title, text, steps = [] }: Change): HTMLElement {
  const heading = createNode('h3', {
    children: [createNode('span', { className: `kind ${kind}`, text: KIND_LABELS[kind] }), title],
  });

  const children: Node[] = [heading, createNode('p', { text })];

  if (steps.length) {
    children.push(
      createNode('ol', { children: steps.map((step) => createNode('li', { text: step })) }),
    );
  }

  return createNode('div', { className: 'change', children });
}

function createRelease({ version, changes }: Release): HTMLElement {
  return createNode('div', {
    className: 'release',
    children: [createNode('h2', { text: `Version ${version}` }), ...changes.map(createChange)],
  });
}

/** The changelog, newest first. Opens by itself once after an update. */
export class WhatsNewModal {
  private readonly modal = new Modal({
    name: 'whats-new',
    title: 'What’s new',
    children: CHANGELOG.map(createRelease),
  });

  render({ modal }: OverlayState): void {
    this.modal.render(modal);
  }
}
