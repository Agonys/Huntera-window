import type { SimpleNavIcon } from './simpleNavIcons';

interface NavIconsStyleNames {
  simpleClass: string;
  icons: SimpleNavIcon[];
  color: string;
}

function toDataUrl({ shapes }: SimpleNavIcon, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** @see docs/decisions/tweaks/simple-nav-icons.md */
export function getNavIconsStyles({ simpleClass, icons, color }: NavIconsStyleNames): string {
  return icons
    .map(
      (icon) =>
        `html.${simpleClass} #${icon.buttonId} img.nav-glyph-art { content: url("${toDataUrl(icon, color)}"); }`,
    )
    .join('\n');
}
