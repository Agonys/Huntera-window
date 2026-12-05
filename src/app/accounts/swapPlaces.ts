import { focusSlot } from '../navigation/focusSlot';
import { appState } from '../state';
import { applySettings } from '../settings/applySettings';
import { settings } from '../services';

function swap(accounts: number[], first: number, second: number): number[] {
  const swapped = [...accounts];

  swapped[first] = accounts[second];
  swapped[second] = accounts[first];

  return swapped;
}

/** @see docs/decisions/app/accounts-and-places.md */
export async function swapPlaces(first: unknown, second: unknown): Promise<void> {
  const { accounts } = settings.values;
  const places = [...accounts.keys()];

  if (first === second) return;
  if (!places.includes(first as number) || !places.includes(second as number)) return;

  await applySettings({
    ...settings.values,
    accounts: swap(accounts, first as number, second as number),
  });

  // See docs/decisions/app/accounts-and-places.md
  await focusSlot(appState.focusedView);
}
