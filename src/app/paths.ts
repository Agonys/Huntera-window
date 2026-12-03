import path from 'node:path';

const DIST_FOLDER = path.join(__dirname, '..');

export const TWEAKS_FILE = path.join(DIST_FOLDER, 'tweaks.js');

export function getPreloadFile(name: 'game' | 'live' | 'overlay'): string {
  return path.join(DIST_FOLDER, 'preload', `${name}.js`);
}

export function getViewFile(name: 'live' | 'overlay'): string {
  return path.join(DIST_FOLDER, 'views', name, `${name}.html`);
}
