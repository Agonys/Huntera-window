import { BaseController } from '../../core';
import { addStyles, domObserver } from '../../services';
import {
  getReportSectionKind,
  getReportSections,
  HUNT_REPORT_SELECTOR,
  type ReportSectionKind,
} from '../../utils';
import { getHuntReportItemTilesStyles } from './HuntReportItemTiles.styles';
import { renderTiles, type TileSectionKind } from './renderTiles';

const TILES_CLASS = 'tm-loot-tiles';
const BODY_SELECTOR = '.hunt-report-section-body';
const ITEM_SELECTOR = '.hunt-report-item';

function hasTiles(kind: ReportSectionKind | null): kind is TileSectionKind {
  return kind === 'loot' || kind === 'supplies';
}

function isReportRecord({ type, target }: MutationRecord): boolean {
  return (
    type === 'childList' && target instanceof Element && !!target.closest(HUNT_REPORT_SELECTOR)
  );
}

/** Loot and supplies of the "Last hunt" report as compact tiles. */
export class HuntReportItemTilesController extends BaseController {
  readonly name = 'huntReportItemTiles';

  init(): void {
    addStyles(
      getHuntReportItemTilesStyles({
        windowSelector: HUNT_REPORT_SELECTOR,
        tilesClass: TILES_CLASS,
      }),
    );

    this.scan();

    // Before the next paint: the game re-renders the whole report.
    domObserver.onChange((records) => {
      if (records.some(isReportRecord)) this.scan();
    });
  }

  private scan(): void {
    for (const report of document.querySelectorAll(HUNT_REPORT_SELECTOR)) {
      const sections = getReportSections(report);

      for (const section of sections) this.enhanceSection(section, sections);
    }
  }

  private enhanceSection(section: Element, sections: Element[]): void {
    const kind = getReportSectionKind(section, sections);

    if (!hasTiles(kind)) return;

    const body = section.querySelector(BODY_SELECTOR);

    if (!body?.querySelector(ITEM_SELECTOR) || body.classList.contains(TILES_CLASS)) return;

    body.classList.add(TILES_CLASS);
    renderTiles(body, kind);
  }
}
