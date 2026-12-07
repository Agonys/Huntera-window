import { createNode } from '../../../shared/dom';
import type { LootPreset, LootRule } from '../../../shared/types';
import type { WindowPosition } from '../../types';
import { bringToFront, dragWindow, keepOnScreen } from '../../utils';

export const WINDOW_CLASS = 'tm-loot-presets-window';

const WINDOW_WIDTH_PX = 340;
const TOP_PX = 80;
const DELETE_CONFIRM_MS = 3000;

interface LootPresetsWindowOptions {
  apply: (preset: LootPreset, button: HTMLElement) => void;
  remove: (preset: LootPreset) => void;
  onClose: () => void;
}

export function describeRule({ autoLoot, destination }: LootRule): string {
  if (!autoLoot) return "Don't pick up";
  if (destination === 'sell') return 'Sell';
  if (destination === 'depot') return 'Depot';
  if (destination === 'guild') return 'Guild';
  return 'None';
}

function ruleKind({ autoLoot, destination }: LootRule): string {
  return autoLoot ? (destination ?? 'none') : 'skip';
}

function formatSavedAt(savedAt: number): string {
  return new Date(savedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
}

function countRules(rules: LootRule[]): string {
  const counts = new Map<string, number>();

  for (const rule of rules) {
    const label = describeRule(rule);

    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return [...counts].map(([label, count]) => `${count} ${label}`).join(' · ');
}

/** The saved loot rules of every view, to look through and apply. */
export class LootPresetsWindow {
  readonly element = createNode('section', { className: WINDOW_CLASS });

  private readonly list = createNode('div', { className: 'tm-presets' });
  private readonly expandedIds = new Set<string>();
  private presets: LootPreset[] = [];
  private position: WindowPosition | null = null;
  /** The preset whose Delete was clicked once. */
  private deletingId: string | null = null;
  private deleteTimer = 0;

  constructor(private readonly options: LootPresetsWindowOptions) {
    this.element.hidden = true;
    this.element.addEventListener('pointerdown', () => bringToFront(this.element), true);

    this.element.append(
      this.createHeader(),
      this.list,
      createNode('footer', {
        text: 'Save from Hunt → Prepare your hunt → Possible loot. Apply sets these items on this character; the place is only a label.',
      }),
    );

    document.body.append(this.element);
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  setOpen(isOpen: boolean): void {
    this.element.hidden = !isOpen;

    if (!isOpen) return;

    this.render();
    this.moveTo(this.position ?? { left: (innerWidth - WINDOW_WIDTH_PX) / 2, top: TOP_PX });
    this.keepOnScreen();
    bringToFront(this.element);
  }

  setPresets(presets: LootPreset[]): void {
    this.presets = presets;

    if (this.isOpen) this.render();
  }

  private render(): void {
    if (this.presets.length === 0) {
      this.list.replaceChildren(
        createNode('p', { className: 'tm-presets-empty', text: 'No presets yet.' }),
      );

      return;
    }

    this.list.replaceChildren(...this.presets.map((preset) => this.createPreset(preset)));
  }

  private createPreset(preset: LootPreset): HTMLElement {
    const isExpanded = this.expandedIds.has(preset.id);

    const toggle = createNode('button', {
      className: 'tm-preset-toggle',
      attributes: { type: 'button', 'aria-expanded': String(isExpanded) },
      title: countRules(preset.rules),
      children: [
        createNode('strong', { text: preset.huntName }),
        createNode('span', { text: `${preset.character} · ${formatSavedAt(preset.savedAt)}` }),
      ],
    });

    toggle.addEventListener('click', () => {
      if (isExpanded) this.expandedIds.delete(preset.id);
      else this.expandedIds.add(preset.id);

      this.render();
    });

    const applyButton = createNode('button', {
      className: 'tm-preset-apply',
      text: 'Apply',
      title: `Set these ${preset.rules.length} items' loot rules on this character`,
      attributes: { type: 'button' },
    });

    applyButton.addEventListener('click', () => this.options.apply(preset, applyButton));

    const element = createNode('div', {
      className: 'tm-preset',
      children: [
        createNode('div', {
          className: 'tm-preset-head',
          children: [toggle, applyButton, this.createDeleteButton(preset)],
        }),
      ],
    });

    if (isExpanded) element.append(this.createRules(preset.rules));

    return element;
  }

  private createDeleteButton(preset: LootPreset): HTMLElement {
    const isAsking = this.deletingId === preset.id;

    const button = createNode('button', {
      className: `tm-preset-delete${isAsking ? ' asking' : ''}`,
      text: isAsking ? 'Delete?' : '×',
      title: isAsking ? 'Click again to delete it for every view' : 'Delete',
      attributes: {
        type: 'button',
        'aria-label': `Delete ${preset.huntName} by ${preset.character}`,
      },
    });

    button.addEventListener('click', () => {
      clearTimeout(this.deleteTimer);

      if (isAsking) {
        this.deletingId = null;
        this.options.remove(preset);
        return;
      }

      this.deletingId = preset.id;

      this.deleteTimer = window.setTimeout(() => {
        this.deletingId = null;
        this.render();
      }, DELETE_CONFIRM_MS);

      this.render();
    });

    return button;
  }

  private createRules(rules: LootRule[]): HTMLElement {
    return createNode('ul', {
      className: 'tm-preset-rules',
      children: rules.map((rule) =>
        createNode('li', {
          attributes: { 'data-rule': ruleKind(rule) },
          children: [
            createNode('span', { text: rule.name }),
            createNode('span', { className: 'tm-preset-rule', text: describeRule(rule) }),
          ],
        }),
      ),
    });
  }

  private createHeader(): HTMLElement {
    const closeButton = createNode('button', {
      text: '×',
      attributes: { type: 'button', 'aria-label': 'Close loot presets' },
    });

    closeButton.addEventListener('click', this.options.onClose);

    const header = createNode('header', {
      children: [createNode('span', { text: 'Loot presets' }), closeButton],
    });

    header.addEventListener('pointerdown', (event) =>
      dragWindow(event, {
        element: this.element,
        from: this.position ?? { left: 0, top: 0 },
        moveTo: (position) => this.moveTo(position),
        onEnd: () => this.keepOnScreen(),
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
