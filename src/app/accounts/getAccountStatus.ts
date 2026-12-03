import { session } from 'electron';
import { GAME_URL } from '../../config/app';
import { appState } from '../state';
import { getPartition } from './getPartition';

/** The game's login cookie. Only whether it exists, never its value. */
const LOGIN_COOKIE = 'tw_session';

export type AccountStatus = 'in game' | 'logged in' | 'not logged in';

/** @see docs/decisions/app/accounts-and-places.md */
export async function getAccountStatus(account: number): Promise<AccountStatus> {
  const isInGame = appState.slots.some((slot) => slot.account === account && slot.name);

  if (isInGame) return 'in game';

  const { cookies } = session.fromPartition(getPartition(account));
  const loginCookies = await cookies.get({ url: GAME_URL, name: LOGIN_COOKIE });

  return loginCookies.length ? 'logged in' : 'not logged in';
}
