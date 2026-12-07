import { BATTLE_LIST } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import type { WindowPosition } from '../../types';
import {
  bringToFront,
  dragWindow,
  keepOnScreen,
  setAttribute,
  setHidden,
  setStyle,
  setText,
  setTitle,
} from '../../utils';
import type { BattleEntry } from './BattleRoster';

export const WINDOW_CLASS = 'tm-battle-list-window';

const EMPTY_TEXT = 'No monsters around';

interface BattleListWindowOptions {
  getMaxHealth: (name: string) => number | null;
  onClose: () => void;
  onMoved: (position: WindowPosition) => void;
}

interface BattleRow {
  element: HTMLElement;
  name: HTMLElement;
  percent: HTMLElement;
  fill: HTMLElement;
}

/** Which of `BATTLE_LIST.BAR_COLORS`: the styles colour the bar by it. */
function getBarLevel(healthPercent: number): number {
  const colors = BATTLE_LIST.BAR_COLORS;
  const level = colors.findIndex(({ fromPercent }) => healthPercent >= fromPercent);

  return level === -1 ? colors.length - 1 : level;
}

function describeHealth(name: string, healthPercent: number, maxHealth: number | null): string {
  if (maxHealth === null) return `${name}: ${healthPercent}%`;

  const health = Math.round((maxHealth * healthPercent) / 100);

  return `${name}: ≈ ${health.toLocaleString()} / ${maxHealth.toLocaleString()} HP`;
}

/** The monsters around, most health first: name, health and a bar each. */
export class BattleListWindow {
  readonly element = createNode('section', { className: WINDOW_CLASS });

  private readonly list = createNode('div', { className: 'tm-battle-rows' });
  private readonly empty = createNode('p', { className: 'tm-battle-empty', text: EMPTY_TEXT });
  private readonly count = createNode('span', { className: 'tm-battle-count' });
  private readonly rows = new Map<number, BattleRow>();
  private position: WindowPosition | null = null;

  constructor(private readonly options: BattleListWindowOptions) {
    this.element.hidden = true;
    this.element.addEventListener('pointerdown', () => bringToFront(this.element), true);
    this.element.append(this.createHeader(), this.list, this.empty);

    document.body.append(this.element);
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  setOpen(isOpen: boolean, position: WindowPosition | null): void {
    this.element.hidden = !isOpen;

    if (!isOpen) return;

    this.moveTo(
      position ?? {
        left: innerWidth - BATTLE_LIST.WIDTH_PX - BATTLE_LIST.START_MARGIN_PX,
        top: BATTLE_LIST.START_TOP_PX,
      },
    );

    this.keepOnScreen();
    bringToFront(this.element);
  }

  render(entries: BattleEntry[]): void {
    const shownIds = new Set(entries.map(({ id }) => id));

    for (const [id, row] of this.rows) {
      if (shownIds.has(id)) continue;

      row.element.remove();
      this.rows.delete(id);
    }

    entries.forEach((entry, index) => {
      const row = this.rows.get(entry.id) ?? this.createRow(entry.id);

      this.fillRow(row, entry);

      // Moves only the rows that are out of place.
      if (this.list.children[index] !== row.element) {
        this.list.insertBefore(row.element, this.list.children[index] ?? null);
      }
    });

    setText(this.count, String(entries.length));
    setHidden(this.empty, entries.length > 0);
  }

  private createRow(id: number): BattleRow {
    const name = createNode('span', { className: 'tm-battle-name' });
    const percent = createNode('span', { className: 'tm-battle-percent' });
    const fill = createNode('div', { className: 'tm-battle-fill' });

    const element = createNode('div', {
      className: 'tm-battle-row',
      children: [
        createNode('div', { className: 'tm-battle-line', children: [name, percent] }),
        createNode('div', { className: 'tm-battle-bar', children: [fill] }),
      ],
    });

    const row = { element, name, percent, fill };

    this.rows.set(id, row);

    return row;
  }

  private fillRow(row: BattleRow, { name, healthPercent }: BattleEntry): void {
    setText(row.name, name);
    setText(row.percent, `${healthPercent}%`);
    setStyle(row.fill, 'width', `${healthPercent}%`);
    setAttribute(row.fill, 'data-level', String(getBarLevel(healthPercent)));
    setTitle(row.element, describeHealth(name, healthPercent, this.options.getMaxHealth(name)));
  }

  private createHeader(): HTMLElement {
    const closeButton = createNode('button', {
      text: '×',
      attributes: { type: 'button', 'aria-label': 'Close battle list' },
    });

    closeButton.addEventListener('click', this.options.onClose);

    const header = createNode('header', {
      children: [createNode('span', { children: ['Battle list ', this.count] }), closeButton],
    });

    header.addEventListener('pointerdown', (event) =>
      dragWindow(event, {
        element: this.element,
        from: this.position ?? { left: 0, top: 0 },
        moveTo: (position) => this.moveTo(position),
        onEnd: () => {
          this.keepOnScreen();
          if (this.position) this.options.onMoved(this.position);
        },
      }),
    );

    return header;
  }

  private moveTo(position: WindowPosition): void {
    this.position = position;
    this.element.style.left = `${position.left}px`;
    this.element.style.top = `${position.top}px`;
  }

  private keepOnScreen(): void {
    const position = this.position && keepOnScreen(this.element, this.position);

    if (position) this.moveTo(position);
  }
}
