import { BaseWindow, Menu } from 'electron';
import { APP } from '../config/app';
import { APP_COLORS } from '../config/ui';
import { layoutViews } from './layout/layoutViews';
import { sendOverlayState } from './sendOverlayState';
import { liveUpdates } from './services';
import { appState } from './state';
import { createGameView } from './views/createGameView';
import { createPageView } from './views/createPageView';

export function createWindow(): void {
  Menu.setApplicationMenu(null);

  const window = new BaseWindow({
    width: APP.WINDOW_WIDTH_PX,
    height: APP.WINDOW_HEIGHT_PX,
    backgroundColor: APP_COLORS.BACKGROUND,
    title: APP.WINDOW_TITLE,
  });

  appState.window = window;

  for (let slotIndex = 0; slotIndex < APP.SLOT_COUNT; slotIndex++) {
    const slot = createGameView(slotIndex);

    appState.slots.push(slot);
    window.contentView.addChildView(slot.view);
  }

  appState.live = createPageView({
    page: 'live',
    background: APP_COLORS.BACKGROUND,
    onLoad: () => liveUpdates.sendEverything(),
  });

  window.contentView.addChildView(appState.live);

  // Added last, so it is on top.
  appState.overlay = createPageView({
    page: 'overlay',
    background: APP_COLORS.TRANSPARENT,
    onLoad: sendOverlayState,
  });

  window.contentView.addChildView(appState.overlay);

  window.on('resize', layoutViews);

  window.on('closed', () => {
    appState.window = null;
  });
}
