import { NAV_ICONS } from '../../../config/game';
import type { LootPreset } from '../../../shared/types';
import { BaseController } from '../../core';
import { addStyles, domObserver, game, logger } from '../../services';
import { setAttribute, setText, setTitle, showToast } from '../../utils';
import { getLootPresetsStyles } from './LootPresets.styles';
import { LootPresetsWindow, WINDOW_CLASS } from './LootPresetsWindow';
import { readLootRules, toLootConfig } from './readLootRules';

const NAV_BUTTON_ID = 'tm-nav-loot-presets';
const NAV_NEXT_BUTTON_ID = 'nav-character';
const NAV_LABEL = 'Loot presets';
/** The hunt's details, while "Prepare your hunt" shows them. */
const LOOT_SORT_SELECTOR = '.hunt-detail[data-hunt-id] .hunt-loot-sort';
const GAME_CHIP_SELECTOR = '.hunt-loot-code-chip';
const SAVE_CHIP_CLASS = 'tm-loot-save';
const NAV_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${NAV_ICONS.COLOR}" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
)}`;

interface Point {
  x: number;
  y: number;
}

/**
 * Loot rules saved from one character's loot list, shared by every view.
 * @see docs/decisions/tweaks/loot-presets.md
 */
export class LootPresetsController extends BaseController {
  readonly name = 'lootPresets';

  private readonly presetsWindow = new LootPresetsWindow({
    apply: (preset, button) => this.apply(preset, button),
    remove: (preset) => window.hunteraMultiview.deleteLootPreset(preset.id),
    onClose: () => this.setOpen(false),
  });

  init(): void {
    addStyles(getLootPresetsStyles({ windowClass: WINDOW_CLASS, navButtonId: NAV_BUTTON_ID }));

    window.hunteraMultiview.onLootPresets((presets) => this.presetsWindow.setPresets(presets));

    domObserver.onChange(() => this.render());
    this.render();
  }

  private render(): void {
    this.ensureNavButton();

    for (const sort of document.querySelectorAll(LOOT_SORT_SELECTOR)) this.ensureSaveChip(sort);
  }

  private ensureNavButton(): void {
    const nextButton = document.getElementById(NAV_NEXT_BUTTON_ID);

    if (!nextButton) return;

    const navButton = document.getElementById(NAV_BUTTON_ID);

    if (navButton && nextButton.previousElementSibling === navButton) {
      setAttribute(navButton, 'aria-pressed', String(this.presetsWindow.isOpen));
      return;
    }

    navButton?.remove();

    // A clone keeps the game's scoped-style attributes.
    const button = nextButton.cloneNode(true) as HTMLElement;
    const label = button.querySelector('.nav-label');
    const icon = button.querySelector('img');

    button.id = NAV_BUTTON_ID;
    button.classList.remove('active', 'selected');
    if (label) setText(label, NAV_LABEL);
    if (icon) icon.src = NAV_ICON;
    setTitle(button, NAV_LABEL);
    setAttribute(button, 'aria-label', NAV_LABEL);
    setAttribute(button, 'aria-pressed', String(this.presetsWindow.isOpen));

    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.setOpen(!this.presetsWindow.isOpen);
    });

    nextButton.before(button);
  }

  private ensureSaveChip(sort: Element): void {
    if (sort.querySelector(`.${SAVE_CHIP_CLASS}`)) return;

    const gameChip = sort.querySelector(GAME_CHIP_SELECTOR);

    if (!gameChip) return;

    // A clone keeps the chip's look; listeners aren't cloned.
    const chip = gameChip.cloneNode(false) as HTMLButtonElement;

    chip.classList.add(SAVE_CHIP_CLASS);
    chip.classList.remove('selected');
    chip.removeAttribute('aria-pressed');
    chip.textContent = 'Save rules';
    chip.title = 'Save this loot setup for every view: Loot presets in the top bar';

    chip.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      void this.save(chip, { x: event.clientX, y: event.clientY });
    });

    sort.append(chip);
  }

  private setOpen(isOpen: boolean): void {
    this.presetsWindow.setOpen(isOpen);
    this.render();
  }

  private async save(chip: HTMLElement, at: Point): Promise<void> {
    const huntId = (chip.closest('.hunt-detail') as HTMLElement | null)?.dataset.huntId;
    const hunt = game.state?.huntCatalog?.().find(({ id }) => id === huntId);

    if (!game.state || !hunt) {
      showToast({ ...at, text: "Can't read this hunt's loot", isPositive: false });
      return;
    }

    const rules = readLootRules(hunt, game.state);

    if (rules.length === 0) {
      showToast({ ...at, text: 'No loot to save', isPositive: false });
      return;
    }

    const isSaved = await window.hunteraMultiview.saveLootPreset({
      huntId: hunt.id,
      huntName: hunt.name,
      character: game.state.socket.playerName?.() ?? '',
      rules,
    });

    showToast({
      ...at,
      text: isSaved ? `Saved ${rules.length} rules` : 'Not saved',
      isPositive: isSaved,
    });
  }

  /** One click, one message: the same one the game's own Import sends. */
  private apply(preset: LootPreset, button: HTMLElement): void {
    const { left, top } = button.getBoundingClientRect();
    const at = { x: left, y: top };
    const gameState = game.state;

    if (!gameState?.importLootConfig) {
      if (gameState) logger.warn('the game has no importLootConfig');
      showToast({ ...at, text: "The game isn't ready", isPositive: false });
      return;
    }

    gameState.importLootConfig(toLootConfig(preset.rules));
    showToast({ ...at, text: `Applied ${preset.rules.length} rules`, isPositive: true });
  }
}
