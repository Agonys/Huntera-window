import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  createIndex,
  INDEX_PATH,
  readDecisions,
  readPointers,
} from '../../scripts/decisionIndex.mts';

describe('docs/decisions', () => {
  const decisions = readDecisions().map(({ path }) => path);
  const pointers = [...readPointers().keys()];

  it('has a file for every pointer in the code', () => {
    expect(pointers.filter((pointer) => !decisions.includes(pointer))).toEqual([]);
  });

  it('has no decision without a pointer', () => {
    expect(decisions.filter((decision) => !pointers.includes(decision))).toEqual([]);
  });

  it('has an up-to-date index (run `pnpm decisions`)', () => {
    expect(readFileSync(INDEX_PATH, 'utf8')).toBe(createIndex());
  });

  it('lists every decision in the index', () => {
    const index = createIndex();
    const links = decisions.map((decision) => decision.replace('docs/decisions/', ''));

    expect(links.filter((link) => !index.includes(`](${link})`))).toEqual([]);
  });
});
