import { logger } from '../logger';
import { api, game } from './game';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

type PriceGetter = (itemId: number) => number | undefined;
type AnyFunction = (...args: never[]) => unknown;

function isFunction(exported: unknown): exported is AnyFunction {
  return typeof exported === 'function';
}

function findPriceMapName(functions: AnyFunction[]): string | null {
  const setterSource = functions
    .map(String)
    .find((source) => source.includes('.auction)') && source.includes('.clear()'));

  return setterSource?.match(/if\(\w+\.auction\)\{([\w$]+)\.clear\(\)/)?.[1] ?? null;
}

function findMapGetter(functions: AnyFunction[], mapName: string): PriceGetter | null {
  const escapedName = mapName.replace(/\$/g, '\\$');
  const getterSource = new RegExp(
    `^function\\s*[\\w$]*\\((\\w+)\\)\\{return ${escapedName}\\.get\\(\\1\\)\\}$`,
  );
  const getter = functions.find((candidate) => getterSource.test(String(candidate)));

  return (getter as PriceGetter | undefined) ?? null;
}

/** @see docs/decisions/tweaks/finding-game-code-by-shape.md */
export async function findAuctionPrice(): Promise<void> {
  for (const url of getLoadedChunkUrls()) {
    const chunk = await importChunk(url);
    const functions = Object.values(chunk ?? {}).filter(isFunction);
    const mapName = findPriceMapName(functions);
    const getter = mapName ? findMapGetter(functions, mapName) : null;

    if (!getter) continue;

    game.auctionPrice = (itemId) => getter(itemId);
    api.auctionPrice = game.auctionPrice;

    return;
  }

  logger.warn('auction price lookup not found; "Auction value" items fall back to NPC price');
}
