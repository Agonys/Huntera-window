import { createNode } from '../../shared/dom';
import type { Character } from '../../shared/types';
import { getElement } from '../utils';
import { CharacterCard } from './CharacterCard';

export class CharacterList {
  private readonly container = getElement('characters');
  private readonly cards: (CharacterCard | null)[] = [];
  private renderedCharacters = '';

  render(characters: (Character | null)[]): void {
    const key = JSON.stringify(characters);

    if (key === this.renderedCharacters) return;

    this.renderedCharacters = key;

    characters.forEach((character, slotIndex) => {
      this.place(this.renderSlot(character, slotIndex), slotIndex);
    });

    while (this.container.children.length > characters.length) {
      this.container.lastElementChild?.remove();
    }
  }

  private renderSlot(character: Character | null, slotIndex: number): HTMLElement {
    if (!character) {
      this.cards[slotIndex] = null;

      return createNode('div', {
        className: 'card empty',
        text: `Slot ${slotIndex + 1}: not in game`,
      });
    }

    const currentCard = this.cards[slotIndex];
    const isSameCharacter = currentCard?.name === character.name;
    const card = isSameCharacter ? currentCard : new CharacterCard(character.name);

    card.render(character);
    this.cards[slotIndex] = card;

    return card.element;
  }

  private place(element: HTMLElement, slotIndex: number): void {
    const currentElement = this.container.children[slotIndex];

    if (!currentElement) this.container.append(element);
    else if (currentElement !== element) currentElement.replaceWith(element);
  }
}
