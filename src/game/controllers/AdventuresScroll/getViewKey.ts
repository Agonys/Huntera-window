const ACTIVE_TABS_SELECTOR = ['.active', '[aria-selected="true"]', '[aria-pressed="true"]']
  .map((state) => `nav button${state}`)
  .join(', ');

// See docs/decisions.md#adventures-scroll
export function getViewKey(adventuresWindow: HTMLElement): string {
  const views = [...adventuresWindow.classList].filter((className) => className.endsWith('-view'));
  const activeTabs = adventuresWindow.querySelectorAll<HTMLElement>(ACTIVE_TABS_SELECTOR);
  const tabNames = [...activeTabs].map((tab) => tab.dataset.tab || tab.textContent.trim());

  return [...new Set([...views, ...tabNames])].join('|');
}
