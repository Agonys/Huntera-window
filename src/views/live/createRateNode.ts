import { LIVE_CARDS } from '../../config/ui';
import { createNode } from '../../shared/dom';
import type { Character } from '../../shared/types';
import { formatDuration } from './utils';

function getLevelText(levelMinutes: number | null): string {
  if (levelMinutes === null || levelMinutes >= LIVE_CARDS.MAX_LEVEL_TIME_MINUTES) return '';

  return ` · level in ${formatDuration(levelMinutes)}`;
}

/** "~123,400 XP/h · level in 2h 05m"; "~" = counted by us, not by the Hunt Analyzer. */
export function createRateNode({ expHour, expEstimated, levelMin }: Character): HTMLElement | '' {
  if (expHour === null) return '';

  const estimateMark = expEstimated ? '~' : '';
  const rateText = `${estimateMark}${expHour.toLocaleString('en-US')} XP/h`;

  return createNode('span', {
    className: 'small rate',
    text: `${rateText}${getLevelText(levelMin)}`,
    title: expEstimated
      ? 'Estimated from the experience gained in this hunt'
      : 'From the Hunt Analyzer',
  });
}
