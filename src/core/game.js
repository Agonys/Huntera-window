// Access to the game's own Angular services.
//
// The GameState service (providedIn: 'root') owns inventory, shop and
// dispatch state, plus `socket`, the game's socket service. Its class is
// exported from one of the hashed chunks. Chunk names change on every
// deploy, so we search the already-loaded chunks for a class with
// `configureQuickSellItem` + `dispatch`. Then we patch the prototype's
// `dispatch` (called for every server message) to capture the live instance.
//
// Console handle: window.huntera (see `api` below)
import { warn } from './log.js';

/**
 * Exposed as window.huntera:
 *   gameState      GameState service (signals: inventory(), shop(), quickSellItemIds(), …)
 *   socketService  socket service; .send({type, ...}) encodes the binary protocol for you
 *   ws             raw WebSocket (binary frames, so prefer send())
 *   send(msg)      shortcut for socketService.send(msg)
 *   onMessage(fn)  subscribe to decoded server messages; returns an unsubscribe function
 * Controllers may add more (e.g. sellAll()).
 */
export const api = {};

const readyCallbacks = [];

export const game = {
  /** The live GameState instance, or null until the first server message after hooking. */
  state: null,

  /**
   * Auction value of one item (what the item tooltip shows as "Auction Value"),
   * or undefined. Resolved once the game is hooked; until then always undefined.
   */
  auctionPrice: () => undefined,


  /**
   * Draw an item's icon onto `canvas` with the game's own renderer (the one
   * the rare-drop banner uses). Returns a cancel function. Calls `onMissing`
   * when there's no sprite. Until it is resolved, it only calls `onMissing`.
   */
  drawItemIcon: (itemId, canvas, count = 1, onMissing) => { onMissing?.(); return () => {}; },

  /** Run `fn(state)` once the game is hooked (immediately if it already is). */
  onReady(fn) {
    if (game.state) fn(game.state);
    else readyCallbacks.push(fn);
  },
};

/** Expose `window.huntera` and start looking for the GameState class (retries while chunks load). */
export function connectGame() {
  window.huntera = api;
  (async function retry(attempt = 0) {
    if (await hookGameState()) return;
    if (attempt < 30) setTimeout(() => retry(attempt + 1), 2000);
    else warn('GameState class not found; game-state features are disabled');
  })();
}

function captured(gs) {
  game.state = gs;
  findAuctionPrice();
  findItemIcon();
  const svc = gs.socket;
  Object.assign(api, {
    gameState: gs,
    socketService: svc,
    send: (msg) => svc.send(msg),
    onMessage: (fn) => {
      const sub = svc.messages$.subscribe(fn);
      return () => sub.unsubscribe();
    },
  });
  Object.defineProperty(api, 'ws', { configurable: true, enumerable: true, get: () => svc?.socket ?? null });
  for (const fn of readyCallbacks.splice(0)) {
    try { fn(gs); } catch (err) { warn('onReady callback failed', err); }
  }
}

/** URLs of the game's already-loaded JS chunks. */
function loadedChunkUrls() {
  return performance
    .getEntriesByType('resource')
    .map((e) => e.name)
    .filter((u) => u.startsWith(location.origin) && /\/chunk-[A-Z0-9]+\.js$/.test(u));
}

async function hookGameState() {
  const chunks = loadedChunkUrls();
  for (const url of chunks) {
    let mod;
    try { mod = await import(url); } catch { continue; }
    for (const exp of Object.values(mod)) {
      const proto = typeof exp === 'function' && exp.prototype;
      if (!proto || typeof proto.configureQuickSellItem !== 'function' || typeof proto.dispatch !== 'function') continue;
      // Patch once per page; each copy of this script adds its own hook to the list.
      if (!proto.__tmHooks) {
        const hooks = (proto.__tmHooks = []);
        const orig = proto.dispatch;
        proto.dispatch = function (msg) {
          for (const hook of hooks) hook(this);
          return orig.call(this, msg);
        };
      }
      proto.__tmHooks.push((inst) => { if (game.state !== inst) captured(inst); });
      return true;
    }
  }
  return false;
}

/*
 * Auction prices arrive in the "item-values" message (once, at login). The
 * game keeps them in a module-level Map, outside GameState, next to two
 * exported functions:
 *   function set(e) { ...; if (e.auction) { MAP.clear(); for (...) MAP.set(k, v) } }
 *   function get(e) { return MAP.get(e) }
 * Find the setter by its source, read MAP's local name from it, then pick the
 * exported getter that reads that same Map.
 */
let auctionSearch = null;
function findAuctionPrice() {
  auctionSearch ??= (async () => {
    for (const url of loadedChunkUrls()) {
      let mod;
      try { mod = await import(url); } catch { continue; }
      const fns = Object.values(mod).filter((f) => typeof f === 'function');
      const setter = fns.map(String).find((src) => src.includes('.auction)') && src.includes('.clear()'));
      const mapName = setter?.match(/if\(\w+\.auction\)\{([\w$]+)\.clear\(\)/)?.[1];
      if (!mapName) continue;
      const getter = mapGetter(fns, mapName);
      if (getter) {
        game.auctionPrice = (itemId) => getter(itemId);
        api.auctionPrice = game.auctionPrice;
        return true;
      }
    }
    warn('auction price lookup not found; "Auction value" items fall back to NPC price');
    return false;
  })();
  return auctionSearch;
}

/** The exported `function (k) { return MAP.get(k) }` for a Map's local name. */
function mapGetter(fns, mapName) {
  const re = new RegExp(`^function\\s*[\\w$]*\\((\\w+)\\)\\{return ${mapName.replace(/\$/g, '\\$')}\\.get\\(\\1\\)\\}$`);
  return fns.find((f) => re.test(String(f)));
}

/*
 * Item icon renderer. The rare-drop banner does
 *   this.stopIcon = X(this.drop.itemId, canvas, this.drop.count, onMissing)
 * where X is imported from another chunk. Find a chunk whose source contains
 * `stopIcon=X(`, read which chunk/export X is imported from, and import it.
 */
let iconSearch = null;
function findItemIcon() {
  iconSearch ??= (async () => {
    for (const url of loadedChunkUrls()) {
      let src;
      try { src = await (await fetch(url)).text(); } catch { continue; }
      const local = src.match(/stopIcon=([\w$]+)\(/)?.[1];
      if (!local) continue;
      for (const [, names, from] of src.matchAll(/import\{([^}]*)\}from"([^"]+)"/g)) {
        const pair = names.split(',').map((n) => n.trim().split(/\s+as\s+/)).find((p) => (p[1] ?? p[0]) === local);
        if (!pair) continue;
        let mod;
        try { mod = await import(new URL(from, url).href); } catch { break; }
        const fn = mod[pair[0]];
        if (typeof fn !== 'function') break;
        game.drawItemIcon = (itemId, canvas, count = 1, onMissing) => fn(itemId, canvas, count, onMissing);
        return true;
      }
    }
    warn('item icon renderer not found; drop alerts show no icon');
    return false;
  })();
  return iconSearch;
}
