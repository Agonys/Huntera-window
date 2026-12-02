// Valuable drop alerts: a small banner at the top of the screen when a hunt
// drops an item worth at least the configured threshold, styled after the
// game's own "RARE DROP" world notice.
//
// Detection, from server messages:
//   "loot-drop" {item}  an item was looted straight to you (auto-loot)
//   "loot-add"  {item}  an item landed in the Session Loot window. Stackable
//                       items keep one uid there, and the message carries the
//                       new stack total, so the drop is the increase per uid.
//   "loot-remove" / "loot-update" keep that per-uid count in sync (no alerts).
// (The Hunt Analyzer's loot list only counts items you take, so it misses
// Session Loot drops.)
//
// Value = unit value from inventory.itemValue (the same as the price-highlight
// rules: Own value → Npc / Auction). Threshold and duration come from
// core/price-rules.js and are set in the Price highlights window.
// Console: huntera.testDropAlert()
import { css } from '../core/dom.js';
import { api, game } from '../core/game.js';
import { itemValue } from '../core/inventory.js';
import { priceState, alertThreshold, ruleFor } from '../core/price-rules.js';

const STACK_CLASS = 'tm-drop-stack';
const MAX_VISIBLE = 4;
const EXIT_MS = 300;
const FALLBACK_ACCENT = '#b991ed';

const gp = (n) => `${Math.round(n).toLocaleString('en-US')} gp`;

export function dropAlerts() {
  css(`
    .${STACK_CLASS} {
      position: fixed;
      left: 50%;
      top: var(--tm-drop-top, 64px);
      z-index: 100000;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transform: translateX(-50%);
      pointer-events: none;
    }
    .tm-drop {
      --accent: ${FALLBACK_ACCENT};
      position: relative;
      isolation: isolate;
      width: 320px;
      max-width: calc(100vw - 16px);
      overflow: hidden;
      box-sizing: border-box;
      border: 1px solid color-mix(in srgb, var(--accent) 47%, transparent);
      border-top-color: color-mix(in srgb, var(--accent) 70%, white 10%);
      border-radius: 8px;
      background:
        radial-gradient(ellipse at 18% 70%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 64%),
        linear-gradient(115deg, #202133f5, #141a28fa 75%);
      box-shadow: 0 14px 45px #0008, 0 0 28px color-mix(in srgb, var(--accent) 10%, transparent), inset 0 1px #ffffff0a;
      color: #e5e9f5;
      font: 14px/1.5 system-ui, sans-serif;
      pointer-events: auto;
      animation: tm-drop-arrive .6s cubic-bezier(.16, 1, .3, 1) both;
    }
    .tm-drop * { box-sizing: border-box; }
    .tm-drop::before {
      content: "";
      position: absolute;
      left: 18%;
      top: 0;
      width: 50%;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--accent), #81e3e7, transparent);
      box-shadow: 0 0 12px var(--accent);
    }
    .tm-drop.departing { animation: tm-drop-depart ${EXIT_MS}ms ease-out both; }
    .tm-drop-scan {
      position: absolute;
      z-index: 2;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(110deg, transparent 30%, #ffffff10 47%, #cafbff19 50%, transparent 65%);
      transform: translate(-120%);
      animation: tm-drop-scan 1.25s .15s ease-out both;
    }
    .tm-drop-head {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 24px;
      padding: 3px 8px 3px 12px;
      border-bottom: 1px solid #a79bcc16;
      color: #a7afc6;
      font: 7px/1.4 ui-monospace, monospace;
      letter-spacing: .12em;
    }
    .tm-drop-signal { display: flex; gap: 2px; align-items: end; height: 9px; }
    .tm-drop-signal i { width: 2px; height: 4px; background: #83ddd9; }
    .tm-drop-signal i:nth-child(2) { height: 6px; }
    .tm-drop-signal i:nth-child(3) { height: 9px; }
    .tm-drop-tag {
      margin-left: auto;
      padding: 1px 5px;
      border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
      border-radius: 3px;
      background: color-mix(in srgb, var(--accent) 5%, transparent);
      color: color-mix(in srgb, var(--accent) 75%, white);
      font-size: 7px;
      letter-spacing: .07em;
      white-space: nowrap;
    }
    .tm-drop-dismiss {
      display: grid;
      place-items: center;
      width: 20px;
      height: 20px;
      margin: -2px -3px -2px 0;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: #aeb4c8;
      font: 16px/1 system-ui;
      cursor: pointer;
    }
    .tm-drop-dismiss:hover { color: #fff; background: #ffffff12; }
    .tm-drop-body { display: flex; align-items: center; gap: 10px; padding: 7px 12px; }
    .tm-drop-item {
      position: relative;
      flex: 0 0 46px;
      height: 46px;
      display: grid;
      place-items: center;
      background: radial-gradient(ellipse, color-mix(in srgb, var(--accent) 24%, transparent), transparent 72%);
      animation: tm-drop-item .65s .12s both;
    }
    .tm-drop-orbit {
      position: absolute;
      inset: 4px;
      border: 1px solid color-mix(in srgb, var(--accent) 23%, transparent);
      border-radius: 8px;
      transform: rotate(45deg);
    }
    .tm-drop-corners {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(#7ee1df, #7ee1df) top left / 7px 1px,
        linear-gradient(#7ee1df, #7ee1df) top left / 1px 7px,
        linear-gradient(var(--accent), var(--accent)) bottom right / 7px 1px,
        linear-gradient(var(--accent), var(--accent)) bottom right / 1px 7px;
      background-repeat: no-repeat;
      opacity: .7;
    }
    .tm-drop-item canvas {
      position: relative;
      width: 32px;
      height: 32px;
      image-rendering: pixelated;
      filter: drop-shadow(0 3px 7px #0a081ccc);
    }
    .tm-drop-qty {
      position: absolute;
      right: 0;
      bottom: 0;
      padding: 0 3px;
      border: 1px solid #746084;
      border-radius: 3px;
      background: #1a1727;
      color: #e4d9f1;
      font: 8px ui-monospace, monospace;
    }
    .tm-drop-info { min-width: 0; }
    .tm-drop-info p { margin: 0; color: #aab1c7; font-size: 10px; overflow-wrap: anywhere; }
    .tm-drop-info p strong { color: #e0e5f3; font-weight: 600; }
    .tm-drop-info h2 {
      margin: 0 0 1px;
      color: color-mix(in srgb, var(--accent) 70%, white);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.15;
      letter-spacing: -.025em;
      text-transform: capitalize;
      overflow-wrap: anywhere;
      text-shadow: 0 0 22px color-mix(in srgb, var(--accent) 15%, transparent);
    }
    .tm-drop-info .tm-drop-value { font-size: 9px; color: #a1acc0; }
    .tm-drop-info .tm-drop-value span { margin-right: 3px; color: #75c6cf; font-size: 11px; }
    .tm-drop-life { height: 2px; background: color-mix(in srgb, var(--accent) 11%, transparent); }
    .tm-drop-life span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, var(--accent), #83e1df);
      transform-origin: left;
      animation: tm-drop-life var(--tm-drop-duration) linear forwards;
    }
    .tm-drop:hover .tm-drop-life span { animation-play-state: paused; }
    @keyframes tm-drop-arrive { 0% { opacity: 0; transform: translateY(-12px) scale(.97); } to { opacity: 1; transform: none; } }
    @keyframes tm-drop-depart { 0% { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-8px); } }
    @keyframes tm-drop-scan { to { transform: translate(120%); } }
    @keyframes tm-drop-item { 0% { opacity: 0; transform: scale(.82); } to { opacity: 1; transform: none; } }
    @keyframes tm-drop-life { from { transform: scaleX(1); } to { transform: scaleX(0); } }
    @media (prefers-reduced-motion: reduce) {
      .tm-drop, .tm-drop-item, .tm-drop-scan { animation: none !important; }
      .tm-drop-scan { display: none; }
    }
  `);

  /* ---------- widget ---------- */

  let stack = null;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function stackTop() {
    const header = document.querySelector('#nav-store')?.closest('header');
    const bottom = header?.getBoundingClientRect().bottom;
    return `${Math.round((bottom > 0 ? bottom : 56) + 8)}px`;
  }

  function show({ itemId, name, count, value, where = 'looted', test = false }) {
    if (!stack?.isConnected) {
      stack = el('div', STACK_CLASS);
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    stack.style.setProperty('--tm-drop-top', stackTop());

    const card = el('article', 'tm-drop');
    card.style.setProperty('--accent', ruleFor(value)?.color ?? FALLBACK_ACCENT);
    card.style.setProperty('--tm-drop-duration', `${priceState.alert.durationMs}ms`);

    const head = el('header', 'tm-drop-head');
    const signal = el('span', 'tm-drop-signal');
    signal.append(el('i'), el('i'), el('i'));
    const dismiss = el('button', 'tm-drop-dismiss', '×');
    dismiss.type = 'button';
    dismiss.setAttribute('aria-label', 'Close notification');
    head.append(signal, el('span', null, test ? 'HUNTERA • PREVIEW' : 'HUNTERA • YOUR HUNT'), el('span', 'tm-drop-tag', 'VALUABLE DROP'), dismiss);

    const item = el('div', 'tm-drop-item');
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    item.append(el('span', 'tm-drop-orbit'), el('span', 'tm-drop-corners'), canvas);
    if (count > 1) item.append(el('span', 'tm-drop-qty', `×${count}`));
    const stopIcon = game.drawItemIcon(itemId, canvas, count);

    const info = el('div', 'tm-drop-info');
    const who = el('p');
    if (where === 'session') who.append('Dropped into ', el('strong', null, 'Session Loot'));
    else who.append(el('strong', null, 'You'), ' looted');
    const val = el('p', 'tm-drop-value');
    val.append(el('span', null, '◇'), count > 1 ? `${gp(value)} each · ${gp(value * count)}` : gp(value));
    info.append(who, el('h2', null, name), val);

    const body = el('div', 'tm-drop-body');
    body.append(item, info);
    const life = el('div', 'tm-drop-life');
    life.append(el('span'));
    card.append(el('div', 'tm-drop-scan'), head, body, life);

    let gone = false;
    const close = () => {
      if (gone) return;
      gone = true;
      card.classList.add('departing');
      setTimeout(() => { stopIcon?.(); card.remove(); }, EXIT_MS);
    };
    dismiss.addEventListener('click', close);
    // Timer = the lifetime bar's animation, so hovering (which pauses it) keeps the alert up.
    life.firstChild.addEventListener('animationend', close);

    stack.append(card);
    while (stack.children.length > MAX_VISIBLE) stack.firstChild.remove();
  }

  /* ---------- detection ---------- */

  const sessionLoot = new Map(); // uid -> count currently in the Session Loot window

  function consider(item, count, where) {
    if (!priceState.alert.enabled || !item || count <= 0) return;
    const value = itemValue(item.itemId);
    if (typeof value === 'number' && value >= Math.max(1, alertThreshold())) {
      show({ itemId: item.itemId, name: item.name, count, value, where });
    }
  }

  function onMessage(msg) {
    switch (msg?.type) {
      case 'loot-drop':
        consider(msg.item, msg.item?.count ?? 1, 'looted');
        break;
      case 'loot-add': {
        const { item } = msg;
        if (!item) break;
        const before = sessionLoot.get(item.uid) ?? 0;
        sessionLoot.set(item.uid, item.count ?? 1);
        consider(item, (item.count ?? 1) - before, 'session');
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

  game.onReady((gs) => {
    for (const it of gs.loot?.() ?? []) if (it) sessionLoot.set(it.uid, it.count ?? 1);
    gs.socket.messages$.subscribe(onMessage);
  });

  // Preview with the most valuable item you're carrying.
  api.testDropAlert = () => {
    const inv = game.state?.inventory?.();
    const items = [...(inv?.slots ?? []), ...(inv?.satchel ?? []), ...Object.values(inv?.equipment ?? {})].filter(Boolean);
    let best = null;
    for (const it of items) {
      const value = itemValue(it.itemId);
      if (typeof value === 'number' && (!best || value > best.value)) best = { itemId: it.itemId, name: it.name, count: 1, value };
    }
    show({ ...(best ?? { itemId: 3031, name: 'gold coin', count: 1, value: 1 }), test: true });
  };
}
