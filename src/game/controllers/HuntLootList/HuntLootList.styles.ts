interface HuntLootListStyleNames {
  listSelector: string;
  rowSelector: string;
  segmentsClass: string;
}

export function getHuntLootListStyles({
  listSelector,
  rowSelector,
  segmentsClass,
}: HuntLootListStyleNames): string {
  return `
    /* Row: whole tile toggles "Take"; checkbox hidden; dimmed when not taken. */
    ${rowSelector}:not(.always) { cursor: pointer; user-select: none; transition: background .12s, opacity .12s, box-shadow .12s; }
    ${rowSelector}:not(.always):hover { background: #262b40; }
    ${rowSelector}:not(.always):not(.ignored) { box-shadow: inset 3px 0 0 #7aa2f7; }
    ${rowSelector}.ignored { opacity: .5; }
    ${rowSelector}.ignored:hover { opacity: .75; }
    ${rowSelector} .hunt-loot-take-cell { display: none !important; }
    ${listSelector} .hunt-loot-head { display: none !important; }
    ${rowSelector} label.hunt-loot-take { cursor: pointer; }

    /* Name, extra lines and rarity stacked next to the icon. */
    ${rowSelector} .hunt-loot-take {
      display: grid !important;
      grid-template-columns: 32px minmax(0, 1fr);
      column-gap: 8px;
      row-gap: 1px;
      align-items: center;
      flex: 1 1 auto;
      min-width: 0;
    }
    ${rowSelector} .hunt-loot-take > canvas { grid-row: 1 / span 2; }
    ${rowSelector} .hunt-loot-copy { grid-column: 2; min-width: 0; align-self: end; }
    ${rowSelector} .hunt-loot-rarity { grid-column: 2; align-self: start; margin: 0 !important; line-height: 1.2; }

    /* Dispatch: native select hidden, segmented control instead. */
    ${rowSelector} select.hunt-loot-dispatch { display: none !important; }
    ${rowSelector} .hunt-loot-sell-cell { flex: none; }
    .${segmentsClass} {
      display: inline-flex;
      border: 1px solid #3b4261;
      border-radius: 4px;
      overflow: hidden;
      background: #16161e;
    }
    .${segmentsClass} button {
      appearance: none;
      border: 0;
      border-left: 1px solid #3b4261;
      margin: 0;
      padding: 3px 7px;
      min-width: 0;
      background: transparent;
      color: #9aa5ce;
      font-family: inherit;
      font-size: 10px;
      font-weight: 600;
      line-height: 1.2;
      cursor: pointer;
      transition: background .12s, color .12s;
    }
    .${segmentsClass} button:first-child { border-left: 0; }
    .${segmentsClass} button:hover:not(:disabled):not(.active) { background: #262b40; color: #c0caf5; }
    .${segmentsClass} button:disabled { opacity: .35; cursor: not-allowed; }
    /* Same blue as the "taken" row accent. */
    .${segmentsClass} button.active { background: #7aa2f7; color: #16161e; }
  `;
}
