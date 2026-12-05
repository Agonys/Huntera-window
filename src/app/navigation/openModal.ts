import type { ModalName } from '../../shared/types';
import { layoutViews } from '../layout/layoutViews';
import { appState } from '../state';

const MODALS: ModalName[] = ['settings', 'help', 'exit', 'whats-new'];

export function openModal(name: unknown): void {
  const modal = MODALS.find((knownModal) => knownModal === name);

  if (!modal) return;

  appState.modal = modal;
  layoutViews();
  appState.overlay?.webContents.focus();
}
