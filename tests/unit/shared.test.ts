import { describe, expect, it } from 'vitest';
import { getTileSize } from '../../src/app/layout/getTileSize';
import { formatGold, getTileBounds, parseAmount } from '../../src/shared/utils';
import { formatClock, formatDuration, formatWeight } from '../../src/views/live/utils';

describe('parseAmount', () => {
  it.each([
    ['1000', 1000],
    ['1_000', 1000],
    ['1 000', 1000],
    ['1,000', 1000],
    ['1k', 1000],
    ['1.5K', 1500],
    ['2kk', 2_000_000],
    ['3m', 3_000_000],
    ['', null],
    ['  ', null],
    ['junk', NaN],
    ['-5', NaN],
    ['1kkk', NaN],
  ])('%j → %s', (text, amount) => {
    expect(parseAmount(text)).toEqual(amount);
  });
});

describe('formatting', () => {
  it('formats gold, weights and times', () => {
    expect(formatGold(1234.6)).toBe('1,235 gp');
    expect(formatWeight(123_456)).toBe('1,235');
    expect(formatClock(125)).toBe('2:05');
    expect(formatDuration(125)).toBe('2h 05m');
    expect(formatDuration(45)).toBe('45m');
  });
});

describe('tiles', () => {
  it('splits the window below the tab bar into four', () => {
    const tile = getTileSize(1600, 900);

    expect(tile).toEqual({ width: 799, height: 433 });
    expect(getTileBounds(0, tile)).toEqual({ x: 0, y: 32, ...tile });
    expect(getTileBounds(3, tile)).toEqual({ x: 801, y: 467, ...tile });
  });
});
