import { Menu, type MenuItemConstructorOptions } from 'electron';
import { settings } from '../services';
import { appState } from '../state';
import { getAccountStatus } from './getAccountStatus';
import { swapPlaces } from './swapPlaces';

async function createItem(account: number, place: number): Promise<MenuItemConstructorOptions> {
  const { accounts, accountNames } = settings.values;
  const status = await getAccountStatus(account);
  const name = status === 'not logged in' ? '' : accountNames[account];
  const title = name ? `Account ${account + 1}: ${name}` : `Account ${account + 1}`;
  const accountPlace = accounts.indexOf(account);

  return {
    type: 'radio',
    label: `${title} (${status})`,
    checked: accountPlace === place,
    click: () => void swapPlaces(place, accountPlace),
  };
}

export async function showAccountMenu(place: unknown): Promise<void> {
  const { window, slots } = appState;

  if (!window || typeof place !== 'number' || !slots[place]) return;

  const accounts = [...settings.values.accounts].sort();
  const items = await Promise.all(accounts.map((account) => createItem(account, place)));

  Menu.buildFromTemplate(items).popup({ window });
}
