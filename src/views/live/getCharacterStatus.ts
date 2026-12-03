import type { Character } from '../../shared/types';

interface CharacterStatus {
  state: 'offline' | 'dead' | 'busy' | 'idle';
  label: string;
}

export function getCharacterStatus({ online, dead, activity }: Character): CharacterStatus {
  if (!online) return { state: 'offline', label: 'Disconnected' };
  if (dead) return { state: 'dead', label: 'Dead' };
  if (activity) return { state: 'busy', label: activity };

  return { state: 'idle', label: 'Idle' };
}
