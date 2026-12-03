import type { AppSettings } from '../../shared/types';
import { getSlotCount } from './getSlotCount';

/** The accounts that are open, in the order of their places. */
export function getOpenAccounts({ layout, accounts }: AppSettings): number[] {
  return accounts.slice(0, getSlotCount(layout));
}
