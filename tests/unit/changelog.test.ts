import { describe, expect, it } from 'vitest';
import { version } from '../../package.json';
import { createReleaseNotes } from '../../scripts/releaseNotes.mts';
import { getUnseenReleases } from '../../src/app/utils';
import { CHANGELOG } from '../../src/config/changelog.mts';
import type { Release } from '../../src/shared/types';
import { compareVersions } from '../../src/shared/utils';

const release = (releaseVersion: string): Release => ({
  version: releaseVersion,
  changes: [{ kind: 'new', title: `In ${releaseVersion}`, text: 'Something.' }],
});

const CHANGES = [release('1.8.0'), release('1.7.0'), release('1.6.0')];
const versionsOf = (releases: Release[]) => releases.map((each) => each.version);

describe('compareVersions', () => {
  it.each([
    ['1.6.0', '1.5.0', 1],
    ['1.5.0', '1.6.0', -1],
    ['1.10.0', '1.9.0', 1],
    ['2.0.0', '1.99.99', 1],
    ['1.6.0', '1.6.0', 0],
    ['1.6', '1.6.0', 0],
  ])('%s vs %s', (first, second, sign) => {
    expect(Math.sign(compareVersions(first, second))).toBe(sign);
  });
});

describe('CHANGELOG', () => {
  it('has the current version first, so no release ships without its notes', () => {
    expect(CHANGELOG[0].version).toBe(version);
  });

  it('is newest first, every version once', () => {
    const versions = versionsOf(CHANGELOG);

    expect([...versions].sort(compareVersions).reverse()).toEqual(versions);
    expect(new Set(versions).size).toBe(versions.length);
  });

  it('has a title and a text for every change, and no empty steps', () => {
    for (const { changes } of CHANGELOG) {
      expect(changes.length).toBeGreaterThan(0);

      for (const { title, text, steps = [] } of changes) {
        expect(title.trim()).not.toBe('');
        expect(text.trim()).not.toBe('');
        expect(steps.every((step) => step.trim())).toBe(true);
      }
    }
  });
});

describe('getUnseenReleases', () => {
  const start = { lastVersion: '1.6.0', currentVersion: '1.8.0', isFirstStart: false };

  it('lists every release since the last version, newest first', () => {
    expect(versionsOf(getUnseenReleases(CHANGES, start))).toEqual(['1.8.0', '1.7.0']);
  });

  it('shows nothing on a new install', () => {
    expect(getUnseenReleases(CHANGES, { ...start, isFirstStart: true })).toEqual([]);
  });

  it('shows nothing when the version is the same or older', () => {
    expect(getUnseenReleases(CHANGES, { ...start, lastVersion: '1.8.0' })).toEqual([]);
    expect(getUnseenReleases(CHANGES, { ...start, lastVersion: '1.9.0' })).toEqual([]);
  });

  it('shows only the newest release after a version that saved nothing', () => {
    expect(versionsOf(getUnseenReleases(CHANGES, { ...start, lastVersion: null }))).toEqual([
      '1.8.0',
    ]);
  });

  it('leaves out releases newer than the running version', () => {
    const unseen = getUnseenReleases(CHANGES, { ...start, currentVersion: '1.7.0' });

    expect(versionsOf(unseen)).toEqual(['1.7.0']);
  });
});

describe('createReleaseNotes', () => {
  it('has every release since the previous one, newest first', () => {
    const notes = createReleaseNotes('1.8.0', '1.6.0', CHANGES);

    expect(notes).toContain('## 1.8.0');
    expect(notes.indexOf('## 1.8.0')).toBeLessThan(notes.indexOf('## 1.7.0'));
    expect(notes).not.toContain('## 1.6.0');
  });

  it('numbers the steps under their change', () => {
    const withSteps: Release = {
      version: '2.0.0',
      changes: [{ kind: 'fixed', title: 'A', text: 'B.', steps: ['One.', 'Two.'] }],
    };

    expect(createReleaseNotes('2.0.0', null, [withSteps])).toBe(
      '## 2.0.0\n\n### Fixed\n\n- **A**: B.\n\n   1. One.\n   2. Two.\n',
    );
  });

  it('refuses a version without notes', () => {
    expect(() => createReleaseNotes('1.9.0', '1.8.0', CHANGES)).toThrow();
  });
});
