interface PriceHighlightsStyleNames {
  inventorySelector: string;
  markAttribute: string;
  openButtonClass: string;
  windowClass: string;
}

export function getPriceHighlightsStyles({
  inventorySelector,
  markAttribute,
  openButtonClass,
  windowClass,
}: PriceHighlightsStyleNames): string {
  return `
    /* Highlighted slot: coloured border + soft inner glow. */
    ${inventorySelector} .slot[${markAttribute}] {
      border-color: var(--tm-price-color) !important;
      box-shadow: inset 0 0 0 1px var(--tm-price-color), inset 0 0 8px color-mix(in srgb, var(--tm-price-color) 35%, transparent);
    }

    ${inventorySelector} header .${openButtonClass} {
      margin-left: auto;
      margin-right: 6px;
      display: grid;
      place-items: center;
      width: 18px;
      height: 18px;
      padding: 0;
      background: none;
      border: 0;
      color: #c0caf5;
      font-size: .85rem;
      line-height: 1;
      cursor: pointer;
    }
    ${inventorySelector} header .${openButtonClass}:hover,
    ${inventorySelector} header .${openButtonClass}[aria-pressed="true"] { color: #7aa2f7; }

    /* Window: same look as the inventory. */
    .${windowClass} {
      position: absolute;
      z-index: 1150;
      width: 300px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      background: #1a1b26;
      border: 1px solid rgba(59, 66, 97, .85);
      border-radius: 6px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, .5);
      font-size: .8rem;
      color: #c0caf5;
      overflow: hidden;
    }
    .${windowClass}[hidden] { display: none; }
    .${windowClass} > header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: .25rem .6rem;
      background: rgba(36, 40, 59, .9);
      border-bottom: 1px solid rgba(59, 66, 97, .75);
      color: #7aa2f7;
      font-weight: 700;
      cursor: move;
      touch-action: none;
      user-select: none;
    }
    .${windowClass} > header button {
      display: grid;
      place-items: center;
      width: 18px;
      height: 18px;
      padding: 0;
      background: none;
      border: 0;
      color: #c0caf5;
      font-size: 1rem;
      line-height: 1;
      cursor: pointer;
    }
    .${windowClass} h3 {
      margin: 0;
      padding: .4rem .6rem;
      border-bottom: 1px solid rgba(59, 66, 97, .75);
      background: rgba(22, 22, 30, .75);
      color: #9aa5ce;
      font-size: .72rem;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .${windowClass} .tm-price-rules {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      max-height: 320px;
      overflow-y: auto;
    }
    .${windowClass} .tm-price-empty { padding: 6px; color: #565f89; text-align: center; }
    .${windowClass} .tm-price-rule {
      display: grid;
      grid-template-columns: 10px 26px minmax(0, 1fr) auto minmax(0, 1fr) 30px 18px;
      align-items: center;
      gap: 4px;
      padding: 3px 4px;
      border: 1px solid #3b4261;
      border-left: 3px solid var(--tm-price-color);
      border-radius: 4px;
      background: #16161e;
    }
    .${windowClass} .tm-price-rule.dragging {
      position: relative;
      z-index: 1;
      background: #1f2335;
      border-color: #7aa2f7;
      box-shadow: 0 4px 12px rgba(0, 0, 0, .45);
    }
    .${windowClass} .tm-price-rules.sorting { cursor: grabbing; user-select: none; }
    .${windowClass} .tm-price-handle {
      align-self: stretch;
      display: grid;
      place-items: center;
      color: #565f89;
      font-size: .85rem;
      line-height: 1;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .${windowClass} .tm-price-handle:hover { color: #c0caf5; }
    .${windowClass} .tm-price-rules.sorting .tm-price-handle { cursor: grabbing; }
    .${windowClass} .tm-price-rule input[type="color"] {
      width: 24px;
      height: 20px;
      padding: 0;
      border: 1px solid #3b4261;
      border-radius: 3px;
      background: none;
      cursor: pointer;
    }
    .${windowClass} .tm-price-rule input[type="color"]::-webkit-color-swatch-wrapper { padding: 1px; }
    .${windowClass} .tm-price-rule input[type="color"]::-webkit-color-swatch { border: 0; border-radius: 2px; }
    .${windowClass} .tm-price-rule input[type="text"] {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      padding: 2px 5px;
      border: 1px solid rgba(59, 66, 97, .9);
      border-radius: 3px;
      background: rgba(16, 20, 24, .72);
      color: #c0caf5;
      font: .75rem monospace;
      text-align: right;
    }
    .${windowClass} .tm-price-rule input[type="text"]:focus { outline: none; border-color: #7aa2f7; }
    .${windowClass} .tm-price-rule input.invalid { border-color: #f7768e; }
    .${windowClass} .tm-price-dash { color: #565f89; }
    .${windowClass} .tm-price-count { color: #9aa5ce; font: .7rem monospace; text-align: right; }
    .${windowClass} .tm-price-del {
      padding: 0;
      background: none;
      border: 0;
      color: #565f89;
      font-size: .9rem;
      line-height: 1;
      cursor: pointer;
    }
    .${windowClass} .tm-price-del:hover { color: #f7768e; }
    .${windowClass} footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px;
      border-top: 1px solid rgba(59, 66, 97, .75);
    }
    .${windowClass} .tm-price-note { color: #565f89; font-size: .68rem; line-height: 1.25; }
    .${windowClass} .tm-price-add {
      flex: none;
      padding: 3px 9px;
      border: 1px solid #3b4261;
      border-radius: 4px;
      background: #24283b;
      color: #c0caf5;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .${windowClass} .tm-price-add:hover { border-color: #7aa2f7; color: #7aa2f7; }

    /* Drop alert settings */
    .${windowClass} .tm-alert h3 {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid rgba(59, 66, 97, .75);
    }
    .${windowClass} .tm-alert h3 label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .${windowClass} .tm-alert h3 input { margin: 0; accent-color: #7aa2f7; cursor: pointer; }
    .${windowClass} .tm-alert-test {
      padding: 1px 7px;
      border: 1px solid #3b4261;
      border-radius: 3px;
      background: #24283b;
      color: #9aa5ce;
      font: inherit;
      font-size: .68rem;
      cursor: pointer;
    }
    .${windowClass} .tm-alert-test:hover { border-color: #7aa2f7; color: #7aa2f7; }
    .${windowClass} .tm-alert-grid {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
      gap: 5px 6px;
      padding: 6px 8px 8px;
    }
    .${windowClass} .tm-alert.off .tm-alert-grid { opacity: .45; }
    .${windowClass} .tm-alert-label { color: #9aa5ce; font-size: .72rem; }
    .${windowClass} .tm-alert-unit { color: #565f89; font: .72rem monospace; }
    .${windowClass} .tm-alert select,
    .${windowClass} .tm-alert input[type="text"] {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      height: 22px;
      padding: 2px 5px;
      border: 1px solid rgba(59, 66, 97, .9);
      border-radius: 3px;
      background: rgba(16, 20, 24, .72);
      color: #c0caf5;
      font: .75rem monospace;
    }
    .${windowClass} .tm-alert select { border-left: 3px solid var(--tm-alert-color); font-family: inherit; cursor: pointer; }
    .${windowClass} .tm-alert select option { background: #1a1b26; color: #c0caf5; }
    .${windowClass} .tm-alert input[type="text"] { text-align: right; }
    .${windowClass} .tm-alert input:disabled { color: #565f89; }
    .${windowClass} .tm-alert input:focus, .${windowClass} .tm-alert select:focus { outline: none; border-color: #7aa2f7; }
    .${windowClass} .tm-alert input.invalid { border-color: #f7768e; }
  `;
}
