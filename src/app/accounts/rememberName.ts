import { settings } from '../services';

/** So the account menu can name accounts that aren't open. */
export function rememberName(account: number, name: string): void {
  const { accountNames } = settings.values;

  if (!name || accountNames[account] === name) return;

  settings.save({
    ...settings.values,
    accountNames: accountNames.map((oldName, index) => (index === account ? name : oldName)),
  });
}
