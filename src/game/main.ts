import { REMOVED_STORAGE_KEYS } from '../config/storageKeys';
import {
  AdventuresScrollController,
  BattleListController,
  CollapsibleWindowsController,
  DispatchMiddleClickController,
  DropAlertsController,
  FloatingTextsController,
  FrameRateController,
  HuntLootListController,
  HuntReportColumnsController,
  HuntReportItemTilesController,
  LightingController,
  LootPresetsController,
  MultiviewFeedController,
  NavIconsController,
  PriceHighlightsController,
  TopBarController,
  TradeWindowSizeController,
  TwitchBlockerController,
  WindowPositionsController,
} from './controllers';
import { Registry } from './core';
import { connectGame, logger, storage } from './services';

function start(): void {
  for (const key of REMOVED_STORAGE_KEYS) storage.remove(key);

  connectGame();

  const registry = new Registry();

  registry.loadAll([
    new CollapsibleWindowsController(),
    new DispatchMiddleClickController(),
    new TwitchBlockerController(),
    new AdventuresScrollController(),
    new TopBarController(),
    new NavIconsController(),
    new HuntLootListController(),
    new LootPresetsController(),
    new BattleListController(),
    new HuntReportColumnsController(),
    new HuntReportItemTilesController(),
    new PriceHighlightsController(),
    new DropAlertsController(),
    new TradeWindowSizeController(),
    new MultiviewFeedController(),
    new FloatingTextsController(),
    new LightingController(),
    new FrameRateController(),
    new WindowPositionsController(),
  ]);

  logger.info(`started: ${registry.loadedNames.join(', ')}`);
}

if (window.__hunteraTweaksLoaded) {
  logger.warn('already running; skipping second copy');
} else {
  window.__hunteraTweaksLoaded = true;
  start();
}
