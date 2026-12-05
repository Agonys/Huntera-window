import type { Rectangle } from 'electron';
import { LAYOUT } from '../../config/ui';
import { appState } from '../state';

/** The area below the tab bar, where the view in front goes. */
export function getFocusedBounds(): Rectangle {
  const { width, height } = appState.window?.getContentBounds() ?? { width: 0, height: 0 };

  return {
    x: 0,
    y: LAYOUT.TAB_BAR_HEIGHT_PX,
    width,
    height: height - LAYOUT.TAB_BAR_HEIGHT_PX,
  };
}
