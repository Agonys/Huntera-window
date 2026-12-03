import { DROP_ALERTS, DROP_SOURCE } from '../../../config/game';
import type { Drop } from '../../../shared/types';
import { BaseController } from '../../core';
import { COIN_VALUES } from '../../data';
import {
  BalanceMeter,
  DropSource,
  ExperienceMeter,
  findPriceRule,
  game,
  getAlertThreshold,
  lootDrops,
  priceState,
} from '../../services';
import type { GameItem } from '../../types';
import { getItemValue } from '../../utils';
import { CharacterReader } from './CharacterReader';
import { CharacterReporter } from './CharacterReporter';
import { IconReporter } from './IconReporter';

/**
 * Reports the character, drops and item icons to the Live tab.
 *
 * @see docs/decisions/app/display-aid-only.md
 */
export class MultiviewFeedController extends BaseController {
  readonly name = 'multiviewFeed';

  private readonly dropSource = new DropSource();
  private readonly experienceMeter = new ExperienceMeter();
  private readonly balanceMeter = new BalanceMeter();
  private readonly iconReporter = new IconReporter();

  init(): void {
    const reader = new CharacterReader(this.experienceMeter, this.balanceMeter);

    game.onReady((gameState) => new CharacterReporter(gameState, reader).start());

    this.dropSource.start();
    this.experienceMeter.start();
    this.balanceMeter.start();

    lootDrops.onDrop(this.handleDrop);
  }

  private readonly handleDrop = (item: GameItem, count: number): void => {
    const character = game.state?.socket.playerName?.();
    const isWatchingSomeoneElse = !character;

    if (isWatchingSomeoneElse) return;

    const { itemId, name } = item;
    const value = getItemValue(itemId) ?? COIN_VALUES[itemId] ?? null;

    this.reportDrop({
      at: Date.now(),
      character,
      itemId,
      name,
      count,
      value,
      monster: null,
      color: findPriceRule(value)?.color ?? null,
    });

    void this.iconReporter.report(itemId);
  };

  private reportDrop(drop: Drop): void {
    const alertMs = this.isValuable(drop.value) ? priceState.alert.durationMs : null;

    // See docs/decisions/tweaks/drop-source.md
    setTimeout(() => {
      const monster = this.dropSource.findMonster(drop.itemId, drop.at);

      window.hunteraMultiview.drop({ ...drop, monster, alertMs });
    }, DROP_SOURCE.SETTLE_MS);
  }

  private isValuable(value: number | null): boolean {
    if (!priceState.alert.enabled || value === null) return false;

    return value >= Math.max(DROP_ALERTS.MIN_VALUE, getAlertThreshold());
  }
}
