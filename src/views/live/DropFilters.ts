import { createNode } from '../../shared/dom';
import { formatGold, parseAmount } from '../../shared/utils';
import { getElement } from '../utils';
import { DropLog } from './DropLog';
import type { DropRow } from './DropRow';
import { saveSettings, settings } from './settings';

type ToggleSetting = 'merge' | 'minOn';

/** The filter bar above the drop log. */
export class DropFilters {
  readonly dropLog = new DropLog((row) => this.isShown(row));

  private readonly names = getElement('names');
  private readonly search = getElement<HTMLInputElement>('search');
  private readonly minimum = getElement<HTMLInputElement>('min');
  private readonly total = getElement('total');
  private readonly emptyNote = getElement('none');

  private selectedCharacter: string | null = null;
  private charactersInGame: string[] = [];
  private renderedNames = '';

  init(): void {
    this.initToggle('merge', 'merge', () => {
      this.dropLog.rebuildRows();
      this.render();
    });

    this.initToggle('min-on', 'minOn', () => this.apply());
    this.initMinimum();

    this.search.addEventListener('input', () => this.apply());
  }

  setCharactersInGame(names: string[]): void {
    this.charactersInGame = names;
  }

  render(): void {
    const names = [...new Set([...this.charactersInGame, ...this.dropLog.characterNames])];

    if (this.selectedCharacter !== null && !names.includes(this.selectedCharacter)) {
      this.selectedCharacter = null;
      this.apply();
      return;
    }

    this.renderNames(names);
    this.renderTotal();
  }

  private apply(): void {
    this.dropLog.applyFilter();
    this.render();
  }

  private isShown({ lastDrop, monsters }: DropRow): boolean {
    if (this.selectedCharacter !== null && lastDrop.character !== this.selectedCharacter) {
      return false;
    }

    if (!this.isWorthEnough(lastDrop.value)) return false;

    const searchText = this.search.value.trim().toLowerCase();
    const names = [lastDrop.name, ...monsters.keys()];

    return names.some((name) => name.toLowerCase().includes(searchText));
  }

  private isWorthEnough(value: number | null): boolean {
    const minimumValue = settings.minOn ? this.getMinimumValue() : null;

    return minimumValue === null || (value ?? 0) >= minimumValue;
  }

  private getMinimumValue(): number | null {
    const amount = parseAmount(settings.min);

    return Number.isNaN(amount) ? null : amount;
  }

  private renderNames(names: string[]): void {
    // Unchanged buttons stay, so a click in progress isn't lost.
    const key = JSON.stringify([names, this.selectedCharacter]);

    if (key === this.renderedNames) return;

    this.renderedNames = key;
    this.names.replaceChildren(...[null, ...names].map((name) => this.createNameButton(name)));
  }

  private createNameButton(name: string | null): HTMLElement {
    const button = createNode('button', {
      text: name ?? 'All',
      attributes: { 'aria-pressed': String(name === this.selectedCharacter) },
    });

    button.addEventListener('click', () => {
      this.selectedCharacter = name;
      this.apply();
    });

    return button;
  }

  private renderTotal(): void {
    const shownRows = [...this.dropLog.rows.values()].filter(({ element }) => !element.hidden);
    const dropCount = shownRows.reduce((sum, row) => sum + row.dropCount, 0);
    const totalValue = shownRows.reduce((sum, row) => sum + row.totalValue, 0);

    this.total.textContent = `${dropCount.toLocaleString('en-US')} drops · ${formatGold(totalValue)}`;
    this.emptyNote.hidden = dropCount > 0;

    this.emptyNote.textContent = this.dropLog.isEmpty
      ? 'No drops yet.'
      : 'No drops match the filters.';
  }

  private initToggle(buttonId: string, setting: ToggleSetting, onChange: () => void): void {
    const button = getElement(buttonId);

    const render = (): void => {
      button.setAttribute('aria-pressed', String(settings[setting]));
    };

    button.addEventListener('click', () => {
      settings[setting] = !settings[setting];
      saveSettings();
      render();
      onChange();
    });

    render();
  }

  private initMinimum(): void {
    const renderValidity = (): void => {
      const isInvalid = this.getMinimumValue() === null;

      this.minimum.setAttribute('aria-invalid', String(isInvalid));
    };

    this.minimum.value = settings.min;

    this.minimum.addEventListener('input', () => {
      settings.min = this.minimum.value;
      saveSettings();
      renderValidity();
      this.apply();
    });

    renderValidity();
  }
}
