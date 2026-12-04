import { FRAMES } from '../../../config/game';
import { BaseController } from '../../core';
import { addStyles, gameScene, viewSettings } from '../../services';
import type { GameLoop } from '../../types';
import { setText } from '../../utils';
import { getFrameRateStyles } from './FrameRate.styles';

const COUNTER_CLASS = 'tm-frame-rate';
const UNKNOWN_TEXT = '– FPS';

/** The game's frame rate: a limit, and a counter in the corner. */
export class FrameRateController extends BaseController {
  readonly name = 'frameRate';

  private readonly counter = document.createElement('div');
  private readonly countedLoops = new WeakSet<GameLoop>();
  private readonly gameLimits = new WeakMap<GameLoop, number>();
  private frames = 0;
  private countingSince = performance.now();

  init(): void {
    this.counter.className = COUNTER_CLASS;
    addStyles(getFrameRateStyles({ counterClass: COUNTER_CLASS }));

    viewSettings.onChange(() => this.apply());
    gameScene.onInstance(() => this.apply());

    setInterval(() => this.renderCounter(), FRAMES.COUNTER_UPDATE_MS);
  }

  private apply(): void {
    this.applyLimit();
    this.renderCounter();
  }

  /** @see docs/decisions/tweaks/frame-rate.md */
  private applyLimit(): void {
    const loop = gameScene.instance?.game.loop;

    if (!loop) return;
    if (!this.gameLimits.has(loop)) this.gameLimits.set(loop, loop.fpsLimit);

    const limit = viewSettings.current.frameRateLimit || (this.gameLimits.get(loop) ?? 0);

    // Setting it restarts the loop.
    if (loop.fpsLimit !== limit) loop.setFPSLimit(limit);
  }

  private renderCounter(): void {
    if (!viewSettings.current.showFrameRate) {
      this.counter.remove();
      return;
    }

    const loop = gameScene.instance?.game.loop;
    const isCounting = this.counter.isConnected && !!loop && this.countedLoops.has(loop);

    if (!this.counter.isConnected) document.body.append(this.counter);
    if (loop) this.countFrames(loop);

    setText(this.counter, isCounting ? `${this.takeFrameRate()} FPS` : UNKNOWN_TEXT);

    if (!isCounting) this.restartCount();
  }

  /** Frames the game drew since the last reading, per second. */
  private takeFrameRate(): number {
    const seconds = (performance.now() - this.countingSince) / 1000;
    const frameRate = Math.round(this.frames / seconds);

    this.restartCount();

    return frameRate;
  }

  private restartCount(): void {
    this.frames = 0;
    this.countingSince = performance.now();
  }

  /** Phaser's own count includes the frames its limit skips. */
  private countFrames(loop: GameLoop): void {
    if (this.countedLoops.has(loop)) return;

    const step = loop.callback;

    this.countedLoops.add(loop);

    loop.callback = (time, delta) => {
      this.frames++;
      step.call(loop, time, delta);
    };
  }
}
