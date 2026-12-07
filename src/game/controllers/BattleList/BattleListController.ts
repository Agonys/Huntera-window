import { BATTLE_LIST, NAV_ICONS } from '../../../config/game';
import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, domObserver, game, storage } from '../../services';
import type { WindowPosition } from '../../types';
import { ensureNavButton } from '../../utils';
import { getBattleListStyles } from './BattleList.styles';
import { BattleListWindow, WINDOW_CLASS } from './BattleListWindow';
import { BattleRoster } from './BattleRoster';
import { getMaxHealth } from './getMaxHealth';

interface SavedBattleList {
  isOpen: boolean;
  position: WindowPosition | null;
}

const NAV_BUTTON_ID = 'tm-nav-battle-list';
/** Left of Loot presets, or of Character while Loot presets isn't there yet. */
const NAV_NEXT_BUTTON_IDS = ['tm-nav-loot-presets', 'nav-character'];
const NAV_LABEL = 'Battle list';
/** The game draws its top bar only in game, not on the login or character screens. */
const IN_GAME_SELECTOR = '#nav-character';
/** Lucide's "chart-bar-decreasing": bars sorted longest first, like the list. ISC License. */
const NAV_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${NAV_ICONS.COLOR}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 6h12"/><path d="M7 11h8"/><path d="M7 16h3"/></svg>`,
)}`;

const CLOSED: SavedBattleList = { isOpen: false, position: null };

function readPosition(position: Partial<WindowPosition> | null | undefined): WindowPosition | null {
  const left = position?.left;
  const top = position?.top;

  if (typeof left !== 'number' || typeof top !== 'number') return null;

  return Number.isFinite(left) && Number.isFinite(top) ? { left, top } : null;
}

function readSaved(): SavedBattleList {
  const saved = storage.get<Partial<SavedBattleList> | null>(STORAGE_KEYS.BATTLE_LIST, null);

  return { isOpen: saved?.isOpen === true, position: readPosition(saved?.position) };
}

/**
 * A window with the monsters around and their health, from the server's messages
 * (Battle list in the game's top bar). Display only.
 * @see docs/decisions/tweaks/battle-list.md
 */
export class BattleListController extends BaseController {
  readonly name = 'battleList';

  private readonly roster = new BattleRoster(() => game.state?.myPlayerId?.());
  private saved: SavedBattleList = CLOSED;
  private renderFrame = 0;

  private readonly battleWindow = new BattleListWindow({
    getMaxHealth: (name) => getMaxHealth(name, game.state?.cyclopediaCatalog?.()?.monsters),
    onClose: () => this.setOpen(false),
    onMoved: (position) => this.save({ ...this.saved, position }),
  });

  init(): void {
    this.saved = readSaved();

    addStyles(
      getBattleListStyles({
        windowClass: WINDOW_CLASS,
        navButtonId: NAV_BUTTON_ID,
        widthPx: BATTLE_LIST.WIDTH_PX,
        barColors: BATTLE_LIST.BAR_COLORS,
      }),
    );

    game.onReady((gameState) => {
      this.roster.reset(gameState.snapshotRoster?.());
      this.scheduleRender();

      gameState.socket.messages$.subscribe((message) => {
        if (this.roster.handle(message)) this.scheduleRender();
      });
    });

    domObserver.onChange(() => this.sync());
    this.sync();
  }

  /** Shows the window only in game, so a saved open window waits out the login screens. */
  private sync(): void {
    this.renderNavButton();

    const isShown = this.saved.isOpen && document.querySelector(IN_GAME_SELECTOR) !== null;

    if (isShown === this.battleWindow.isOpen) return;

    this.battleWindow.setOpen(isShown, this.saved.position);

    if (isShown) this.render();
  }

  private renderNavButton(): void {
    ensureNavButton({
      id: NAV_BUTTON_ID,
      label: NAV_LABEL,
      icon: NAV_ICON,
      isPressed: this.saved.isOpen,
      beforeIds: NAV_NEXT_BUTTON_IDS,
      onClick: () => this.setOpen(!this.saved.isOpen),
    });
  }

  private setOpen(isOpen: boolean): void {
    this.save({ ...this.saved, isOpen });
    this.sync();
  }

  private save(saved: SavedBattleList): void {
    this.saved = saved;
    storage.set(STORAGE_KEYS.BATTLE_LIST, saved);
  }

  private scheduleRender(): void {
    if (!this.battleWindow.isOpen || this.renderFrame) return;

    this.renderFrame = requestAnimationFrame(() => this.render());
  }

  private render(): void {
    cancelAnimationFrame(this.renderFrame);
    this.renderFrame = 0;
    this.battleWindow.render(this.roster.getSorted());
  }
}
