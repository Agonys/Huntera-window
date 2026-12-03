import { describe, expect, it } from 'vitest';
import { APP } from '../../src/config/app';
import { DEFAULT_SETTINGS, GRID_LAYOUTS } from '../../src/config/ui';
import { sanitizeSettings } from '../../src/app/utils';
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
    const tile = getTileSize(1600, 900, GRID_LAYOUTS['2x2']);

    expect(tile).toEqual({ width: 799, height: 433 });
    expect(getTileBounds(0, tile, 2)).toEqual({ x: 0, y: 32, ...tile });
    expect(getTileBounds(3, tile, 2)).toEqual({ x: 801, y: 467, ...tile });
  });
});

describe('settings', () => {
  it('never allows more slots than the game does', () => {
    for (const { columns, rows } of Object.values(GRID_LAYOUTS)) {
      expect(columns * rows).toBeLessThanOrEqual(APP.SLOT_COUNT);
    }
  });

  it('keeps only valid settings', () => {
    expect(sanitizeSettings({ layout: '2x1', other: 1 }, DEFAULT_SETTINGS)).toEqual({
      layout: '2x1',
    });

    expect(sanitizeSettings({ layout: '3x3' }, DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({ layout: 'toString' }, DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings(null, DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
  });
});
