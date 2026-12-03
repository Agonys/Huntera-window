import { MULTIVIEW_FEED } from '../../../config/game';
import type { Character, CharacterHunt, CharacterRate } from '../../../shared/types';
import { PROMOTION_LEVEL, UNKNOWN_VOCATION_NAME, VOCATION_NAMES } from '../../data';
import type { BalanceMeter, ExperienceMeter } from '../../services';
import type { GameState, PlayerStats } from '../../types';
import { getCarriedItems, getSessionLootCoins, getSessionLootWorth } from '../../utils';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;

export type OfflineCharacter = Omit<Character, 'online'>;

const NOT_HUNTING: CharacterHunt = {
  loot: null,
  waste: null,
  balance: null,
  balanceEstimated: false,
  unsold: 0,
  balanceEstimate: null,
};

const NO_RATE: CharacterRate = {
  expHour: null,
  expEstimated: false,
  levelMin: null,
};

function toFiniteOrNull(value: number | undefined): number | null {
  return value !== undefined && Number.isFinite(value) ? value : null;
}

/** Reads what the Live tab shows about the character from the game's state. */
export class CharacterReader {
  constructor(
    private readonly experienceMeter: ExperienceMeter,
    private readonly balanceMeter: BalanceMeter,
  ) {}

  /** null when no character is in game. */
  read(gameState: GameState): OfflineCharacter | null {
    const stats = gameState.playerStats?.();
    const name = gameState.socket.playerName?.();

    if (!stats || !name) return null;

    return {
      name,
      vocation: this.getVocationName(gameState, stats),
      level: stats.level,
      percent: this.getLevelPercent(stats),
      ...this.getRate(gameState, stats),
      health: stats.health,
      maxHealth: stats.maxHealth,
      healthRegen: stats.healthRegen,
      mana: stats.mana,
      maxMana: stats.maxMana,
      manaRegen: stats.manaRegen,
      capacity: toFiniteOrNull(stats.capacity),
      carried: this.getCarriedWeight(gameState),
      gold: gameState.inventory?.()?.gold ?? null,
      ...this.getHunt(gameState),
      lootGold: getSessionLootCoins(gameState),
      lootItems: getSessionLootWorth(gameState),
      stamina: this.getStaminaMinutes(stats),
      activity: this.getActivity(gameState),
      dead: !!gameState.death?.(),
    };
  }

  private getVocationName(gameState: GameState, stats: PlayerStats): string {
    const playerId = gameState.myPlayerId?.() ?? null;
    const creature = playerId === null ? undefined : gameState.creature?.(playerId);
    const vocation = creature?.vocation ?? stats.vocation;
    const names = VOCATION_NAMES[vocation ?? ''];

    if (names) return stats.level >= PROMOTION_LEVEL ? names.promoted : names.base;

    return vocation ? String(vocation) : UNKNOWN_VOCATION_NAME;
  }

  // Floored to one decimal, like the game's own bar.
  private getLevelPercent({ experience, experienceNeeded }: PlayerStats): number {
    if (experienceNeeded <= 0) return 0;

    const progress = Math.min(1, Math.max(0, experience / experienceNeeded));

    return Math.floor(progress * 1000) / 10;
  }

  private getRate(gameState: GameState, stats: PlayerStats): CharacterRate {
    const rate = this.experienceMeter.getRate(gameState);

    if (!rate) return NO_RATE;

    const { perHour, isEstimated } = rate;
    const remaining = Math.max(0, stats.experienceNeeded - stats.experience);
    const { RATE_ROUNDING } = MULTIVIEW_FEED;

    return {
      // Rounded, so it isn't sent every second for nothing.
      expHour: Math.round(perHour / RATE_ROUNDING) * RATE_ROUNDING,
      expEstimated: isEstimated,
      levelMin: perHour > 0 ? Math.ceil((remaining / perHour) * MINUTES_PER_HOUR) : null,
    };
  }

  private getHunt(gameState: GameState): CharacterHunt {
    const balance = this.balanceMeter.getBalance(gameState);

    if (!balance) return NOT_HUNTING;

    const { loot, waste, isEstimated, unsold, estimate } = balance;

    return {
      loot,
      waste,
      balance: loot - waste,
      balanceEstimated: isEstimated,
      unsold,
      balanceEstimate: estimate,
    };
  }

  private getCarriedWeight(gameState: GameState): number | null {
    if (!gameState.inventory?.()) return null;

    return getCarriedItems(gameState).reduce(
      (sum, { weight = 0, count = 1 }) => sum + weight * count,
      0,
    );
  }

  private getStaminaMinutes({ staminaMs }: PlayerStats): number | null {
    const stamina = toFiniteOrNull(staminaMs);

    return stamina === null ? null : Math.floor(stamina / MS_PER_MINUTE);
  }

  private getActivity(gameState: GameState): string | null {
    if (gameState.inHunt?.()) return this.getHuntName(gameState);
    if (gameState.inDailyBoss?.() || gameState.inBossRun?.()) return 'Boss';
    if (gameState.inArena?.()) return 'Arena';
    if (gameState.inRaid?.()) return 'Raid';

    return null;
  }

  private getHuntName(gameState: GameState): string {
    const huntId = gameState.instance?.()?.scenarioId;
    const hunt = gameState.huntCatalog?.().find(({ id }) => id === huntId);

    return hunt?.name ?? 'Hunting';
  }
}
