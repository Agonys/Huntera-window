import type { GameState } from '../../types';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

type InstanceHook = (gameState: GameState) => void;

interface GameStatePrototype {
  configureQuickSellItem: unknown;
  dispatch: (this: GameState, message: unknown) => unknown;
  __tmHooks?: InstanceHook[];
}

function getGameStatePrototype(exported: unknown): GameStatePrototype | null {
  if (typeof exported !== 'function') return null;

  const { prototype } = exported;

  if (typeof prototype?.configureQuickSellItem !== 'function') return null;
  if (typeof prototype.dispatch !== 'function') return null;

  return prototype;
}

function patchDispatch(prototype: GameStatePrototype): InstanceHook[] {
  if (prototype.__tmHooks) return prototype.__tmHooks;

  const hooks: InstanceHook[] = [];
  const originalDispatch = prototype.dispatch;

  prototype.__tmHooks = hooks;

  prototype.dispatch = function dispatch(message) {
    for (const hook of hooks) hook(this);

    return originalDispatch.call(this, message);
  };

  return hooks;
}

/** Calls `onInstance` with the live GameState on every server message. */
export async function hookGameState(onInstance: InstanceHook): Promise<boolean> {
  for (const url of getLoadedChunkUrls()) {
    const chunk = await importChunk(url);

    for (const exported of Object.values(chunk ?? {})) {
      const prototype = getGameStatePrototype(exported);

      if (!prototype) continue;

      patchDispatch(prototype).push(onInstance);

      return true;
    }
  }

  return false;
}
