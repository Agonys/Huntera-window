import { BALANCE_METER } from '../../config/game';
import { COIN_VALUES, SUPPLY_COSTS } from '../data';
import type { GameItem, GameMessage, GameState, HuntAnalyzer } from '../types';
import { getItemValue, getSessionLootWorth } from '../utils';
import { game } from './gameConnection';
import { type DropPlace, lootDrops } from './lootDrops';

interface HuntTotals {
  startedAt: number | null;
  coins: number;
  lootedWorth: number;
  sessionWorth: number;
  goldSpent: number;
  goldGained: number;
  suppliesUsed: number;
}

interface HuntBalance {
  loot: number;
  waste: number;
  isEstimated: boolean;
  /** Loot that isn't in the gold yet. */
  unsold: number;
  /** Our own balance, to compare with the Hunt Analyzer's. */
  estimate: number;
}

function createTotals(startedAt: number | null): HuntTotals {
  return {
    startedAt,
    coins: 0,
    lootedWorth: 0,
    sessionWorth: 0,
    goldSpent: 0,
    goldGained: 0,
    suppliesUsed: 0,
  };
}

function getAnalyzerCoins({ loot = [] }: HuntAnalyzer): number {
  return loot.reduce((sum, { itemId, count }) => sum + (COIN_VALUES[itemId] ?? 0) * count, 0);
}

/** @see docs/decisions/tweaks/waste-estimate.md */
export class BalanceMeter {
  private hunt = createTotals(null);
  private gold: number | null = null;

  start(): void {
    lootDrops.onDrop((item, count, place) => this.handleDrop(item, count, place));

    game.onReady((gameState) => {
      this.gold = gameState.inventory?.()?.gold ?? null;

      gameState.socket.messages$.subscribe((message) => this.handleMessage(gameState, message));
    });
  }

  /** null outside a hunt. */
  getBalance(gameState: GameState): HuntBalance | null {
    const currentHunt = this.getCurrentHunt(gameState);
    const analyzer = gameState.huntAnalyzer?.();

    if (!currentHunt && !analyzer) return null;

    const hunt = currentHunt ?? createTotals(null);
    const remainingSessionWorth = getSessionLootWorth(gameState);
    const takenSessionWorth = Math.max(0, hunt.sessionWorth - remainingSessionWorth);
    const itemsWorth = hunt.lootedWorth + takenSessionWorth;
    const loot = itemsWorth + hunt.coins;
    const waste = Math.max(hunt.goldSpent, hunt.suppliesUsed);
    const estimate = loot - waste;
    const goldFromSales = Math.max(0, hunt.goldGained - hunt.coins);

    if (!analyzer) {
      const unsold = Math.max(0, itemsWorth - goldFromSales);

      return { loot, waste, isEstimated: true, unsold, estimate };
    }

    const analyzerItemsWorth = analyzer.lootValue - getAnalyzerCoins(analyzer);

    return {
      loot: analyzer.lootValue,
      waste: analyzer.waste,
      isEstimated: false,
      unsold: Math.max(0, analyzerItemsWorth - goldFromSales),
      estimate,
    };
  }

  private getCurrentHunt(gameState: GameState | null): HuntTotals | null {
    const startedAt = gameState?.huntSessionStartedAt?.() ?? null;

    if (startedAt === null) return null;
    if (this.hunt.startedAt !== startedAt) this.hunt = createTotals(startedAt);

    return this.hunt;
  }

  private handleDrop(item: GameItem, count: number, place: DropPlace): void {
    const hunt = this.getCurrentHunt(game.state);

    if (!hunt) return;

    const coinValue = COIN_VALUES[item.itemId];

    if (coinValue) {
      hunt.coins += coinValue * count;
      return;
    }

    const worth = (getItemValue(item.itemId) ?? 0) * count;

    if (place === 'session') hunt.sessionWorth += worth;
    else hunt.lootedWorth += worth;
  }

  private handleMessage(gameState: GameState, message: GameMessage | undefined): void {
    switch (message?.type) {
      case 'creature-say':
        if (message.kind === 'spell' && message.id === gameState.myPlayerId?.()) {
          this.addSupplyUse(gameState, message.itemId);
        }

        break;

      case 'inventory-delta':
      case 'player-inventory':
        if (Number.isFinite(message.gold)) this.handleGold(gameState, Number(message.gold));
        break;
    }
  }

  private addSupplyUse(gameState: GameState, itemId: number | undefined): void {
    const hunt = this.getCurrentHunt(gameState);

    if (hunt && itemId !== undefined) hunt.suppliesUsed += SUPPLY_COSTS[itemId] ?? 0;
  }

  private handleGold(gameState: GameState, newGold: number): void {
    const change = this.gold === null ? 0 : newGold - this.gold;
    const hunt = this.getCurrentHunt(gameState);

    this.gold = newGold;

    if (!hunt) return;

    if (change > 0) hunt.goldGained += change;
    else if (change >= -BALANCE_METER.MAX_SUPPLY_COST) hunt.goldSpent -= change;
  }
}
