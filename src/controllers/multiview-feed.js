// Feeds the Multiview app's Live tab: character stats, drops and item icons.
// Does nothing outside Multiview (no `window.hunteraMultiview` bridge there).
// One-way: it only reports what the game shows, nothing comes back that acts.
//
// Bridge (multiview/src/game-preload.js):
//   character(data | null)   name, vocation, level, percent
//   drop({character, itemId, name, count, at})
//   needsIcon(itemId) -> Promise<boolean>;  icon(itemId, pngDataUrl)
import { game } from '../core/game.js';
import { onDrop } from '../core/loot-drops.js';

const PROMOTION_LEVEL = 20;
const VOCATIONS = {
  knight: ['Knight', 'Elite Knight'],
  paladin: ['Paladin', 'Royal Paladin'],
  sorcerer: ['Sorcerer', 'Master Sorcerer'],
  druid: ['Druid', 'Elder Druid'],
};
const ICON_SIZE = 64;
const ICON_TIMEOUT_MS = 10_000;
const POLL_MS = 1000;

export function multiviewFeed() {
  const bridge = window.hunteraMultiview;
  if (!bridge) return;

  game.onReady((gs) => {
    let last = '';
    const report = () => {
      const data = readCharacter(gs);
      const key = JSON.stringify(data);
      if (key === last) return;
      last = key;
      bridge.character(data);
    };
    report();
    setInterval(report, POLL_MS);
  });

  onDrop((item, count) => {
    const character = game.state.socket.playerName?.();
    if (!character) return; // watching someone else
    bridge.drop({ character, itemId: item.itemId, name: item.name, count, at: Date.now() });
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
  };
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
