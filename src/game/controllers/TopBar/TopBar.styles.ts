import type { HideableElement } from './hideableElements';

export function getShowClass({ key }: HideableElement): string {
  return `tm-show-${key}`;
}

export function getTopBarStyles(hideableElements: HideableElement[]): string {
  const hideRules = hideableElements.map(
    (element) =>
      `html:not(.${getShowClass(element)}) ${element.selector} { display: none !important; }`,
  );

  return `
    #nav-store { animation: none !important; box-shadow: none !important; }
    #nav-store .nav-chase { display: none !important; }
    #tm-nav-auction { animation: none !important; box-shadow: none !important; }
    #tm-nav-auction .nav-glyph-art { filter: hue-rotate(160deg) saturate(1.2); }
    ${hideRules.join('\n')}
  `;
}
