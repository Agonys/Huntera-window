import { createNode } from '../../shared/dom';
import type { OverlayState } from '../../shared/types';
import { addAccountMenu } from './addAccountMenu';
import { createAccountButton } from './createAccountButton';
import { getElement } from '../utils';

interface TabOptions {
  text: string;
  title: string;
  isActive: boolean;
  /** Slots only: for the account menu. */
  place?: number;
  onClick: () => void;
}

const tabs = getElement('tabs');

function createTab({ text, title, isActive, place, onClick }: TabOptions): HTMLElement {
  const tab = createNode('button', {
    className: isActive ? 'active' : '',
    text,
    title,
  });

  tab.addEventListener('click', onClick);

  if (place !== undefined) addAccountMenu(tab, place);

  return tab;
}

function createSeparator(): HTMLElement {
  return createNode('span', { className: 'sep' });
}

export function renderTabs({ focusedView, slots, settings }: OverlayState): void {
  const overviewTab = createTab({
    text: '◱ Overview',
    title: 'Back to the overview (Ctrl+0)',
    isActive: focusedView === 'overview',
    onClick: () => window.multiview.showOverview(),
  });

  const hasHiddenAccounts = slots.length < settings.accounts.length;

  const slotTabs = slots.map(({ index, title }) => {
    const tab = createTab({
      text: `${index + 1} · ${title}`,
      title: `Ctrl+${index + 1} · right-click to change the account`,
      place: index,
      isActive: focusedView === index,
      onClick: () => window.multiview.focusSlot(index),
    });

    if (!hasHiddenAccounts) return tab;

    return createNode('div', {
      className: 'slot-tab',
      children: [tab, createAccountButton(index)],
    });
  });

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
