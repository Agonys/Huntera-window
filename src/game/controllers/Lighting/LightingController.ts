import { BaseController } from '../../core';
import { gameScene, logger, viewSettings } from '../../services';
import type { GameScene, VisualFeatures } from '../../types';

/**
 * The map's darkness and lights: off in the settings, by the game's own switch.
 * @see docs/decisions/tweaks/lighting.md
 */
export class LightingController extends BaseController {
  readonly name = 'lighting';

  /** What the game had, to put back; and our copy with lighting off. */
  private readonly gameFeatures = new WeakMap<GameScene, VisualFeatures>();
  private readonly unlitFeatures = new WeakMap<GameScene, VisualFeatures>();
  private hasWarned = false;

  init(): void {
    viewSettings.onChange(() => this.apply());
    gameScene.onInstance(() => this.apply());
  }

  private apply(): void {
    const scene = gameScene.instance;

    if (!scene) return;

    const features = scene.devVisualFeatures;

    if (typeof features?.lighting !== 'boolean') {
      this.warnOnce();
      return;
    }

    if (!this.gameFeatures.has(scene)) this.gameFeatures.set(scene, features);

    const wanted = viewSettings.current.lighting
      ? this.gameFeatures.get(scene)
      : this.getUnlitFeatures(scene);

    if (wanted && scene.devVisualFeatures !== wanted) scene.devVisualFeatures = wanted;
  }

  private getUnlitFeatures(scene: GameScene): VisualFeatures | undefined {
    const gameFeatures = this.gameFeatures.get(scene);

    if (!gameFeatures) return undefined;

    const unlit =
      this.unlitFeatures.get(scene) ?? Object.freeze({ ...gameFeatures, lighting: false });

    this.unlitFeatures.set(scene, unlit);

    return unlit;
  }

  private warnOnce(): void {
    if (this.hasWarned) return;

    this.hasWarned = true;
    logger.warn('the game scene has no lighting switch; lighting stays as the game has it');
  }
}
