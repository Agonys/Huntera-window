interface HuntReportColumnsStyleNames {
  windowSelector: string;
  wideClass: string;
  columnClass: string;
  buttonClass: string;
}

export function getHuntReportColumnsStyles({
  windowSelector,
  wideClass,
  columnClass,
  buttonClass,
}: HuntReportColumnsStyleNames): string {
  return `
    ${windowSelector}.${wideClass} {
      width: min(1320px, calc(100vw - 16px)) !important;
      max-width: none !important;
    }
    ${windowSelector}.${wideClass} .hunt-report-body {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
    }
    ${windowSelector} .${columnClass} {
      display: flex;
      flex-direction: column;
      gap: inherit;
      min-width: 0;
    }
    ${windowSelector} .${buttonClass} {
      margin-left: auto;
      margin-right: 4px;
      cursor: pointer;
      font-weight: bold;
      min-width: 20px;
    }
    ${windowSelector} .${buttonClass}[aria-pressed="true"] { color: #7aa2f7; }
  `;
}
