// Overlay renderer: overview tile hit-areas + tab bar.
const grid = document.getElementById('grid');
const tabs = document.getElementById('tabs');
const ticker = document.getElementById('ticker');

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function render({ focused, slots, tile }) {
  document.body.className = focused === null ? 'overview' : focused === 'live' ? 'live' : 'focus';

  grid.replaceChildren(...slots.map((s) => {
    const t = el('div', `tile ${s.index % 2 ? 'right' : 'left'} ${s.index < 2 ? 'top' : 'bottom'}`);
    Object.assign(t.style, {
      left: `${(s.index % 2) * (tile.w + tile.gap)}px`,
      top: `${tile.top + Math.floor(s.index / 2) * (tile.h + tile.gap)}px`,
      width: `${tile.w}px`,
      height: `${tile.h}px`,
    });
    const label = el('div', 'label');
    label.append(el('b', null, String(s.index + 1)), s.title);
    t.append(label);
    t.title = `Play slot ${s.index + 1} (Ctrl+${s.index + 1})`;
    t.addEventListener('click', () => window.multiview.focusSlot(s.index));
    return t;
  }));

  const back = el('button', focused === null ? 'active' : null, '◱ Overview');
  back.title = 'Back to the overview (Ctrl+0)';
  back.addEventListener('click', () => window.multiview.overview());
  const buttons = slots.map((s) => {
    const b = el('button', s.index === focused ? 'active' : null, `${s.index + 1} · ${s.title}`);
    b.title = `Ctrl+${s.index + 1}`;
    b.addEventListener('click', () => window.multiview.focusSlot(s.index));
    return b;
  });
  const live = el('button', focused === 'live' ? 'active' : null, '● Live');
  live.title = 'Characters and drops of all slots (Ctrl+5)';
  live.addEventListener('click', () => window.multiview.live());
  tabs.replaceChildren(back, el('span', 'sep'), ...buttons, el('span', 'sep'), live);
}

// Valuable drops of any character, one at a time, in the middle of the bar (focus mode only).
const alerts = [];
const MAX_WAITING = 10;
const BUSY_MS = 2500; // shown this long when more are waiting
const gp = (n) => `${Math.round(n).toLocaleString('en-US')} gp`;
let showing = false;

function nextAlert() {
  const a = alerts.shift();
  showing = !!a;
  ticker.hidden = !a;
  if (!a) return;
  ticker.style.setProperty('--price', a.color ?? 'var(--gold)');
  ticker.replaceChildren(
    el('b', null, a.count > 1 ? `${a.name} ×${a.count}` : a.name), ' - ', gp((a.value ?? 0) * a.count), ' - ', a.character);
  setTimeout(nextAlert, alerts.length ? Math.min(BUSY_MS, a.durationMs) : a.durationMs);
}

window.multiview.onAlert((a) => {
  alerts.push(a);
  if (alerts.length > MAX_WAITING) alerts.shift();
  if (!showing) nextAlert();
});

window.multiview.onState(render);
