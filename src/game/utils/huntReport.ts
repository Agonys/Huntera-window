export type ReportSectionKind = 'damage' | 'kills' | 'loot' | 'supplies';

export const HUNT_REPORT_SELECTOR = 'section.hunt-report-window';

const ITEM_SELECTOR = '.hunt-report-item';

// English and Portuguese.
const TITLES = {
  damage: /damage|dano/i,
  loot: /loot|saque/i,
  supplies: /suppl|suprimento/i,
};

export function getReportSections(container: Element): Element[] {
  return [...container.querySelectorAll('.hunt-report-section')];
}

/** @see docs/decisions/tweaks/report-sections.md */
export function getReportSectionKind(
  section: Element,
  allSections: Element[],
): ReportSectionKind | null {
  if (!section.matches('.hunt-report-section')) return null;

  const title = section.querySelector('summary span')?.textContent ?? '';

  if (section.querySelector('.hunt-report-bar') || TITLES.damage.test(title)) return 'damage';
  if (section.querySelector('.hunt-report-kill')) return 'kills';
  if (TITLES.loot.test(title)) return 'loot';
  if (TITLES.supplies.test(title)) return 'supplies';
  if (!section.querySelector(ITEM_SELECTOR)) return null;

  const firstItemSection = allSections.find((candidate) => candidate.querySelector(ITEM_SELECTOR));

  return section === firstItemSection ? 'loot' : 'supplies';
}
