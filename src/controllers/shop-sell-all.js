// "Sell all (N gp)" button on the City Shop's Sell tab, also exposed as huntera.sellAll().
// Eligibility matches the game's Sell tab: backpack items the shop buys, not
// sell-locked, bound, imbued or tiered. One "shop-sell" {itemId, amount} per
// item type, the same as the Sell button.
import { css, onMutation } from '../core/dom.js';
import { api, game } from '../core/game.js';

const BTN_CLASS = 'tm-sell-all';

function sellableStacks() {
  const shop = game.state?.shop?.();
  const inv = game.state?.inventory?.();
  if (!shop || !inv) return [];
  const prices = new Map(shop.offers.filter((o) => o.sellPrice !== null).map((o) => [o.itemId, o.sellPrice]));
  const byId = new Map();
  for (const it of inv.slots) {
    if (!it || it.sellLocked || it.bound || it.imbuements || it.tier || !prices.has(it.itemId)) continue;
    const row = byId.get(it.itemId);
    if (row) row.count += it.count;
    else byId.set(it.itemId, { itemId: it.itemId, name: it.name, count: it.count, price: prices.get(it.itemId) });
  }
  return [...byId.values()];
}

const totalOf = (rows) => rows.reduce((s, r) => s + r.count * r.price, 0);

let selling = false;
async function sellAll({ confirmFirst = true } = {}) {
  const gs = game.state;
  if (selling || !gs?.shop?.()) return;
  const rows = sellableStacks();
  if (!rows.length) return;
  const summary = rows.map((r) => `${r.count}× ${r.name}`).join('\n');
  if (confirmFirst && !confirm(`Sell ${rows.length} item type(s) for ${totalOf(rows).toLocaleString()} gp?\n\n${summary}`)) return;
  selling = true;
  try {
    for (const r of rows) {
      if (!gs.shop()) break; // walked away / shop closed
      gs.sellShopItem(r.itemId, r.count);
      await new Promise((res) => setTimeout(res, 120));
    }
  } finally {
    selling = false;
  }
}

function update() {
  const tabs = document.querySelector('.shop-window > nav.tabs');
  if (!tabs) return;
  let btn = tabs.querySelector(`.${BTN_CLASS}`);
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = BTN_CLASS;
    btn.addEventListener('click', (e) => { e.stopPropagation(); sellAll(); });
    tabs.appendChild(btn);
  }
  const onSellTab = [...tabs.querySelectorAll('.tab')]
    .some((t) => t.classList.contains('active') && /sell|vender/i.test(t.textContent));
  // Guarded writes: `hidden` is observed, and re-setting it would re-trigger us every frame.
  if (btn.hidden !== !onSellTab) btn.hidden = !onSellTab;
  if (!onSellTab) return;
  const rows = sellableStacks();
  const label = rows.length ? `Sell all (${totalOf(rows).toLocaleString()} gp)` : 'Sell all';
  if (btn.textContent !== label) btn.textContent = label;
  const disabled = selling || !rows.length;
  if (btn.disabled !== disabled) btn.disabled = disabled;
}

export function shopSellAll() {
  api.sellAll = sellAll;

  css(`
    .shop-window nav.tabs { position: relative; }
    .${BTN_CLASS} {
      position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      padding: 3px 10px; font: 600 12px sans-serif; cursor: pointer;
      color: #e8d9a8; background: #3a2f17; border: 1px solid #8a6d2a; border-radius: 4px;
    }
    .${BTN_CLASS}:hover:not(:disabled) { background: #4d3e1d; }
    .${BTN_CLASS}:disabled { opacity: .45; cursor: default; }
  `);

  // Shop contents / inventory changes show up as DOM re-renders.
  onMutation(update, { raf: true });
}
