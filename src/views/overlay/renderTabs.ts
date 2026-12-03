import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { getElement } from '../utils';

interface TabOptions {
  text: string;
  title: string;
  isActive: boolean;
  onClick: () => void;
}

const tabs = getElement('tabs');

function createTab({ text, title, isActive, onClick }: TabOptions): HTMLElement {
  const tab = createNode('button', {
    className: isActive ? 'active' : '',
    text,
    title,
  });

  tab.addEventListener('click', onClick);

  return tab;
}

function createSeparator(): HTMLElement {
  return createNode('span', { className: 'sep' });
}

export function renderTabs({ focusedView, slots }: OverlayState): void {
  const overviewTab = createTab({
    text: '◱ Overview',
    title: 'Back to the overview (Ctrl+0)',
    isActive: focusedView === 'overview',
    onClick: () => window.multiview.showOverview(),
  });

  const slotTabs = slots.map(({ index, title }) =>
    createTab({
      text: `${index + 1} · ${title}`,
      title: `Ctrl+${index + 1}`,
      isActive: focusedView === index,
      onClick: () => window.multiview.focusSlot(index),
    }),
  );

  const liveTab = createTab({
    text: '● Live',
    title: 'Characters and drops of all slots (Ctrl+5)',
    isActive: focusedView === 'live',
    onClick: () => window.multiview.showLive(),
  });

  const hasOverview = slots.length > 1;
  const overview = hasOverview ? [overviewTab, createSeparator()] : [];

  tabs.replaceChildren(...overview, ...slotTabs, createSeparator(), liveTab);
}
