// Stands in for the game's state chunk: same shapes the tweaks look for.
const subscribers = new Set();
const calls = [];
const items = {
  sword: { uid: 1, itemId: 100, count: 1, name: 'fire sword', weight: 2300 },
  potion: { uid: 2, itemId: 266, count: 20, name: 'health potion', weight: 270 },
  gem: { uid: 3, itemId: 200, count: 3, name: 'small ruby', weight: 100 },
  helmet: { uid: 4, itemId: 300, count: 1, name: 'steel helmet', weight: 4600, bound: true },
  amulet: { uid: 5, itemId: 400, count: 1, name: 'platinum amulet', weight: 600 },
};
const state = {
  gold: 12345,
  loot: [],
  stamina: 100 * 60_000,
  analyzer: null,
  session: Date.now() - 10_000,
};

export class GameState {
  constructor() {
    this.socket = {
      socket: { fake: true },
      status: () => 'connected',
      playerName: () => document.querySelector('.header-character-name').textContent,
      send: (msg) => calls.push(['send', msg]),
      messages$: {
        subscribe(fn) {
          subscribers.add(fn);
          return { unsubscribe: () => subscribers.delete(fn) };
        },
      },
    };
  }
  dispatch() {}
  configureQuickSellItem(...args) { calls.push(['configureQuickSellItem', ...args]); }
  importLootConfig(...args) { calls.push(['importLootConfig', ...args]); }
  autoLootDisabledItemIds() { return new Set([300]); }
  inventory() { return { gold: state.gold, slots: [items.sword, items.potion, null, items.helmet], satchel: [items.gem], equipment: { head: items.amulet } }; }
  shop() { return { offers: [{ itemId: 100, sellPrice: 4000 }, { itemId: 266, sellPrice: 5 }, { itemId: 300, sellPrice: 290 }, { itemId: 999, sellPrice: null }] }; }
  npcSellPrices() { return new Map([[100, 4000], [200, 250], [266, 5], [300, 290]]); }
  analyzerValues() { return new Map([[200, { mode: 'auction' }], [400, { mode: 'custom', value: 15000 }]]); }
  quickSellItemIds() { return new Set([100]); }
  dispatchRoutes() { return new Map(); }
  huntReport() { return { report: { loot: [{ name: 'Gold Coin', count: 3273, value: 3273 }], supplies: [{ name: 'Health Potion', count: 10, value: 500 }] } }; }
  playerStats() { return { level: 106, experience: 250, experienceNeeded: 1000, health: 900, maxHealth: 1165, healthRegen: 3, mana: 400, maxMana: 1560, manaRegen: 7, capacity: 100000, staminaMs: state.stamina, vocation: 'paladin' }; }
  myPlayerId() { return 7; }
  creature() { return { vocation: 'paladin' }; }
  loot() { return state.loot; }
  huntAnalyzer() { return state.analyzer; }
  huntSessionStartedAt() { return state.session; }
  inHunt() { return true; }
  instance() { return { scenarioId: 'golems' }; }
  huntCatalog() { return [{ id: 'golems', name: 'Golem Workshop', loot: [{ itemId: 3031, name: 'gold coin' }, { itemId: 100, name: 'fire sword' }, { itemId: 200, name: 'small ruby' }, { itemId: 300, name: 'steel helmet' }] }]; }
  death() { return null; }
  snapshotRoster() { return [{ kind: 'monster', id: 50, name: 'Golem' }]; }
  cyclopediaCatalog() { return { monsters: [{ name: 'Golem', loot: [{ itemId: 100 }] }] }; }
}

const PRICES = new Map();
export function setItemValues(e){if(e.auction){PRICES.clear();for(const[k,v]of e.auction)PRICES.set(k,v)}}
export function getAuction(e){return PRICES.get(e)}
setItemValues({ auction: [[200, 1500]] });

const gameState = new GameState();
window.fake = {
  calls,
  state,
  items,
  emit(msg) {
    gameState.dispatch(msg);
    for (const fn of [...subscribers]) fn(msg);
  },
};
