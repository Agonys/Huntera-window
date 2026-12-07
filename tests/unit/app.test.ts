import { describe, expect, it } from 'vitest';
import { sanitizeCharacter } from '../../src/app/ipc/sanitizeCharacter';
import { sanitizeDrop } from '../../src/app/ipc/sanitizeDrop';
import { sanitizeLootPreset, sanitizeNewLootPreset } from '../../src/app/ipc/sanitizeLootPreset';
import { DropStore } from '../../src/app/services/DropStore';
import { IconStore } from '../../src/app/services/IconStore';
import { LootPresetStore } from '../../src/app/services/LootPresetStore';
import { isWindowName, sanitizeWindowSpot } from '../../src/app/ipc/sanitizeWindowSpot';
import { sanitizeSettings } from '../../src/app/utils/sanitizeSettings';
import { DEFAULT_SETTINGS } from '../../src/config/ui';
import type { Drop } from '../../src/shared/types';
import { describeUpdates } from '../../src/views/overlay/describeUpdates';
import { getUpdateBadge } from '../../src/views/overlay/getUpdateBadge';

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

describe('sanitizeSettings', () => {
  it('adds the game view settings to settings saved before they existed', () => {
    const saved = { layout: '2x1', accounts: [3, 2, 1, 0], accountNames: ['a', 'b', 'c', 'd'] };

    expect(sanitizeSettings(saved, DEFAULT_SETTINGS)).toEqual({
      ...saved,
      gameViews: {
        floatingTexts: true,
        lighting: true,
        frameRateLimit: 0,
        showFrameRate: false,
        rememberWindowPositions: true,
      },
      interactiveOverview: false,
      holdAltToArrange: false,
    });
  });

  it('keeps valid game view settings and drops the rest', () => {
    const gameViews = {
      floatingTexts: false,
      lighting: 'off',
      frameRateLimit: 60,
      showFrameRate: 'yes',
      rememberWindowPositions: 0,
    };

    expect(sanitizeSettings({ gameViews }, DEFAULT_SETTINGS).gameViews).toEqual({
      floatingTexts: false,
      lighting: true,
      frameRateLimit: 0,
      showFrameRate: false,
      rememberWindowPositions: true,
    });

    const valid = {
      floatingTexts: true,
      lighting: false,
      frameRateLimit: 30,
      showFrameRate: true,
      rememberWindowPositions: false,
    } as const;

    expect(sanitizeSettings({ gameViews: valid }, DEFAULT_SETTINGS).gameViews).toEqual(valid);
  });
});

describe('window spots', () => {
  it('keeps a spot as shares between 0 and 1', () => {
    expect(sanitizeWindowSpot({ x: 0.25, y: 1 })).toEqual({ x: 0.25, y: 1 });
    expect(sanitizeWindowSpot({ x: -3, y: 7 })).toEqual({ x: 0, y: 1 });
    expect(sanitizeWindowSpot({ x: Number.NaN, y: 0 })).toBeNull();
    expect(sanitizeWindowSpot({ x: '0.5', y: 0 })).toBeNull();
    expect(sanitizeWindowSpot(null)).toBeNull();
  });

  it('takes an edge and a whole number of pixels per axis', () => {
    const spot = { x: { edge: 'end', offsetPx: 12.4 }, y: { edge: 'start', offsetPx: -3 } };

    expect(sanitizeWindowSpot(spot)).toEqual({
      x: { edge: 'end', offsetPx: 12 },
      y: { edge: 'start', offsetPx: -3 },
    });

    expect(sanitizeWindowSpot({ x: { edge: 'end', offsetPx: 1e9 }, y: 0 })).toEqual({
      x: { edge: 'end', offsetPx: 20_000 },
      y: 0,
    });

    expect(sanitizeWindowSpot({ x: { edge: 'middle', offsetPx: 0 }, y: 0 })).toBeNull();
    expect(sanitizeWindowSpot({ x: { edge: 'start' }, y: 0 })).toBeNull();
  });

  it('takes only window class names', () => {
    expect(isWindowName('party-window')).toBe(true);
    expect(isWindowName('__proto__')).toBe(false);
    expect(isWindowName('Party')).toBe(false);
    expect(isWindowName('a'.repeat(41))).toBe(false);
  });
});

describe('getUpdateBadge', () => {
  const downloading = { kind: 'downloading', version: '1.6.0', percent: 42 } as const;

  it('shows nothing while the updater waits', () => {
    expect(getUpdateBadge({ updateVersion: null, updateActivity: null })).toBeNull();
  });

  it('says when it checks and downloads', () => {
    const checking = getUpdateBadge({ updateVersion: null, updateActivity: { kind: 'checking' } });

    expect(checking).toMatchObject({ text: 'Checking for updates…', isReady: false });

    expect(getUpdateBadge({ updateVersion: null, updateActivity: downloading })).toMatchObject({
      text: 'Downloading 1.6.0 · 42%',
      isReady: false,
    });
  });

  it('keeps the restart button while a later check runs', () => {
    const badge = getUpdateBadge({ updateVersion: '1.6.0', updateActivity: { kind: 'checking' } });

    expect(badge).toMatchObject({ text: '1.6.0 ready · Restart', isReady: true });
  });
});

describe('sanitizeNewLootPreset', () => {
  const rules = [
    { itemId: 1, name: 'sword', autoLoot: true, destination: 'depot' },
    { itemId: 1, name: 'again', autoLoot: true, destination: 'sell' },
    { itemId: 2, autoLoot: false, destination: 'bank' },
    { itemId: 2.5, name: 'half' },
  ];

  it('keeps one valid rule per item', () => {
    expect(
      sanitizeNewLootPreset({ huntId: 'rat-hunt', huntName: 'Rats', character: 'Ann', rules }),
    ).toEqual({
      huntId: 'rat-hunt',
      huntName: 'Rats',
      character: 'Ann',
      rules: [
        { itemId: 1, name: 'sword', autoLoot: true, destination: 'depot' },
        { itemId: 2, name: '2', autoLoot: false, destination: null },
      ],
    });
  });

  it('refuses a preset without a hunt or rules', () => {
    expect(sanitizeNewLootPreset({ huntId: '../x', rules })).toBeNull();
    expect(sanitizeNewLootPreset({ huntId: 'rat-hunt', rules: [] })).toBeNull();
    expect(sanitizeNewLootPreset('rat-hunt')).toBeNull();
  });

  it('needs an id when read back', () => {
    expect(sanitizeLootPreset({ huntId: 'rat-hunt', rules })).toBeNull();
    expect(sanitizeLootPreset({ id: 'a', huntId: 'rat-hunt', savedAt: 5, rules })?.savedAt).toBe(5);
  });
});

describe('LootPresetStore', () => {
  const preset = (huntId: string, character: string) => ({
    huntId,
    huntName: huntId,
    character,
    rules: [{ itemId: 1, name: 'sword', autoLoot: true, destination: null }],
  });

  it('replaces what the same character saved for the same place', () => {
    const store = new LootPresetStore();

    store.save(preset('rats', 'Ann'));
    store.save(preset('rats', 'Bob'));
    const latest = store.save(preset('rats', 'Ann'));

    expect(store.presets.map(({ character }) => character)).toEqual(['Ann', 'Bob']);
    expect(store.presets[0]).toBe(latest);
    expect(store.delete('unknown')).toBe(false);
    expect(store.delete(latest.id)).toBe(true);
    expect(store.presets.map(({ character }) => character)).toEqual(['Bob']);
  });
});

describe('describeUpdates', () => {
  const idle = { updateVersion: null, updateActivity: null, updateResult: null, isInstalled: true };

  it('says how the last check ended', () => {
    expect(describeUpdates(idle)).toBe('Updates itself from the GitHub releases.');

    expect(describeUpdates({ ...idle, updateResult: 'up-to-date' })).toBe(
      'You have the newest version.',
    );

    expect(describeUpdates({ ...idle, updateResult: 'failed' })).toBe(
      'The check failed. Try again later.',
    );
  });

  it('puts a running check, a download and a ready version first', () => {
    const checking = {
      ...idle,
      updateResult: 'up-to-date',
      updateActivity: { kind: 'checking' },
    } as const;

    expect(describeUpdates(checking)).toBe('Checking for updates…');

    expect(describeUpdates({ ...idle, updateVersion: '1.8.0', updateResult: 'failed' })).toBe(
      '1.8.0 is downloaded and installs when you restart.',
    );
  });

  it('never updates when running from source', () => {
    expect(describeUpdates({ ...idle, isInstalled: false })).toBe(
      'Running from source, so it doesn’t update itself.',
    );
  });
});
