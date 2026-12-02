// Items dropped by your hunts, from server messages:
//   "loot-drop" {item}  an item was looted straight to you (auto-loot)
//   "loot-add"  {item}  an item landed in the Session Loot window. Stackable
//                       items keep one uid there, and the message carries the
//                       new stack total, so the drop is the increase per uid.
//   "loot-remove" / "loot-update" keep that per-uid count in sync (no drops).
// (The Hunt Analyzer's loot list only counts items you take, so it misses
// Session Loot drops.)
import { game } from './game.js';
import { warn } from './log.js';

const listeners = [];
const sessionLoot = new Map(); // uid -> count currently in the Session Loot window
let started = false;

/** Run `fn(item, count, where)` for every drop; `where` is 'looted' or 'session'. */
export function onDrop(fn) {
  listeners.push(fn);
  if (started) return;
  started = true;
  game.onReady((gs) => {
    for (const it of gs.loot?.() ?? []) if (it) sessionLoot.set(it.uid, it.count ?? 1);
    gs.socket.messages$.subscribe(onMessage);
  });
}

function emit(item, count, where) {
  if (!item || count <= 0) return;
  for (const fn of listeners) {
    try { fn(item, count, where); } catch (err) { warn('drop listener failed', err); }
  }
}

function onMessage(msg) {
  switch (msg?.type) {
    case 'loot-drop':
      emit(msg.item, msg.item?.count ?? 1, 'looted');
      break;
    case 'loot-add': {
      const { item } = msg;
      if (!item) break;
      const before = sessionLoot.get(item.uid) ?? 0;
      sessionLoot.set(item.uid, item.count ?? 1);
      emit(item, (item.count ?? 1) - before, 'session');
      break;
    }
    case 'loot-remove':
      sessionLoot.delete(msg.uid);
      break;
    case 'loot-update':
      sessionLoot.clear();
      for (const it of msg.slots ?? []) if (it) sessionLoot.set(it.uid, it.count ?? 1);
      break;
  }
}
