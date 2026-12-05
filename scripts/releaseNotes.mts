// The GitHub release text, from the same changelog the app shows.
import { CHANGELOG } from '../src/config/changelog.mts';
import type { Change, ChangeKind, Release } from '../src/shared/types/changelog.ts';
import { compareVersions } from '../src/shared/utils/compareVersions.mts';

const KIND_TITLES: Record<ChangeKind, string> = {
  new: 'New',
  improved: 'Better',
  fixed: 'Fixed',
};

function describeChange({ title, text, steps = [] }: Change): string {
  const lines = [`**${title}**: ${text}`];

  if (steps.length) {
    lines.push('', ...steps.map((step, index) => `   ${index + 1}. ${step}`));
  }

  return `- ${lines.join('\n')}`;
}

function describeRelease({ version, changes }: Release): string {
  const kinds = Object.keys(KIND_TITLES) as ChangeKind[];
  const sections = kinds
    .map((kind) => changes.filter((change) => change.kind === kind))
    .filter((changesOfKind) => changesOfKind.length)
    .map((changesOfKind) => {
      const { kind } = changesOfKind[0];

      return [`### ${KIND_TITLES[kind]}`, '', ...changesOfKind.map(describeChange)].join('\n');
    });

  return [`## ${version}`, '', sections.join('\n\n')].join('\n');
}

/** Every release after `previousVersion` up to `version`, newest first. */
export function createReleaseNotes(
  version: string,
  previousVersion: string | null,
  changelog: Release[] = CHANGELOG,
): string {
  const releases = changelog.filter(
    (release) =>
      compareVersions(release.version, version) <= 0 &&
      (previousVersion === null || compareVersions(release.version, previousVersion) > 0),
  );

  if (!releases.length) throw new Error(`the changelog has nothing for ${version}`);

  return `${releases.map(describeRelease).join('\n\n')}\n`;
}
