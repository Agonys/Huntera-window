import { createNode } from '../../shared/dom';
import type { Character } from '../../shared/types';
import { formatGold } from '../../shared/utils';
import { getElement } from '../utils';

type CharacterWithGold = Character & { gold: number };
type HuntField = 'loot' | 'waste' | 'balance';

const NOT_HUNTING = '–';

function hasGold(character: Character | null): character is CharacterWithGold {
  return character !== null && character.gold !== null;
}

function getEstimateMark(isEstimated: boolean): string {
  return isEstimated ? '~' : '';
}

/** @see docs/decisions/app/total-gold.md */
function getTotalGold({ gold, unsold }: CharacterWithGold): number {
  return gold + unsold;
}

function sumOf<T>(list: T[], getAmount: (item: T) => number): number {
  return list.reduce((sum, item) => sum + getAmount(item), 0);
}

function createLine(label: string, value: string, className = '', valueClass = ''): HTMLElement {
  return createNode('div', {
    className: `line ${className}`,
    children: [
      createNode('span', { text: label }),
      createNode('span', { text: value, className: valueClass }),
    ],
  });
}

function createHuntLine(
  label: string,
  amount: number | null,
  isEstimated: boolean,
  valueClass = '',
): HTMLElement {
  if (amount === null) return createLine(label, NOT_HUNTING);

  const text = `${getEstimateMark(isEstimated)}${formatGold(amount)}`;

  return createLine(label, text, '', amount ? valueClass : '');
}

function createBalanceLine(amount: number | null, isEstimated: boolean): HTMLElement {
  const isGain = amount !== null && amount > 0;

  const line = isGain
    ? createLine('Balance', `${getEstimateMark(isEstimated)}+${formatGold(amount)}`, '', 'gain')
    : createHuntLine('Balance', amount, isEstimated, 'loss');

  line.classList.add('balance');

  return line;
}

function createCharacterSummary(character: CharacterWithGold): HTMLElement {
  const { name, gold, loot, waste, balance, balanceEstimated, balanceEstimate } = character;
  const total = `${getEstimateMark(balanceEstimated)}${formatGold(getTotalGold(character))}`;
  const sessionLoot = character.lootGold + character.lootItems;
  const balanceLine = createBalanceLine(balance, balanceEstimated);

  if (balance !== null && !balanceEstimated) {
    const ourEstimate = formatGold(balanceEstimate ?? 0);

    balanceLine.title = `From the Hunt Analyzer. Our estimate: ${ourEstimate}`;
  }

  return createNode('div', {
    className: 'who',
    children: [
      createLine(name, total, 'main'),
      createLine('Current', formatGold(gold)),
      createHuntLine('Profit', loot, balanceEstimated),
      createHuntLine('Waste', waste, balanceEstimated, 'loss'),
      balanceLine,
      createLine('Session Loot (not counted)', formatGold(sessionLoot)),
    ],
  });
}

function createOverallSummary(characters: CharacterWithGold[], slotCount: number): HTMLElement[] {
  const hunting = characters.filter(({ balance }) => balance !== null);
  const isEstimated = hunting.some(({ balanceEstimated }) => balanceEstimated);
  const totalGold = sumOf(characters, getTotalGold);

  const sumOfHunts = (field: HuntField): number | null =>
    hunting.length ? sumOf(hunting, (character) => character[field] ?? 0) : null;

  const note = characters.length
    ? `${characters.length} of ${slotCount} characters in game`
    : 'No character in game';

  return [
    createNode('h2', { text: 'Total gold (current + unsold hunt loot)' }),
    createNode('div', {
      className: 'sum',
      text: `${getEstimateMark(isEstimated)}${formatGold(totalGold)}`,
    }),
    createLine('Current', formatGold(sumOf(characters, ({ gold }) => gold))),
    createHuntLine('Profit', sumOfHunts('loot'), isEstimated),
    createHuntLine('Waste', sumOfHunts('waste'), isEstimated, 'loss'),
    createBalanceLine(sumOfHunts('balance'), isEstimated),
    createNode('div', { className: 'note', text: note }),
  ];
}

export class GoldPanel {
  private readonly panel = getElement('gold');
  private renderedGold = '';

  render(characters: (Character | null)[]): void {
    const withGold = characters.filter(hasGold);
    const key = this.getKey(withGold);

    if (key === this.renderedGold) return;

    this.renderedGold = key;

    this.panel.replaceChildren(
      ...createOverallSummary(withGold, characters.length),
      ...withGold.map(createCharacterSummary),
    );
  }

  private getKey(characters: CharacterWithGold[]): string {
    return JSON.stringify(
      characters.map((character) => [
        character.name,
        character.gold,
        character.loot,
        character.waste,
        character.balance,
        character.balanceEstimated,
        character.balanceEstimate,
        character.unsold,
        character.lootGold,
        character.lootItems,
      ]),
    );
  }
}
