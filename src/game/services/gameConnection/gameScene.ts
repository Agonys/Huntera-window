import type { GameScene } from '../../types';

type SceneMethod = (this: GameScene, ...args: unknown[]) => unknown;
type ScenePrototype = Record<string, unknown>;
type InstanceListener = (scene: GameScene) => void;

interface Skip {
  methodNames: readonly string[];
  shouldSkip: () => boolean;
}

let scenePrototype: ScenePrototype | null = null;
let instance: GameScene | null = null;

const instanceListeners: InstanceListener[] = [];
const skips: Skip[] = [];

function setInstance(scene: GameScene): void {
  if (instance === scene) return;

  instance = scene;

  for (const listener of instanceListeners) listener(scene);
}

function getMethodNames(prototype: ScenePrototype): string[] {
  return Object.getOwnPropertyNames(prototype).filter((name) => {
    const { value } = Object.getOwnPropertyDescriptor(prototype, name) ?? {};

    return name !== 'constructor' && typeof value === 'function';
  });
}

/** Every method hands over its instance, until the first call puts them all back. */
function catchInstance(prototype: ScenePrototype): void {
  const methods = new Map(
    getMethodNames(prototype).map((name) => [name, prototype[name] as SceneMethod]),
  );

  const wrappers = new Map<string, SceneMethod>();

  // A method skipped meanwhile keeps its new wrapper.
  const restore = (): void => {
    for (const [name, method] of methods) {
      if (prototype[name] === wrappers.get(name)) prototype[name] = method;
    }
  };

  for (const [name, method] of methods) {
    const wrapper = function caught(this: GameScene, ...args: unknown[]) {
      restore();
      setInstance(this);

      return method.apply(this, args);
    };

    wrappers.set(name, wrapper);
    prototype[name] = wrapper;
  }
}

function applySkip(prototype: ScenePrototype, { methodNames, shouldSkip }: Skip): void {
  for (const name of methodNames) {
    const method = prototype[name];

    if (typeof method !== 'function') continue;

    prototype[name] = function skippable(this: GameScene, ...args: unknown[]) {
      setInstance(this);

      if (shouldSkip()) return undefined;

      return (method as SceneMethod).apply(this, args);
    };
  }
}

/** @see docs/decisions/tweaks/game-scene.md */
export const gameScene = {
  get instance(): GameScene | null {
    return instance;
  },

  attach(prototype: ScenePrototype): void {
    if (scenePrototype) return;

    scenePrototype = prototype;

    for (const skip of skips) applySkip(prototype, skip);

    catchInstance(prototype);
  },

  /** Now if it's known, and again whenever the game makes a new one. */
  onInstance(listener: InstanceListener): void {
    instanceListeners.push(listener);

    if (instance) listener(instance);
  },

  /** These methods of the scene do nothing while `shouldSkip` says so. */
  skipMethods(methodNames: readonly string[], shouldSkip: () => boolean): void {
    const skip = { methodNames, shouldSkip };

    skips.push(skip);

    if (scenePrototype) applySkip(scenePrototype, skip);
  },
};
