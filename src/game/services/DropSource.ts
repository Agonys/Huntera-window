import { DROP_SOURCE } from '../../config/game';
import type { Creature, GameMessage, Monster } from '../types';
import { game } from './gameConnection';

interface Death {
  name: string;
  at: number;
}

const { DEATH_WINDOW_MS, SETTLE_MS, HIT_WINDOW_MS, EXTRA_KEEP_MS } = DROP_SOURCE;
const KEEP_DEATHS_MS = DEATH_WINDOW_MS + SETTLE_MS + EXTRA_KEEP_MS;

/** @see docs/decisions/tweaks/drop-source.md */
export class DropSource {
  private readonly monsterNames = new Map<number, string>();
  private readonly lastHits = new Map<number, number>();
  private deaths: Death[] = [];

  private catalog: Monster[] | null = null;
  private lootTables = new Map<string, Set<number>>();

  start(): void {
    game.onReady((gameState) => {
      this.addCreatures(gameState.snapshotRoster?.());
      gameState.socket.messages$.subscribe((message) => this.handleMessage(message));
    });
  }

  /** Call it SETTLE_MS after the drop. */
  findMonster(itemId: number, droppedAt: number): string | null {
    const tables = this.getLootTables();
    const nearbyDeaths = this.getDeathsAround(droppedAt);

    const knownDropper = nearbyDeaths.find(({ name }) =>
      tables.get(name.toLowerCase())?.has(itemId),
    );

    if (knownDropper) return knownDropper.name;

    const isListedAnywhere = [...tables.values()].some((itemIds) => itemIds.has(itemId));
    const possibleNames = nearbyDeaths
      .filter(({ name }) => !isListedAnywhere || !tables.has(name.toLowerCase()))
      .map(({ name }) => name);
    const distinctNames = [...new Set(possibleNames)];

    return distinctNames.length === 1 ? distinctNames[0] : null;
  }

  private handleMessage(message: GameMessage | undefined): void {
    switch (message?.type) {
      case 'creature-appear':
        this.addCreature(message.creature);
        break;

      case 'creature-resync':
      case 'instance-enter':
        this.monsterNames.clear();
        this.lastHits.clear();
        this.addCreatures(message.creatures);
        break;

      case 'creature-hit':
        if (this.monsterNames.has(message.targetId))
          this.lastHits.set(message.targetId, Date.now());
        break;

      case 'creature-health':
        if (message.healthPercent <= 0) this.addDeath(message.id);
        break;

      case 'creature-disappear':
        this.handleDisappear(message.id);
        break;
    }
  }

  private handleDisappear(creatureId: number): void {
    const lastHitAt = this.lastHits.get(creatureId) ?? 0;

    if (Date.now() - lastHitAt < HIT_WINDOW_MS) this.addDeath(creatureId);

    this.monsterNames.delete(creatureId);
    this.lastHits.delete(creatureId);
  }

  private addCreatures(creatures: Creature[] | undefined): void {
    for (const creature of creatures ?? []) this.addCreature(creature);
  }

  private addCreature(creature: Creature | undefined): void {
    if (creature?.kind === 'monster') this.monsterNames.set(creature.id, creature.name);
  }

  private addDeath(creatureId: number): void {
    const name = this.monsterNames.get(creatureId);

    if (!name) return;

    const now = Date.now();

    this.deaths = this.deaths.filter(({ at }) => now - at < KEEP_DEATHS_MS);
    this.deaths.push({ name, at: now });
    this.monsterNames.delete(creatureId);
  }

  private getDeathsAround(droppedAt: number): Death[] {
    const earliest = droppedAt - DEATH_WINDOW_MS;
    const latest = droppedAt + SETTLE_MS;
    const getDistance = ({ at }: Death): number => Math.abs(at - droppedAt);

    return this.deaths
      .filter(({ at }) => at >= earliest && at <= latest)
      .sort((first, second) => getDistance(first) - getDistance(second));
  }

  private getLootTables(): Map<string, Set<number>> {
    const monsters = game.state?.cyclopediaCatalog?.()?.monsters;

    if (!monsters || monsters === this.catalog) return this.lootTables;

    this.catalog = monsters;

    this.lootTables = new Map(
      monsters.map(({ name, loot }) => [
        name.toLowerCase(),
        new Set(loot.map(({ itemId }) => itemId)),
      ]),
    );

    return this.lootTables;
  }
}
