import { describe, expect, it } from 'vitest';
import { sanitizeCharacter } from '../../src/app/ipc/sanitizeCharacter';
import { sanitizeDrop } from '../../src/app/ipc/sanitizeDrop';
import { DropStore } from '../../src/app/services/DropStore';
import { IconStore } from '../../src/app/services/IconStore';
import type { Drop } from '../../src/shared/types';

const DROP: Drop = {
  at: 1,
  character: 'Player',
  itemId: 100,
  name: 'sword',
  count: 1,
  value: 5,
  monster: null,
  color: null,
};

describe('DropStore', () => {
  it('trims the oldest drops when the buffer joins the history', () => {
    const store = new DropStore();

    expect(store.getOldestId()).toBe(1);

    for (let i = 0; i < 1199; i++) store.add(DROP);

    expect(store.getAll()).toHaveLength(1199);

    store.add(DROP);

    expect(store.getAll()).toHaveLength(1000);
    expect(store.getOldestId()).toBe(201);
    expect(store.getAll().at(-1)?.id).toBe(1200);
  });
});

describe('IconStore', () => {
  it('keeps the first valid icon of an item', () => {
    const store = new IconStore(':memory:');
    const png = `data:image/png;base64,${Buffer.from('png').toString('base64')}`;

    expect(store.add(1, 'data:text/html;base64,AAAA')).toBe(false);
    expect(store.add(1, png)).toBe(true);
    expect(store.add(1, png)).toBe(false);
    expect(store.has(1)).toBe(true);
    expect(store.get(2)).toBeNull();
    expect(store.get(1.5)).toBeNull();
  });
});

describe('sanitizeDrop', () => {
  it('rejects what is not a drop', () => {
    expect(sanitizeDrop(null)).toBeNull();
    expect(sanitizeDrop({ ...DROP, itemId: 1.5 })).toBeNull();
    expect(sanitizeDrop({ ...DROP, name: 5 })).toBeNull();
  });

  it('repairs bad fields and limits the rest', () => {
    const drop = sanitizeDrop({
      ...DROP,
      name: 'x'.repeat(500),
      count: -1,
      value: 'free',
      color: 'url(evil)',
      alertMs: 1e9,
    });

    expect(drop).toMatchObject({ count: 1, value: null, color: null, alertMs: 60_000 });
    expect(drop?.name).toHaveLength(128);
  });
});

describe('sanitizeCharacter', () => {
  it('needs a name and fills in the rest', () => {
    expect(sanitizeCharacter({ level: 5 })).toBeNull();

    expect(sanitizeCharacter({ name: 'Player', level: '106', stamina: NaN })).toMatchObject({
      name: 'Player',
      level: 106,
      stamina: null,
      gold: null,
      online: false,
    });
  });
});
