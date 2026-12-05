interface LootPresetsStyleNames {
  windowClass: string;
  navButtonId: string;
}

/** The same look as the Price highlights window. */
export function getLootPresetsStyles({ windowClass, navButtonId }: LootPresetsStyleNames): string {
  return `
    #${navButtonId}[aria-pressed="true"] .nav-label { color: #7aa2f7; }

    .${windowClass} {
      position: absolute;
      z-index: 1150;
      width: 340px;
      max-height: calc(100vh - 100px);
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
    .${windowClass} .tm-presets {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px;
      min-height: 0;
      overflow-y: auto;
    }
    .${windowClass} .tm-presets-empty { margin: 0; padding: 8px; color: #565f89; text-align: center; }
    .${windowClass} .tm-preset { border: 1px solid #3b4261; border-radius: 4px; background: #16161e; }
    .${windowClass} .tm-preset-head { display: flex; align-items: center; gap: 4px; padding: 3px 4px; }
    .${windowClass} .tm-preset-toggle {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 2px 4px;
      background: none;
      border: 0;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .${windowClass} .tm-preset-toggle strong,
    .${windowClass} .tm-preset-toggle span {
      max-width: 100%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .${windowClass} .tm-preset-toggle strong::before { content: '▸ '; color: #565f89; }
    .${windowClass} .tm-preset-toggle[aria-expanded="true"] strong::before { content: '▾ '; }
    .${windowClass} .tm-preset-toggle span { color: #9aa5ce; font-size: .7rem; }
    .${windowClass} .tm-preset-toggle:hover strong { color: #7aa2f7; }
    .${windowClass} .tm-preset-apply,
    .${windowClass} .tm-preset-delete {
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
    .${windowClass} .tm-preset-apply:hover { border-color: #7aa2f7; color: #7aa2f7; }
    .${windowClass} .tm-preset-delete { padding: 3px 6px; background: none; border-color: transparent; color: #565f89; }
    .${windowClass} .tm-preset-delete:hover,
    .${windowClass} .tm-preset-delete.asking { border-color: #f7768e; color: #f7768e; }
    .${windowClass} .tm-preset-rules {
      margin: 0;
      padding: 4px 8px 6px;
      list-style: none;
      border-top: 1px solid rgba(59, 66, 97, .75);
    }
    .${windowClass} .tm-preset-rules li {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      padding: 1px 0;
    }
    .${windowClass} .tm-preset-rule { flex: none; font-size: .72rem; color: #565f89; }
    .${windowClass} li[data-rule="sell"] .tm-preset-rule { color: #e0af68; }
    .${windowClass} li[data-rule="depot"] .tm-preset-rule { color: #7aa2f7; }
    .${windowClass} li[data-rule="guild"] .tm-preset-rule { color: #9ece6a; }
    .${windowClass} li[data-rule="skip"] { color: #565f89; text-decoration: line-through; }
    .${windowClass} li[data-rule="skip"] .tm-preset-rule { color: #f7768e; text-decoration: none; }
    .${windowClass} > footer {
      padding: 6px 8px;
      border-top: 1px solid rgba(59, 66, 97, .75);
      color: #565f89;
      font-size: .68rem;
      line-height: 1.25;
    }
  `;
}
