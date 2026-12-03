import { LIVE_CARDS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { Character } from '../../shared/types';
import { createRateNode } from './createRateNode';
import { getCharacterStatus } from './getCharacterStatus';
import { formatClock, formatWeight, getPercent } from './utils';
import { VitalBar } from './VitalBar';

type BarName = 'health' | 'mana' | 'experience' | 'stamina' | 'capacity';

const BAR_ORDER: BarName[] = ['health', 'mana', 'experience', 'stamina', 'capacity'];

// The game's own capacity colour: green when empty, red when full.
const CAPACITY_EMPTY_HUE = 131.4;
const CAPACITY_HUE_RANGE = 142.8;

function createLine(className: string, children: (Node | string)[]): HTMLElement {
  return createNode('div', { className: `line ${className}`, children });
}

function formatRegeneration(amount: number): string {
  return amount > 0 ? `+${amount}` : '';
}

export class CharacterCard {
  readonly element = createNode('div');

  private readonly bars = new Map<BarName, VitalBar>();
  private shownBars: BarName[] = [];

  constructor(readonly name: string) {}

  render(character: Character): void {
    const { state, label } = getCharacterStatus(character);

    this.element.className = `card ${state}`;

    this.renderVitals(character);
    this.renderStamina(character);
    this.renderCapacity(character);

    const badge = createNode('span', { className: 'badge', text: label, title: label });

    const header = createLine('', [
      createNode('span', { className: 'name', text: character.name }),
      createNode('span', { className: 'level', text: character.vocation }),
    ]);

    this.place(header, createLine('foot', [badge, createRateNode(character)]));
  }

  private renderVitals(character: Character): void {
    const { health, maxHealth, healthRegen, mana, maxMana, manaRegen, level, percent } = character;
    const healthPercent = getPercent(health, maxHealth);

    this.getBar('health').render({
      className: healthPercent < LIVE_CARDS.LOW_HEALTH_PERCENT ? 'hp low' : 'hp',
      percent: healthPercent,
      center: `${health} / ${maxHealth}`,
      right: formatRegeneration(healthRegen),
    });

    this.getBar('mana').render({
      className: 'mana',
      percent: getPercent(mana, maxMana),
      center: `${mana} / ${maxMana}`,
      right: formatRegeneration(manaRegen),
    });

    this.getBar('experience').render({
      className: 'exp',
      percent,
      left: `Lv ${level}`,
      right: `${percent.toFixed(1)}%`,
    });
  }

  private renderStamina({ stamina }: Character): void {
    if (stamina === null) {
      this.bars.delete('stamina');
      return;
    }

    this.getBar('stamina').render({
      className: stamina < LIVE_CARDS.LOW_STAMINA_MINUTES ? 'stamina low' : 'stamina',
      percent: getPercent(stamina, LIVE_CARDS.MAX_STAMINA_MINUTES),
      left: 'Stamina',
      right: `${formatClock(stamina)}h`,
    });
  }

  private renderCapacity({ capacity, carried }: Character): void {
    if (capacity === null || carried === null) {
      this.bars.delete('capacity');
      return;
    }

    const bar = this.getBar('capacity');
    const fullness = Math.min(1, carried / Math.max(1, capacity));
    const hue = CAPACITY_EMPTY_HUE - CAPACITY_HUE_RANGE * fullness;

    bar.render({
      className: 'capacity',
      percent: getPercent(carried, capacity),
      left: 'Capacity',
      right: `${formatWeight(capacity - carried)} oz free`,
    });

    bar.element.style.setProperty('--fill', `hsl(${hue.toFixed(1)}, 54%, 40%)`);
    bar.element.title = `Carrying ${formatWeight(carried)} of ${formatWeight(capacity)} oz`;
  }

  private getBar(name: BarName): VitalBar {
    const existingBar = this.bars.get(name);

    if (existingBar) return existingBar;

    const bar = new VitalBar();

    this.bars.set(name, bar);

    return bar;
  }

  private place(header: HTMLElement, footer: HTMLElement): void {
    const barNames = BAR_ORDER.filter((name) => this.bars.has(name));

    // See docs/decisions/app/live-bars-are-updated-in-place.md
    if (barNames.join() === this.shownBars.join()) {
      this.element.firstElementChild?.replaceWith(header);
      this.element.lastElementChild?.replaceWith(footer);
      return;
    }

    const barElements = barNames.map((name) => this.getBar(name).element);

    this.element.replaceChildren(header, ...barElements, footer);
    this.shownBars = barNames;
  }
}
