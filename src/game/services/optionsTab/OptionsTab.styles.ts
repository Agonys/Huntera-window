interface OptionsTabStyleNames {
  activeClass: string;
  panelId: string;
}

export function getOptionsTabStyles({ activeClass, panelId }: OptionsTabStyleNames): string {
  return `
    .options-settings.${activeClass} .options-entries:not(#${panelId}) { display: none !important; }
    .options-settings:not(.${activeClass}) #${panelId} { display: none !important; }
  `;
}
