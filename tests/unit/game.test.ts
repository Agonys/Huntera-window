import { beforeEach, describe, expect, it, vi } from 'vitest';
import { REMOVED_STORAGE_KEYS, STORAGE_KEYS, STORAGE_PREFIX } from '../../src/config/storageKeys';
import { type BaseController, Registry } from '../../src/game/core';
import { BalanceMeter } from '../../src/game/services/BalanceMeter';
import { DropSource } from '../../src/game/services/DropSource';
import { ExperienceMeter } from '../../src/game/services/ExperienceMeter';
import { game } from '../../src/game/services/gameConnection/game';
import { BattleRoster } from '../../src/game/controllers/BattleList/BattleRoster';
import { getMaxHealth } from '../../src/game/controllers/BattleList/getMaxHealth';
import { describeRule } from '../../src/game/controllers/LootPresets/LootPresetsWindow';
import { readLootRules } from '../../src/game/controllers/LootPresets/readLootRules';
import { placeAxis, readAxis } from '../../src/game/controllers/WindowPositions/windowSpot';
import { lootDrops } from '../../src/game/services/lootDrops';
import { findPriceRule, getAlertThreshold, priceState } from '../../src/game/services/priceRules';
import type { GameMessage, GameState } from '../../src/game/types';
import { formatAmount } from '../../src/game/utils/formatAmount';
import { isCatchingUp } from '../../src/game/utils/isCatchingUp';

const START = 1_000_000;
const HOUR = 3_600_000;
const PLAYER_ID = 7;
const RING = 50;
const GOLD_COIN = 3031;

interface FakeGame {
  state: GameState;
  send: (message: unknown) => void;
}

function createFakeGame(signals: Record<string, unknown> = {}): FakeGame {
  const listeners: ((message: GameMessage) => void)[] = [];

  const readers = Object.fromEntries(
    Object.entries(signals).map(([name, value]) => [name, () => value]),
  );

  const state = {
    myPlayerId: () => PLAYER_ID,
    ...readers,
    socket: {
      messages$: {
        subscribe: (listener: (message: GameMessage) => void) => listeners.push(listener),
      },
    },
  };

  return {
    state: state as unknown as GameState,
    send: (message) => listeners.forEach((listener) => listener(message as GameMessage)),
  };
}

beforeEach(() => {
  vi.useFakeTimers({ now: START });
  game.state = null;
  game.readyListeners = [];
});

describe('storage keys', () => {
  it('never change: settings would be lost', () => {
    const names = [...Object.values(STORAGE_KEYS), ...REMOVED_STORAGE_KEYS];

    expect(names.map((name) => STORAGE_PREFIX + name)).toEqual([
      'tm-huntera-adventure-scroll-v2',
      'tm-huntera-minimized',
      'tm-huntera-price-rules',
      'tm-huntera-report-columns',
      'tm-huntera-top-bar',
      'tm-huntera-simple-nav-icons',
      'tm-huntera-battle-list',
      'tm-huntera-adventure-scroll',
      'tm-huntera-portrait-cache',
      'tm-huntera-market-vocation',
      'tm-huntera-market-offers-only',
    ]);
  });
});

describe('Registry', () => {
  it('starts the other controllers when one breaks', () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const registry = new Registry();

    const broken: BaseController = {
      name: 'broken',
      init: () => {
        throw new Error('broken');
      },
    };

    const working: BaseController = { name: 'working', init: vi.fn() };

    registry.loadAll([broken, working, working]);

    expect(registry.loadedNames).toEqual(['working']);
    expect(working.init).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledTimes(2);

    logError.mockRestore();
  });
});

describe('price rules', () => {
  const cheap = { id: 'cheap', min: null, max: 99, color: '#111111' };
  const valuable = { id: 'valuable', min: 100, max: null, color: '#222222' };

  beforeEach(() => {
    priceState.rules = [cheap, valuable];
    priceState.alert = { enabled: true, ruleId: null, threshold: 5000, durationMs: 6000 };
  });

  it('finds the first rule that matches', () => {
    expect(findPriceRule(99)).toBe(cheap);
    expect(findPriceRule(100)).toBe(valuable);
    expect(findPriceRule(undefined)).toBe(cheap);
  });

  it('finds nothing for an item without a price when every rule has a minimum', () => {
    priceState.rules = [valuable];

    expect(findPriceRule(null)).toBeNull();
  });

  it('uses the threshold, or the linked rule while it exists', () => {
    expect(getAlertThreshold()).toBe(5000);

    priceState.alert.ruleId = 'valuable';
    expect(getAlertThreshold()).toBe(100);

    priceState.alert.ruleId = 'removed';
    expect(getAlertThreshold()).toBe(5000);
  });

  it('formats amounts', () => {
    expect(formatAmount(1_234_567)).toBe('1_234_567');
    expect(formatAmount(null)).toBe('');
  });
});

describe('ExperienceMeter', () => {
  it('counts only your own experience since the hunt started', () => {
    const fake = createFakeGame({ huntSessionStartedAt: START });
    const meter = new ExperienceMeter();

    game.state = fake.state;
    meter.start();
    fake.send({ type: 'experience-gain', playerId: PLAYER_ID, value: 1000 });
    fake.send({ type: 'experience-gain', playerId: 99, value: 5000 });

    expect(meter.getRate(fake.state)).toBeNull();

    vi.setSystemTime(START + HOUR / 2);
    expect(meter.getRate(fake.state)).toEqual({ perHour: 2000, isEstimated: true });
  });

  it("prefers the Hunt Analyzer's numbers", () => {
    const { state } = createFakeGame({ huntAnalyzer: { startedAt: START, experience: 500 } });

    vi.setSystemTime(START + HOUR);
    expect(new ExperienceMeter().getRate(state)).toEqual({ perHour: 500, isEstimated: false });
  });
});

describe('DropSource', () => {
  const rat = { name: 'Rat', loot: [{ itemId: RING }] };
  const wolf = { name: 'Wolf', loot: [{ itemId: 60 }] };

  function startSource(): { source: DropSource; fake: FakeGame } {
    const fake = createFakeGame({
      snapshotRoster: [
        { id: 1, kind: 'monster', name: 'Rat' },
        { id: 2, kind: 'monster', name: 'Wolf' },
      ],
      cyclopediaCatalog: { monsters: [rat, wolf] },
    });

    const source = new DropSource();

    game.state = fake.state;
    source.start();

    return { source, fake };
  }

  it('picks the dead monster that drops the item', () => {
    const { source, fake } = startSource();

    fake.send({ type: 'creature-health', id: 1, healthPercent: 0 });
    fake.send({ type: 'creature-health', id: 2, healthPercent: 0 });

    expect(source.findMonster(RING, START)).toBe('Rat');
  });

  it('is not sure about an unlisted item when different monsters died', () => {
    const { source, fake } = startSource();

    fake.send({ type: 'creature-health', id: 1, healthPercent: 0 });
    expect(source.findMonster(999, START)).toBe('Rat');

    fake.send({ type: 'creature-health', id: 2, healthPercent: 0 });
    expect(source.findMonster(999, START)).toBeNull();
  });

  it('only counts a vanished monster as dead right after a hit', () => {
    const { source, fake } = startSource();

    fake.send({ type: 'creature-disappear', id: 2 });
    fake.send({ type: 'creature-hit', targetId: 1 });
    fake.send({ type: 'creature-disappear', id: 1 });

    expect(source.findMonster(999, START)).toBe('Rat');
    expect(source.findMonster(RING, START + 60_000)).toBeNull();
  });
});

describe('drops and balance', () => {
  // One game for all: lootDrops starts once per page.
  const fake = createFakeGame({
    huntSessionStartedAt: START,
    inventory: { gold: 1000 },
    npcSellPrices: new Map([[RING, 300]]),
    analyzerValues: new Map(),
    loot: [{ uid: 1, itemId: RING, count: 2, name: 'ring' }],
  });

  const onDrop = vi.fn();
  const meter = new BalanceMeter();

  it('reports only what was added to Session Loot', () => {
    game.state = fake.state;
    lootDrops.onDrop(onDrop);
    meter.start();

    fake.send({ type: 'loot-add', item: { uid: 1, itemId: RING, count: 5, name: 'ring' } });

    expect(onDrop).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ itemId: RING }),
      3,
      'session',
    );
  });

  it('adds up loot and waste', () => {
    game.state = fake.state;

    fake.send({ type: 'loot-drop', item: { uid: 2, itemId: RING, count: 1, name: 'ring' } });
    fake.send({ type: 'loot-drop', item: { uid: 3, itemId: GOLD_COIN, count: 40, name: 'coin' } });
    fake.send({ type: 'inventory-delta', gold: 1040 });
    fake.send({ type: 'inventory-delta', gold: 990 });
    fake.send({ type: 'inventory-delta', gold: -50_000 });

    expect(meter.getBalance(fake.state)).toMatchObject({
      loot: 640,
      waste: 50,
      isEstimated: true,
      unsold: 600,
      estimate: 590,
    });
  });
});

describe('isCatchingUp', () => {
  const now = 100_000;

  it('is not while the view draws', () => {
    expect(isCatchingUp({ now, lastFrameAt: now - 16, resumedAt: now - 60_000 })).toBe(false);
  });

  it('is while the view draws no frames', () => {
    expect(isCatchingUp({ now, lastFrameAt: now - 600, resumedAt: now - 60_000 })).toBe(true);
  });

  it('is for a moment after the view draws again', () => {
    expect(isCatchingUp({ now, lastFrameAt: now - 16, resumedAt: now - 200 })).toBe(true);
    expect(isCatchingUp({ now, lastFrameAt: now - 16, resumedAt: now - 1200 })).toBe(false);
  });
});

describe('readLootRules', () => {
  it("reads the loot list like the game's Export, without coins", () => {
    const gameState = {
      autoLootDisabledItemIds: () => new Set([3]),
      quickSellItemIds: () => new Set([1, 2]),
      dispatchRoutes: () => new Map([[2, 'guild' as const]]),
    } as unknown as GameState;
    const hunt = {
      id: 'rats',
      name: 'Rats',
      loot: [GOLD_COIN, 1, 2, 3, 4, 1].map((itemId) => ({ itemId, name: `item ${itemId}` })),
    };

    const rules = readLootRules(hunt, gameState);

    expect(
      rules.map(({ itemId, autoLoot, destination }) => [itemId, autoLoot, destination]),
    ).toEqual([
      [1, true, 'sell'],
      [2, true, 'guild'],
      [3, false, null],
      [4, true, null],
    ]);

    expect(rules.map(describeRule)).toEqual(['Sell', 'Guild', "Don't pick up", 'None']);
  });
});

describe('BattleRoster', () => {
  const MY_ID = 7;
  const at = (x: number, y: number, floor = 7) => ({ x, y, z: floor });
  const monster = (id: number, name: string, healthPercent?: number, position = at(100, 100)) => ({
    kind: 'monster',
    id,
    name,
    healthPercent,
    position,
  });
  const me = { kind: 'player', id: MY_ID, name: 'Fiflok', position: at(100, 100) };

  function namesOf(roster: BattleRoster): string[] {
    return roster.getSorted().map(({ name, healthPercent }) => `${name} ${healthPercent}`);
  }

  it('lists monsters only, most health first', () => {
    const roster = new BattleRoster(() => MY_ID);

    roster.reset([me, monster(1, 'Leaf Golem', 40), { kind: 'player', id: 2, name: 'Uuh' }]);
    roster.handle({ type: 'creature-appear', creature: monster(3, 'Amazon', 90) });
    roster.handle({ type: 'creature-appear', creature: monster(4, 'Amazon') });

    expect(namesOf(roster)).toEqual(['Amazon 100', 'Amazon 90', 'Leaf Golem 40']);
  });

  it('follows health and drops the dead and the gone', () => {
    const roster = new BattleRoster(() => MY_ID);

    roster.reset([
      me,
      monster(1, 'Leaf Golem', 100),
      monster(2, 'Amazon', 100),
      monster(3, 'Bat', 50),
    ]);

    expect(roster.handle({ type: 'creature-health', id: 1, healthPercent: 20 })).toBe(true);
    expect(roster.handle({ type: 'creature-health', id: 1, healthPercent: 20 })).toBe(false);
    expect(roster.handle({ type: 'creature-health', id: 99, healthPercent: 20 })).toBe(false);
    expect(namesOf(roster)).toEqual(['Amazon 100', 'Bat 50', 'Leaf Golem 20']);

    roster.handle({ type: 'creature-health', id: 2, healthPercent: 0 });
    roster.handle({ type: 'creature-disappear', id: 3 });

    expect(namesOf(roster)).toEqual(['Leaf Golem 20']);

    roster.handle({ type: 'instance-enter', creatures: [me, monster(5, 'Wasp', 70)] });

    expect(namesOf(roster)).toEqual(['Wasp 70']);
  });

  it('keeps monsters on my floor and in view, as they and I move', () => {
    const roster = new BattleRoster(() => MY_ID);

    roster.reset([
      me,
      monster(1, 'Near', 100, at(114, 93)),
      monster(2, 'Too far', 100, at(115, 100)),
      monster(3, 'Below', 100, at(100, 100, 8)),
    ]);

    expect(namesOf(roster)).toEqual(['Near 100']);

    roster.handle({ type: 'creature-move', id: 2, to: at(110, 100) });

    expect(namesOf(roster)).toEqual(['Near 100', 'Too far 100']);

    roster.handle({ type: 'creature-move', id: MY_ID, to: at(100, 100, 8) });

    expect(namesOf(roster)).toEqual(['Below 100']);
  });

  it('takes max health from the live catalog, else from our copy', () => {
    expect(getMaxHealth('Leaf Golem', undefined)).toBe(90);

    expect(getMaxHealth('Leaf Golem', [{ name: 'Leaf Golem', maxHealth: 120, loot: [] }])).toBe(
      120,
    );

    expect(getMaxHealth('Nobody', undefined)).toBeNull();
  });
});

describe('window spots', () => {
  const TOP_BAR_PX = 65;
  const WINDOW_HEIGHT_PX = 465;

  it('keeps a window under the top bar there when the view grows', () => {
    const smallMap = { start: TOP_BAR_PX, end: 632 };
    const spot = readAxis({ start: TOP_BAR_PX, end: TOP_BAR_PX + WINDOW_HEIGHT_PX }, smallMap);

    expect(spot).toEqual({ edge: 'start', offsetPx: 0 });

    expect(placeAxis(spot, WINDOW_HEIGHT_PX, { start: TOP_BAR_PX, end: 1331 }, 1331)).toBe(
      TOP_BAR_PX,
    );
  });

  it('keeps a window against the right edge there', () => {
    const spot = readAxis({ start: 900, end: 1244 }, { start: 0, end: 1254 });

    expect(spot).toEqual({ edge: 'end', offsetPx: 10 });
    expect(placeAxis(spot, 344, { start: 0, end: 2532 }, 2532)).toBe(2178);
  });

  it('keeps the window on the page', () => {
    expect(placeAxis({ edge: 'start', offsetPx: 3000 }, 300, { start: 0, end: 1000 }, 1000)).toBe(
      700,
    );
  });

  it('places a spot saved before 1.10.0 as a share of the free space', () => {
    expect(placeAxis(0.5, 200, { start: 65, end: 1000 }, 1000)).toBe(400);
  });
});
