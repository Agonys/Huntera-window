import { MULTIVIEW_FEED } from '../../../config/game';
import type { Character } from '../../../shared/types';
import type { GameMessage, GameState } from '../../types';
import type { CharacterReader, OfflineCharacter } from './CharacterReader';

const STAT_MESSAGES = new Set<GameMessage['type']>([
  'player-vitals',
  'player-stats',
  'player-inventory',
  'inventory-delta',
  'hunt-analyzer-update',
  'instance-enter',
  'loot-add',
  'loot-remove',
  'loot-update',
]);

/** @see docs/decisions/tweaks/instant-stats.md */
export class CharacterReporter {
  private lastCharacter: OfflineCharacter | null = null;
  private lastReport = '';
  private lastReportAt = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly gameState: GameState,
    private readonly reader: CharacterReader,
  ) {}

  start(): void {
    this.report();

    setInterval(() => this.report(), MULTIVIEW_FEED.POLL_MS);

    this.gameState.socket.messages$.subscribe((message) => {
      if (message && STAT_MESSAGES.has(message.type)) this.scheduleReport();
    });
  }

  private scheduleReport(): void {
    if (this.timer !== null) return;

    const nextReportAt = this.lastReportAt + MULTIVIEW_FEED.MIN_GAP_MS;

    this.timer = setTimeout(
      () => {
        this.timer = null;
        this.lastReportAt = Date.now();
        this.report();
      },
      Math.max(0, nextReportAt - Date.now()),
    );
  }

  private report(): void {
    const character = this.getCharacter();
    const report = JSON.stringify(character);

    if (report === this.lastReport) return;

    this.lastReport = report;
    window.hunteraMultiview.character(character);
  }

  private getCharacter(): Character | null {
    const { socket } = this.gameState;
    const online = socket.status?.() === 'connected';
    const character = this.reader.read(this.gameState) ?? this.getDisconnected(online);

    if (!character) return null;

    this.lastCharacter = character;

    return { ...character, online };
  }

  // The game forgets the stats when the connection is lost.
  private getDisconnected(online: boolean): OfflineCharacter | null {
    const playerName = this.gameState.socket.playerName?.();
    const isLastCharacter = this.lastCharacter?.name === playerName;

    return !online && isLastCharacter ? this.lastCharacter : null;
  }
}
