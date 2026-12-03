import fs from 'node:fs';
import { TWEAKS_FILE } from '../paths';

export function readTweaks(): string {
  try {
    return fs.readFileSync(TWEAKS_FILE, 'utf8');
  } catch {
    return '';
  }
}
