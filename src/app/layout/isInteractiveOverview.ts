import { settings } from '../services';
import { appState } from '../state';

/**
 * The overview's tiles are played in place: Interactive mode is on, and Alt isn't held to arrange them.
 *
 * @see docs/decisions/app/interactive-overview.md
 */
export function isInteractiveOverview(): boolean {
  const { interactiveOverview, holdAltToArrange } = settings.values;

  return interactiveOverview && !(holdAltToArrange && appState.isAltHeld);
}
