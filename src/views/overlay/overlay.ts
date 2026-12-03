import type { OverlayState } from '../../shared/types';
import { AlertTicker } from './AlertTicker';
import { renderTabs } from './renderTabs';
import { renderTiles } from './renderTiles';
import { renderUpdateButton } from './renderUpdateButton';

function getModeClass(focusedView: OverlayState['focusedView']): string {
  return typeof focusedView === 'number' ? 'focus' : focusedView;
}

function render(state: OverlayState): void {
  document.body.className = getModeClass(state.focusedView);

  renderTiles(state);
  renderTabs(state);
  renderUpdateButton(state);
}

const alertTicker = new AlertTicker();

window.multiview.onAlert((alert) => alertTicker.add(alert));
window.multiview.onState(render);
