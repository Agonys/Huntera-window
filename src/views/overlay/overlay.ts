import type { OverlayState } from '../../shared/types';
import { AlertTicker } from './AlertTicker';
import { SettingsModal } from './SettingsModal';
import { renderTabs } from './renderTabs';
import { getElement } from '../utils';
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
  settingsModal.render(state);
}

const alertTicker = new AlertTicker();
const settingsModal = new SettingsModal();

getElement('settings-button').addEventListener('click', () => window.multiview.openSettings());

window.multiview.onAlert((alert) => alertTicker.add(alert));
window.multiview.onState(render);
