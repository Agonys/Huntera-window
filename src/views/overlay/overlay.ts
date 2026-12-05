import type { OverlayState } from '../../shared/types';
import { AlertTicker } from './AlertTicker';
import { ExitModal } from './ExitModal';
import { HelpModal } from './HelpModal';
import { SettingsModal } from './SettingsModal';
import { WhatsNewModal } from './WhatsNewModal';
import { renderTabs } from './renderTabs';
import { getElement } from '../utils';
import { renderTiles } from './renderTiles';
import { renderUpdateButton } from './renderUpdateButton';

function getModeClass(focusedView: OverlayState['focusedView']): string {
  return typeof focusedView === 'number' ? 'focus' : focusedView;
}

function render(state: OverlayState): void {
  document.body.className = getModeClass(state.focusedView);
  document.body.classList.toggle('loading', state.isOverviewLoading);
  document.body.classList.toggle('opening', state.openingSlot !== null);

  renderTiles(state);
  renderTabs(state);
  renderUpdateButton(state);
  settingsModal.render(state);
  helpModal.render(state);
  exitModal.render(state);
  whatsNewModal.render(state);
}

const alertTicker = new AlertTicker();
const settingsModal = new SettingsModal();
const helpModal = new HelpModal();
const exitModal = new ExitModal();
const whatsNewModal = new WhatsNewModal();

getElement('settings-button').addEventListener('click', () =>
  window.multiview.openModal('settings'),
);

getElement('help-button').addEventListener('click', () => window.multiview.openModal('help'));

getElement('exit-button').addEventListener('click', () => window.multiview.openModal('exit'));

window.multiview.onAlert((alert) => alertTicker.add(alert));
window.multiview.onState(render);
