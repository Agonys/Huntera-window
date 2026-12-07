interface BattleListStyleNames {
  windowClass: string;
  navButtonId: string;
  widthPx: number;
  barColors: readonly { color: string }[];
}

/** The same look as the Loot presets window, narrow. */
export function getBattleListStyles({
  windowClass,
  navButtonId,
  widthPx,
  barColors,
}: BattleListStyleNames): string {
  const levelColors = barColors
    .map(
      ({ color }, level) =>
        `.${windowClass} .tm-battle-fill[data-level="${level}"] { background: ${color}; }`,
    )
    .join('\n');

  return `
    #${navButtonId}[aria-pressed="true"] .nav-label { color: #7aa2f7; }

    .${windowClass} {
      position: absolute;
      z-index: 1150;
      width: ${widthPx}px;
      max-height: calc(100vh - 100px);
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      background: #1a1b26;
      border: 1px solid rgba(59, 66, 97, .85);
      border-radius: 6px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, .5);
      font-size: .78rem;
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
    .${windowClass} .tm-battle-count { color: #565f89; font-weight: 600; }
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
    .${windowClass} .tm-battle-rows {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 6px 8px;
      min-height: 0;
      overflow-y: auto;
    }
    .${windowClass} .tm-battle-rows:empty { display: none; }
    .${windowClass} .tm-battle-line {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      line-height: 1.2;
    }
    .${windowClass} .tm-battle-name { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .${windowClass} .tm-battle-percent { flex: none; color: #9aa5ce; font-variant-numeric: tabular-nums; }
    .${windowClass} .tm-battle-bar {
      height: 5px;
      margin-top: 2px;
      background: #16161e;
      border: 1px solid #3b4261;
      border-radius: 2px;
      overflow: hidden;
    }
    .${windowClass} .tm-battle-fill { height: 100%; }
    ${levelColors}
    .${windowClass} .tm-battle-empty { margin: 0; padding: 10px 8px; color: #565f89; text-align: center; }
    .${windowClass} .tm-battle-empty[hidden] { display: none; }
  `;
}
