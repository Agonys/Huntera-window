import { createNode } from '../../../shared/dom';
import { setAttribute, setClass, setDisabled, setTitle } from '../../utils';

export const SEGMENTS_CLASS = 'tm-dispatch-seg';

const ROUTES = ['sell', 'depot', 'guild'];
const ACTIVE_CLASS = 'active';
const NO_ROUTE = '';

function findOption(select: HTMLSelectElement, route: string): HTMLOptionElement | undefined {
  return [...select.options].find(({ value }) => value === route);
}

/** @see docs/decisions/tweaks/hidden-game-controls.md */
function chooseRoute(select: HTMLSelectElement, route: string): void {
  const isActive = select.value === route;

  select.value = isActive ? NO_ROUTE : route;
  select.parentElement?.classList.toggle('marked', select.value !== NO_ROUTE);
  select.dispatchEvent(new Event('change', { bubbles: true }));

  syncDispatchSegments(select);
}

function createSegment(select: HTMLSelectElement, route: string): HTMLButtonElement {
  const button = createNode('button', {
    text: findOption(select, route)?.textContent || route,
    attributes: { type: 'button', 'data-value': route },
  });

  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!button.disabled) chooseRoute(select, route);
  });

  return button;
}

/** Adds Sell | Depot | Guild buttons that drive the game's hidden <select>. */
export function addDispatchSegments(select: HTMLSelectElement): void {
  const segments = createNode('span', {
    className: SEGMENTS_CLASS,
    attributes: {
      role: 'group',
      'aria-label': select.getAttribute('aria-label') || 'Dispatch',
    },
    children: ROUTES.map((route) => createSegment(select, route)),
  });

  select.after(segments);
  syncDispatchSegments(select);
}

export function syncDispatchSegments(select: HTMLSelectElement): void {
  const buttons = select.parentElement?.querySelectorAll<HTMLButtonElement>(
    `.${SEGMENTS_CLASS} button`,
  );

  for (const button of buttons ?? []) {
    const route = button.dataset.value ?? NO_ROUTE;
    const option = findOption(select, route);
    const isActive = select.value === route;

    setClass(button, ACTIVE_CLASS, isActive);
    setDisabled(button, !option || option.disabled);
    setAttribute(button, 'aria-pressed', String(isActive));
    setTitle(button, option?.title ?? '');
  }
}
