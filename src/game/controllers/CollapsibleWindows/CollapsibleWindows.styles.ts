interface CollapsibleWindowsStyleNames {
  collapsedClass: string;
  buttonClass: string;
}

export function getCollapsibleWindowsStyles({
  collapsedClass,
  buttonClass,
}: CollapsibleWindowsStyleNames): string {
  return `
    section.${collapsedClass} > :not(header) { display: none !important; }
    section.${collapsedClass} { height: auto !important; min-height: 0 !important; resize: none !important; }
    .${buttonClass} { cursor: pointer; font-weight: bold; min-width: 18px; }
  `;
}
