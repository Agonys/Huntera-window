import { BaseController } from '../../core';
import { frameMonitor, gameScene, viewSettings } from '../../services';

/** Damage, healing and experience numbers; spell words and speech. */
const FLOATING_TEXT_METHODS = ['queueMergedFloat', 'showFloatingText', 'showSayById'];

/** Floating texts over the map: off in the settings, and never as a backlog. */
export class FloatingTextsController extends BaseController {
  readonly name = 'floatingTexts';

  private isEnabled = true;

  init(): void {
    viewSettings.onChange(({ floatingTexts }) => {
      this.isEnabled = floatingTexts;
    });

    frameMonitor.start();

    // See docs/decisions/tweaks/floating-texts.md
    gameScene.skipMethods(
      FLOATING_TEXT_METHODS,
      () => !this.isEnabled || frameMonitor.isCatchingUp(),
    );
  }
}
