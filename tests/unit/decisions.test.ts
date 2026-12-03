import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SOURCES = path.join(ROOT, 'src');

function getPointers(): string[] {
  const files = readdirSync(SOURCES, { recursive: true, encoding: 'utf8' });

  return files
    .filter((file) => file.endsWith('.ts'))
    .map((file) => readFileSync(path.join(SOURCES, file), 'utf8'))
    .flatMap((source) => [...source.matchAll(/docs\/decisions\.md#([\w-]+)/g)])
    .map(([, anchor]) => anchor);
}

function getSections(): string[] {
  const decisions = readFileSync(path.join(ROOT, 'docs/decisions.md'), 'utf8');

  return [...decisions.matchAll(/^## (.+)$/gm)].map(([, title]) =>
    title.toLowerCase().replaceAll(' ', '-'),
  );
}

describe('docs/decisions.md', () => {
  const pointers = [...new Set(getPointers())].sort();

  it('has a section for every pointer in the code', () => {
    expect(getSections()).toEqual(expect.arrayContaining(pointers));
  });

  it('has no section twice', () => {
    expect(new Set(getSections()).size).toBe(getSections().length);
  });
});
