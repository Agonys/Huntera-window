import type { StoredDrop } from '../../shared/types';
import { getElement } from '../utils';
import { DropRow } from './DropRow';
import { settings } from './settings';

type RowFilter = (row: DropRow) => boolean;

/** The drops and their rows, newest first. */
export class DropLog {
  readonly rows = new Map<string | number, DropRow>();

  private readonly container = getElement('rows');
  private readonly drops = new Map<number, StoredDrop>();
  private readonly dropsPerCharacter = new Map<string, number>();

  constructor(private readonly isShown: RowFilter) {}

  get isEmpty(): boolean {
    return this.drops.size === 0;
  }

  get characterNames(): string[] {
    return [...this.dropsPerCharacter.keys()];
  }

  clear(): void {
    this.drops.clear();
    this.dropsPerCharacter.clear();
    this.clearRows();
  }

  addMissing(drops: StoredDrop[]): void {
    const missingDrops = drops.filter(({ id }) => !this.drops.has(id));

    for (const drop of missingDrops) {
      this.drops.set(drop.id, drop);
      this.countCharacterDrop(drop.character, 1);
    }

    this.addToRows(missingDrops);
  }

  removeOlderThan(oldestDropId: number): void {
    const changedRows = new Set<DropRow>();

    for (const [dropId, drop] of this.drops) {
      if (dropId >= oldestDropId) break;

      this.drops.delete(dropId);
      this.countCharacterDrop(drop.character, -1);

      const key = this.getRowKey(drop);
      const row = this.rows.get(key);

      if (!row) continue;

      row.remove(drop);

      if (row.dropCount > 0) {
        changedRows.add(row);
        continue;
      }

      changedRows.delete(row);
      row.element.remove();
      this.rows.delete(key);
    }

    for (const row of changedRows) row.render();
  }

  rebuildRows(): void {
    this.clearRows();
    this.addToRows([...this.drops.values()]);
  }

  applyFilter(): void {
    for (const row of this.rows.values()) row.element.hidden = !this.isShown(row);
  }

  /** Rows drawn before their icon was captured load it again. */
  reloadIcon(itemId: number): void {
    const icons = this.container.querySelectorAll<HTMLImageElement>(`img[data-item="${itemId}"]`);

    for (const icon of icons) icon.src = `${icon.src.split('?')[0]}?new`;
  }

  private addToRows(drops: StoredDrop[]): void {
    const changedRows = new Set<DropRow>();

    for (const drop of drops) {
      const row = this.getOrCreateRow(drop);

      row.add(drop);

      // Re-adding moves the row to the end, so the set is ordered by latest drop.
      changedRows.delete(row);
      changedRows.add(row);
    }

    const newestFirst = document.createDocumentFragment();

    for (const row of changedRows) {
      row.render();
      row.element.hidden = !this.isShown(row);
      newestFirst.prepend(row.element);
    }

    this.container.prepend(newestFirst);
  }

  private getOrCreateRow(drop: StoredDrop): DropRow {
    const key = this.getRowKey(drop);
    const existingRow = this.rows.get(key);

    if (existingRow) return existingRow;

    const row = new DropRow(drop);

    this.rows.set(key, row);

    return row;
  }

  private getRowKey({ id, character, itemId, name }: StoredDrop): string | number {
    return settings.merge ? `${character}\t${itemId}\t${name}` : id;
  }

  private countCharacterDrop(character: string, change: 1 | -1): void {
    const count = (this.dropsPerCharacter.get(character) ?? 0) + change;

    if (count > 0) this.dropsPerCharacter.set(character, count);
    else this.dropsPerCharacter.delete(character);
  }

  private clearRows(): void {
    this.container.replaceChildren();
    this.rows.clear();
  }
}
