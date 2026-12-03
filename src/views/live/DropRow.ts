import { ITEM_ICON_SCHEME } from '../../shared/channels';
import { createNode } from '../../shared/dom';
import type { StoredDrop } from '../../shared/types';
import { formatGold } from '../../shared/utils';
import { formatDropTime } from './utils';

const NONE = '–';

/** One row of the drop log: a single drop, or all drops of an item by a character. */
export class DropRow {
  readonly element: HTMLElement;
  readonly monsters = new Map<string, number>();

  lastDrop: StoredDrop;
  itemCount = 0;
  dropCount = 0;
  totalValue = 0;

  private readonly quantity = createNode('b');
  private readonly value = createNode('span', { className: 'value' });
  private readonly source = createNode('span', { className: 'from' });
  private readonly time = createNode('span', { className: 'when' });

  constructor(drop: StoredDrop) {
    this.lastDrop = drop;

    const item = createNode('span', {
      className: 'item',
      children: [drop.name, this.quantity],
    });

    const character = createNode('span', {
      className: 'who',
      text: drop.character,
    });

    this.element = createNode('div', {
      className: 'row',
      children: [this.createIcon(), item, this.value, this.source, character, this.time],
    });
  }

  add(drop: StoredDrop): void {
    this.lastDrop = drop;
    this.count(drop, 1);
  }

  remove(drop: StoredDrop): void {
    this.count(drop, -1);
  }

  render(): void {
    const { value, color, at } = this.lastDrop;
    const monstersByDrops = [...this.monsters].sort((first, second) => second[1] - first[1]);

    this.quantity.textContent =
      this.itemCount > 1 ? `×${this.itemCount.toLocaleString('en-US')}` : '';

    this.value.textContent = value === null ? NONE : formatGold(this.totalValue);
    this.value.title = value === null ? 'No price' : `${formatGold(value)} each`;

    this.source.textContent = monstersByDrops.map(([name]) => name).join(', ') || NONE;
    this.source.title = monstersByDrops.map(([name, count]) => `${name}: ${count}`).join('\n');

    this.time.textContent = formatDropTime(at);
    this.time.title = new Date(at).toLocaleString('en-CA', { hour12: false });

    this.element.style.setProperty('--price', color ?? 'transparent');
    this.element.classList.toggle('priced', !!color);
  }

  private count(drop: StoredDrop, sign: 1 | -1): void {
    this.itemCount += sign * drop.count;
    this.dropCount += sign;
    this.totalValue += sign * drop.count * (drop.value ?? 0);

    if (!drop.monster) return;

    const monsterDrops = (this.monsters.get(drop.monster) ?? 0) + sign;

    if (monsterDrops > 0) this.monsters.set(drop.monster, monsterDrops);
    else this.monsters.delete(drop.monster);
  }

  private createIcon(): HTMLImageElement {
    const { itemId } = this.lastDrop;
    const icon = createNode('img', { attributes: { alt: '' } });

    // Not every icon is captured yet.
    icon.addEventListener('error', () => icon.classList.add('missing'));
    icon.addEventListener('load', () => icon.classList.remove('missing'));

    icon.dataset.item = String(itemId);
    icon.loading = 'lazy';
    icon.src = `${ITEM_ICON_SCHEME}://icon/${itemId}`;

    return icon;
  }
}
