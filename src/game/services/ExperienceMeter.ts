import { EXPERIENCE_METER } from '../../config/game';
import type { GameState } from '../types';
import { game } from './gameConnection';

interface ExperienceGain {
  at: number;
  amount: number;
}

interface ExperienceRate {
  perHour: number;
  isEstimated: boolean;
}

const MS_PER_HOUR = 3_600_000;
const { WARM_UP_MS, KEEP_MS } = EXPERIENCE_METER;

function getHourlyRate(amount: number, elapsedMs: number): number {
  return (amount * MS_PER_HOUR) / elapsedMs;
}

/** @see docs/decisions/tweaks/experience-rate.md */
export class ExperienceMeter {
  private gains: ExperienceGain[] = [];
  private startedAt = Date.now();

  start(): void {
    game.onReady((gameState) => {
      this.startedAt = Date.now();

      gameState.socket.messages$.subscribe((message) => {
        if (message?.type !== 'experience-gain' || !(message.value > 0)) return;
        if (message.playerId !== gameState.myPlayerId?.()) return;

        this.gains.push({ at: Date.now(), amount: message.value });
      });
    });
  }

  /** null outside a hunt, or when it is too early to tell. */
  getRate(gameState: GameState): ExperienceRate | null {
    return gameState.huntAnalyzer?.()
      ? this.getAnalyzerRate(gameState)
      : this.getEstimatedRate(gameState);
  }

  private getAnalyzerRate(gameState: GameState): ExperienceRate | null {
    const analyzer = gameState.huntAnalyzer?.();

    if (!analyzer) return null;

    const elapsedMs = Date.now() - analyzer.startedAt;

    if (elapsedMs < WARM_UP_MS) return null;

    return { perHour: getHourlyRate(analyzer.experience, elapsedMs), isEstimated: false };
  }

  private getEstimatedRate(gameState: GameState): ExperienceRate | null {
    const huntStartedAt = gameState.huntSessionStartedAt?.() ?? null;

    if (huntStartedAt === null) return null;

    const now = Date.now();
    const countedFrom = Math.max(huntStartedAt, this.startedAt, now - KEEP_MS);
    const elapsedMs = now - countedFrom;

    this.forgetBefore(now - KEEP_MS);

    if (elapsedMs < WARM_UP_MS) return null;

    const gained = this.gains
      .filter(({ at }) => at >= countedFrom)
      .reduce((sum, { amount }) => sum + amount, 0);

    return { perHour: getHourlyRate(gained, elapsedMs), isEstimated: true };
  }

  private forgetBefore(timestamp: number): void {
    const [oldestGain] = this.gains;

    if (!oldestGain || oldestGain.at >= timestamp) return;

    this.gains = this.gains.filter(({ at }) => at >= timestamp);
  }
}
