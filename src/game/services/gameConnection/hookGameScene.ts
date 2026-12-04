import { GAME_SCENE } from '../../../config/game';
import { logger } from '../logger';
import { getLoadedChunkUrls, importChunk } from './gameChunks';
import { gameScene } from './gameScene';

type ScenePrototype = Record<string, unknown>;

const SCENE_METHODS = ['showSayById', 'queueMergedFloat', 'showFloatingText'];

function getScenePrototype(exported: unknown): ScenePrototype | null {
  if (typeof exported !== 'function') return null;

  const prototype: unknown = exported.prototype;

  if (!prototype || typeof prototype !== 'object') return null;

  const isScene = SCENE_METHODS.every(
    (name) => typeof (prototype as ScenePrototype)[name] === 'function',
  );

  return isScene ? (prototype as ScenePrototype) : null;
}

async function findScenePrototype(): Promise<ScenePrototype | null> {
  for (const url of getLoadedChunkUrls()) {
    const chunk = await importChunk(url);

    for (const exported of Object.values(chunk ?? {})) {
      const prototype = getScenePrototype(exported);

      if (prototype) return prototype;
    }
  }

  return null;
}

async function tryHook(attempt: number): Promise<void> {
  const prototype = await findScenePrototype();

  if (prototype) {
    gameScene.attach(prototype);
    return;
  }

  if (attempt === GAME_SCENE.WARN_AFTER_ATTEMPTS) {
    logger.warn(
      'game scene not found yet; floating texts and frame rate stay as the game has them',
    );
  }

  const isSlow = attempt >= GAME_SCENE.WARN_AFTER_ATTEMPTS;

  setTimeout(
    () => void tryHook(attempt + 1),
    isSlow ? GAME_SCENE.SLOW_RETRY_MS : GAME_SCENE.RETRY_MS,
  );
}

/** @see docs/decisions/tweaks/finding-game-code-by-shape.md */
export function hookGameScene(): void {
  void tryHook(0);
}
