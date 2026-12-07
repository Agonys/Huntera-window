import { BATTLE_LIST } from '../../../config/game';
import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, game, optionsTab, storage } from '../../services';
import type { WindowPosition } from '../../types';
import { getBattleListStyles } from './BattleList.styles';
import { BattleListWindow, WINDOW_CLASS } from './BattleListWindow';
import { BattleRoster } from './BattleRoster';
import { getMaxHealth } from './getMaxHealth';

interface SavedBattleList {
  isOpen: boolean;
  position: WindowPosition | null;
}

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
 * (Options → Tweaks). Display only.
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

    this.addOptions();

    if (!this.saved.isOpen) return;

    this.battleWindow.setOpen(true, this.saved.position);
    this.render();
  }

  private addOptions(): void {
    optionsTab.addSection({
      title: 'Battle list',
      intro: 'The monsters around you, with their health.',
      settings: [
        {
          label: 'Show battle list',
          description:
            'A small window with every monster in sight, most health first: name, health in percent and a bar. Point at one to see its hit points. Drag it by its title.',
          isOn: () => this.saved.isOpen,
          setOn: (isOn) => this.setOpen(isOn),
        },
      ],
    });
  }

  private setOpen(isOpen: boolean): void {
    this.save({ ...this.saved, isOpen });
    this.battleWindow.setOpen(isOpen, this.saved.position);

    if (isOpen) this.render();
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
