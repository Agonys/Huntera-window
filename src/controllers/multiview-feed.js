// Feeds the Multiview app's Live tab: character stats, drops and item icons.
// Does nothing outside Multiview (no `window.hunteraMultiview` bridge there).
// One-way: it only reports what the game shows, nothing comes back that acts.
//
// Bridge (multiview/src/game-preload.js):
//   character(data | null)   see readCharacter
//   drop({character, itemId, name, count, at, value, color, alertMs, monster})
//     value = unit gp or null, color = its price-highlight rule's colour or null,
//     alertMs = how long to show it as a valuable drop (null = not valuable)
//   needsIcon(itemId) -> Promise<boolean>;  icon(itemId, pngDataUrl)
import { SETTLE_MS, dropSource, trackDeaths } from '../core/drop-source.js';
import { huntBalance, sessionLootWorth, trackBalance } from '../core/balance-meter.js';
import { experienceRate, trackExperience } from '../core/exp-meter.js';
import { game } from '../core/game.js';
import { COINS, itemValue } from '../core/inventory.js';
import { onDrop } from '../core/loot-drops.js';
import { priceState, alertThreshold, ruleFor } from '../core/price-rules.js';

const PROMOTION_LEVEL = 20;
const VOCATIONS = {
  knight: ['Knight', 'Elite Knight'],
  paladin: ['Paladin', 'Royal Paladin'],
  sorcerer: ['Sorcerer', 'Master Sorcerer'],
  druid: ['Druid', 'Elder Druid'],
};
const ICON_SIZE = 64;
const ICON_TIMEOUT_MS = 10_000;
const POLL_MS = 1000; // for what no message announces: XP/h, hunt name, connection
const MIN_GAP_MS = 50; // message-driven reports are at least this far apart
const STAT_MESSAGES = new Set(['player-vitals', 'player-stats', 'player-inventory', 'inventory-delta', 'hunt-analyzer-update',
  'instance-enter', 'loot-add', 'loot-remove', 'loot-update']);

export function multiviewFeed() {
  const bridge = window.hunteraMultiview;
  if (!bridge) return;

  game.onReady((gs) => {
    let last = '';
    let lastData = null;
    const report = () => {
      const online = gs.socket.status?.() === 'connected';
      let data = readCharacter(gs);
      // Connection lost: the game forgets the stats; keep the last ones, marked offline.
      if (!data && !online && lastData && gs.socket.playerName?.() === lastData.name) data = lastData;
      if (data) data = lastData = { ...data, online };
      const key = JSON.stringify(data);
      if (key === last) return;
      last = key;
      bridge.character(data);
    };
    report();
    setInterval(report, POLL_MS);
    let timer = null;
    let lastAt = 0;
    gs.socket.messages$.subscribe((msg) => {
      if (timer !== null || !STAT_MESSAGES.has(msg?.type)) return;
      // Not at once: this may run before the game has applied the message.
      timer = setTimeout(() => {
        timer = null;
        lastAt = Date.now();
        report();
      }, Math.max(0, lastAt + MIN_GAP_MS - Date.now()));
    });
  });

  trackDeaths();
  trackExperience();
  trackBalance();
  onDrop((item, count) => {
    const character = game.state.socket.playerName?.();
    if (!character) return; // watching someone else
    const value = itemValue(item.itemId) ?? COINS[item.itemId] ?? null;
    const { enabled, durationMs } = priceState.alert;
    const valuable = enabled && value !== null && value >= Math.max(1, alertThreshold()); // as in drop-alerts.js
    const at = Date.now();
    const drop = {
      character, itemId: item.itemId, name: item.name, count, at,
      value, color: ruleFor(value)?.color ?? null, alertMs: valuable ? durationMs : null,
    };
    setTimeout(() => bridge.drop({ ...drop, monster: dropSource(drop.itemId, at) }), SETTLE_MS);
    sendIcon(bridge, item.itemId);
  });
}

function readCharacter(gs) {
  const stats = gs.playerStats?.();
  const name = gs.socket.playerName?.();
  if (!stats || !name) return null;
  const id = gs.myPlayerId?.();
  const vocation = (id != null ? gs.creature?.(id)?.vocation : undefined) ?? stats.vocation;
  const names = VOCATIONS[vocation];
  // Same rounding as the game's own experience bar (one decimal, floored).
  const ratio = stats.experienceNeeded > 0 ? Math.min(1, Math.max(0, stats.experience / stats.experienceNeeded)) : 0;
  return {
    name,
    vocation: names ? names[stats.level >= PROMOTION_LEVEL ? 1 : 0] : vocation ? String(vocation) : 'Rookie',
    level: stats.level,
    percent: Math.floor(ratio * 1000) / 10,
    ...readRate(gs, stats),
    health: stats.health,
    maxHealth: stats.maxHealth,
    healthRegen: stats.healthRegen,
    mana: stats.mana,
    maxMana: stats.maxMana,
    manaRegen: stats.manaRegen,
    capacity: Number.isFinite(stats.capacity) ? stats.capacity : null, // 1/100 oz, like weights
    carried: carriedWeight(gs),
    gold: gs.inventory?.()?.gold ?? null,
    ...readHunt(gs),
    lootGold: coinsInLoot(gs),
    lootItems: sessionLootWorth(gs),
    stamina: Number.isFinite(stats.staminaMs) ? Math.floor(stats.staminaMs / 60_000) : null, // minutes
    activity: readActivity(gs),
    dead: !!gs.death?.(),
  };
}

/** Experience per hour (rounded, so it isn't sent every second for nothing) and minutes to the next level. */
function readRate(gs, stats) {
  const rate = experienceRate(gs);
  if (!rate) return { expHour: null, expEstimated: false, levelMin: null };
  const left = stats.experienceNeeded - stats.experience;
  return {
    expHour: Math.round(rate.perHour / 100) * 100,
    expEstimated: rate.estimated,
    levelMin: rate.perHour > 0 ? Math.ceil(Math.max(0, left) / rate.perHour * 60) : null,
  };
}

/** Loot, waste and what isn't sold yet in the current hunt; nulls outside one. */
function readHunt(gs) {
  const b = huntBalance(gs);
  if (!b) return { loot: null, waste: null, balance: null, balanceEstimated: false, unsold: 0, balanceEstimate: null };
  return { loot: b.loot, waste: b.waste, balance: b.loot - b.waste, balanceEstimated: b.estimated, unsold: b.unsold, balanceEstimate: b.estimate };
}

/** Weight of everything carried, as the game's capacity bar counts it. */
function carriedWeight(gs) {
  const inv = gs.inventory?.();
  if (!inv) return null;
  const items = [...(inv.slots ?? []), ...(inv.satchel ?? []), ...Object.values(inv.equipment ?? {})];
  return items.reduce((n, it) => n + (it?.weight ?? 0) * (it?.count ?? 1), 0);
}

/** Coins in the Session Loot window. */
function coinsInLoot(gs) {
  return (gs.loot?.() ?? []).reduce((n, it) => n + (it ? (COINS[it.itemId] ?? 0) * it.count : 0), 0);
}

/** Hunt name, or another kind of fight; null = idle. */
function readActivity(gs) {
  if (gs.inHunt?.()) {
    const id = gs.instance?.()?.scenarioId;
    return gs.huntCatalog?.().find((h) => h.id === id)?.name ?? 'Hunting';
  }
  if (gs.inDailyBoss?.() || gs.inBossRun?.()) return 'Boss';
  if (gs.inArena?.()) return 'Arena';
  if (gs.inRaid?.()) return 'Raid';
  return null;
}

const iconsDone = new Set(); // sent, already stored, or being fetched

async function sendIcon(bridge, itemId) {
  if (iconsDone.has(itemId)) return;
  iconsDone.add(itemId);
  try {
    if (!(await bridge.needsIcon(itemId))) return;
    const png = await iconPng(itemId);
    if (png) bridge.icon(itemId, png);
    else iconsDone.delete(itemId); // try again on the next drop
  } catch {
    iconsDone.delete(itemId);
  }
}

/**
 * The game's renderer sets a sprite strip (blob URL, one frame per animation
 * phase) as the canvas *background*. Wait for it, then copy out the first frame.
 */
async function iconPng(itemId) {
  const target = document.createElement('canvas');
  target.width = target.height = ICON_SIZE;
  let missing = false;
  const stop = game.drawItemIcon(itemId, target, 1, () => { missing = true; });
  const until = Date.now() + ICON_TIMEOUT_MS;
  let url;
  while (!(url = target.style.backgroundImage.match(/^url\("?(.+?)"?\)$/)?.[1])) {
    if (missing || Date.now() > until) { stop?.(); return null; }
    await new Promise((r) => setTimeout(r, 50));
  }
  stop?.();
  const img = new Image();
  img.src = url;
  await img.decode();
  const out = document.createElement('canvas');
  out.width = out.height = ICON_SIZE;
  out.getContext('2d').drawImage(img, 0, 0, ICON_SIZE, ICON_SIZE, 0, 0, ICON_SIZE, ICON_SIZE);
  return out.toDataURL('image/png');
}
