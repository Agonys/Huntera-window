// Overlay renderer: overview tile hit-areas + tab bar.
const grid = document.getElementById('grid');
const bar = document.getElementById('bar');

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function render({ focused, slots, tile }) {
  document.body.className = focused === null ? 'overview' : 'focus';

  grid.replaceChildren(...slots.map((s) => {
    const t = el('div', 'tile');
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
  bar.replaceChildren(back, el('span', 'sep'), ...buttons, el('span', 'sep'), live, el('span', 'hint', 'Ctrl+1…4 slot · Ctrl+5 live · Ctrl+0 overview'));
}

window.multiview.onState(render);
