// Which monster an item dropped from. Loot messages don't say, so this infers it:
// remember the monsters that just died near you, then pick, for a drop, the
// one closest in time whose loot table (cyclopedia catalog) has the item.
import { game } from './game.js';

const WINDOW_MS = 1500; // a death this long before the drop still counts
export const SETTLE_MS = 400; // the death message may come after the loot: resolve this long after the drop
const HIT_MS = 2000; // a monster that vanishes this soon after being hit died (otherwise it left the view)

const names = new Map(); // creature id -> monster name
const lastHit = new Map(); // creature id -> time
let deaths = []; // { name, at }
let started = false;

export function trackDeaths() {
  if (started) return;
  started = true;
  game.onReady((gs) => {
    for (const c of gs.snapshotRoster?.() ?? []) appear(c);
    gs.socket.messages$.subscribe(onMessage);
  });
}

function appear(c) {
  if (c?.kind === 'monster') names.set(c.id, c.name);
}

function died(id) {
  const name = names.get(id);
  if (!name) return;
  const now = Date.now();
  deaths = deaths.filter((d) => now - d.at < WINDOW_MS + SETTLE_MS + 1000);
  deaths.push({ name, at: now });
  names.delete(id); // one death per creature
}

function onMessage(msg) {
  switch (msg?.type) {
    case 'creature-appear':
      appear(msg.creature);
      break;
    case 'creature-resync':
      names.clear();
      lastHit.clear();
      msg.creatures?.forEach(appear);
      break;
    case 'instance-enter':
      names.clear();
      lastHit.clear();
      msg.creatures?.forEach?.(appear);
      break;
    case 'creature-hit':
      if (names.has(msg.targetId)) lastHit.set(msg.targetId, Date.now());
      break;
    case 'creature-health':
      if (msg.healthPercent <= 0) died(msg.id);
      break;
    case 'creature-disappear':
      if (Date.now() - (lastHit.get(msg.id) ?? 0) < HIT_MS) died(msg.id);
      names.delete(msg.id);
      lastHit.delete(msg.id);
      break;
  }
}

// Monster name (lower case) -> Set of item ids it drops; rebuilt when the catalog changes.
let tablesOf = null;
let tables = new Map();
function lootTables() {
  const monsters = game.state?.cyclopediaCatalog?.()?.monsters;
  if (monsters && monsters !== tablesOf) {
    tablesOf = monsters;
    tables = new Map(monsters.map((m) => [m.name.toLowerCase(), new Set(m.loot.map((l) => l.itemId))]));
  }
  return tables;
}

/** Monster name for an item that dropped at `at`, or null. Call it SETTLE_MS after the drop. */
export function dropSource(itemId, at) {
  const near = deaths
    .filter((d) => d.at >= at - WINDOW_MS && d.at <= at + SETTLE_MS)
    .sort((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at));
  const known = lootTables();
  const drops = near.find((d) => known.get(d.name.toLowerCase())?.has(itemId));
  if (drops) return drops.name;
  // Not in any table (bosses and event loot aren't listed): only sure when one kind of monster died.
  const unlisted = new Set(near.filter((d) => !known.has(d.name.toLowerCase()) || ![...known.values()].some((t) => t.has(itemId))).map((d) => d.name));
  return unlisted.size === 1 ? [...unlisted][0] : null;
}
