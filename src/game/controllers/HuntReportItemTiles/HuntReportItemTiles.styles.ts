interface HuntReportItemTilesStyleNames {
  windowSelector: string;
  tilesClass: string;
}

export function getHuntReportItemTilesStyles({
  windowSelector,
  tilesClass,
}: HuntReportItemTilesStyleNames): string {
  return `
    ${windowSelector} .${tilesClass} {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
      gap: 6px;
    }
    ${windowSelector} .${tilesClass} .hunt-report-item {
      display: flex !important;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      gap: 3px;
      min-width: 0;
      padding: 6px 4px 5px;
      border: 1px solid #2b3150;
      border-radius: 4px;
      background: #1a1e2e;
      text-align: center;
    }
    ${windowSelector} .${tilesClass} .hunt-report-item > canvas {
      width: 32px; height: 32px; flex: none; margin: 0 !important;
    }
    ${windowSelector} .${tilesClass} .hunt-report-item-name {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      white-space: normal !important;
      width: 100%;
      font-size: 11px;
      line-height: 1.25;
      text-transform: capitalize;
      margin: 0 !important;
      flex: none !important;
    }
    ${windowSelector} .${tilesClass} .tm-tile-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      column-gap: 5px;
      align-self: stretch;
      margin-top: auto;
      font-size: 10px;
      line-height: 1.3;
      color: #9aa5ce;
    }
    ${windowSelector} .${tilesClass} .tm-tile-qty { white-space: nowrap; }
    ${windowSelector} .${tilesClass} .tm-tile-sep { color: #3b4261; }
    ${windowSelector} .${tilesClass} .tm-tile-total {
      white-space: nowrap;
      margin: 0 !important;
      padding: 0 !important;
      min-width: 0 !important;
      width: auto !important;
      flex: none !important;
      text-align: center !important;
      font-weight: 600;
    }
    ${windowSelector} .${tilesClass} .tm-tile-meta.wrapped .tm-tile-sep { display: none; }
    ${windowSelector} .${tilesClass} .tm-tile-meta.wrapped .tm-tile-total { flex-basis: 100% !important; }
  `;
}
