import { logger } from '../services/logger';
import type { BaseController } from './BaseController';

interface LoadedController {
  controller: BaseController;
  loadedAt: number;
}

export class Registry {
  private readonly loadedControllers = new Map<string, LoadedController>();

  get loadedNames(): string[] {
    return [...this.loadedControllers.keys()];
  }

  loadAll(controllers: BaseController[]): void {
    for (const controller of controllers) this.load(controller);
  }

  load(controller: BaseController): void {
    const { name } = controller;
    const alreadyLoaded = this.loadedControllers.get(name);

    if (alreadyLoaded) {
      logger.error('controller is already loaded', { name, loadedAt: alreadyLoaded.loadedAt });
      return;
    }

    // See docs/decisions/tweaks/broken-controllers.md
    try {
      controller.init();
      this.loadedControllers.set(name, { controller, loadedAt: Date.now() });
    } catch (error) {
      logger.error('controller failed to start', { name, error });
    }
  }
}
