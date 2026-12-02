// Shared helpers for the "Last hunt" report window (section.hunt-report-window).
// Its sections are identified by content first (language-independent), with
// the section title as a fallback for empty ones.

export const REPORT_SEL = 'section.hunt-report-window';

const title = (section) => section.querySelector('summary span')?.textContent || '';

/** 'loot' | 'supplies' | 'damage' | 'kills' | null */
export function sectionKind(section, allSections) {
  if (!section.matches('.hunt-report-section')) return null;
  if (section.querySelector('.hunt-report-bar') || /damage|dano/i.test(title(section))) return 'damage';
  if (section.querySelector('.hunt-report-kill')) return 'kills';
  if (/loot|saque/i.test(title(section))) return 'loot';
  if (/suppl|suprimento/i.test(title(section))) return 'supplies';
  if (section.querySelector('.hunt-report-item')) {
    // Unknown language: the game renders loot before supplies.
    const itemSections = allSections.filter((s) => s.querySelector('.hunt-report-item'));
    return itemSections[0] === section ? 'loot' : 'supplies';
  }
  return null;
}

export function reportSections(win) {
  return [...win.querySelectorAll('.hunt-report-section')];
}
