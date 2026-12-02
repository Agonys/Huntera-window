// Loot, waste and balance of the current hunt without Hunt Analyzer (premium).
// Nothing is carried as supplies: potions, runes and ammo are paid from your
// gold on each use, and looted coins go straight into it. So
//   waste = the bigger of: small drops in your gold (all supplies, but hides
//           ones netted against coins in one update) and the price of potions
//           and runes used (known per use, but no ammo)
//   loot  = drops, minus what still lies in the Session Loot window
import { game } from './game.js';
import { COINS, itemValue } from './inventory.js';
import { onDrop } from './loot-drops.js';

// Gold per use, from the game's own table (protocol chunk; not reachable at runtime).
const USE_COST = {
  7876: 0, 266: 50, 236: 115, 239: 225, 7643: 379, 23375: 650, // health potions
  268: 56, 237: 108, 238: 158, 23373: 488, 7642: 90, 23374: 195, // mana and spirit potions
  3200: 25, 3189: 30, 3191: 60, 3161: 55, 3202: 45, 3175: 40, 3198: 15, 3158: 30, 3182: 14, 3155: 150, 3160: 160, // runes
};
const MAX_SUPPLY_DROP = 5000; // a bigger drop in gold at once isn't supplies (bank, shop, …)

const empty = (session) => ({ session, coins: 0, looted: 0, inSession: 0, spent: 0, used: 0, gained: 0 });
let hunt = empty(null);
let gold = null;
let started = false;

/** Totals of the current hunt (reset when its session changes), or null outside one. */
function current(gs) {
  const session = gs.huntSessionStartedAt?.() ?? null;
  if (session === null) return null;
  if (hunt.session !== session) hunt = empty(session);
  return hunt;
}

export function trackBalance() {
  if (started) return;
  started = true;
  onDrop((item, count, where) => {
    const h = current(game.state);
    if (!h) return;
    const coin = COINS[item.itemId];
    if (coin) h.coins += coin * count;
    else if (where === 'session') h.inSession += (itemValue(item.itemId) ?? 0) * count;
    else h.looted += (itemValue(item.itemId) ?? 0) * count;
  });
  game.onReady((gs) => {
    gold = gs.inventory?.()?.gold ?? null;
    gs.socket.messages$.subscribe((msg) => {
      if (msg?.type === 'creature-say') {
        const h = current(gs);
        if (h && msg.kind === 'spell' && msg.id === gs.myPlayerId?.()) h.used += USE_COST[msg.itemId] ?? 0;
      } else if ((msg?.type === 'inventory-delta' || msg?.type === 'player-inventory') && Number.isFinite(msg.gold)) {
        const change = gold === null ? 0 : msg.gold - gold;
        gold = msg.gold;
        const h = current(gs);
        if (!h) return;
        if (change > 0) h.gained += change;
        else if (change >= -MAX_SUPPLY_DROP) h.spent -= change;
      }
    });
  });
}

/** Worth of everything but coins in the Session Loot window. */
export function sessionLootWorth(gs) {
  let sum = 0;
  for (const it of gs.loot?.() ?? []) if (it && !COINS[it.itemId]) sum += (itemValue(it.itemId) ?? 0) * it.count;
  return sum;
}

/**
 * The hunt so far, or null outside one:
 *   loot, waste, estimated   from the Hunt Analyzer when there is one
 *   unsold    the loot that isn't in your gold yet (no coins, nothing sold)
 *   estimate  our own loot - waste, to compare with the analyzer
 */
export function huntBalance(gs) {
  const h = current(gs);
  const a = gs.huntAnalyzer?.();
  if (!h && !a) return null;
  const m = h ?? empty(null);
  const items = m.looted + Math.max(0, m.inSession - sessionLootWorth(gs));
  const loot = items + m.coins;
  const waste = Math.max(m.spent, m.used);
  const sold = Math.max(0, m.gained - m.coins);
  if (!a) return { loot, waste, estimated: true, unsold: Math.max(0, items - sold), estimate: loot - waste };
  const coins = (a.loot ?? []).reduce((n, l) => n + (COINS[l.itemId] ?? 0) * l.count, 0);
  return { loot: a.lootValue, waste: a.waste, estimated: false, unsold: Math.max(0, a.lootValue - coins - sold), estimate: loot - waste };
}
