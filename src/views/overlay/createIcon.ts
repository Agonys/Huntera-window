import { SETTINGS_ICONS, type SettingsIcon } from './settingsIcons';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

export function createIcon(name: SettingsIcon): SVGSVGElement {
  const icon = document.createElementNS(SVG_NAMESPACE, 'svg');
  const attributes = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  };

  for (const [attribute, value] of Object.entries(attributes)) icon.setAttribute(attribute, value);

  icon.innerHTML = SETTINGS_ICONS[name];

  return icon;
}
