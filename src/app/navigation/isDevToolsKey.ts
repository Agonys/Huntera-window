import type { Input } from 'electron';

export function isDevToolsKey({ key, control, shift }: Input): boolean {
  return key === 'F12' && control && shift;
}
