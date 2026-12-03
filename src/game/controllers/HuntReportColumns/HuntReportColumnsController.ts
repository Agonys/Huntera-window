import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, domObserver, storage } from '../../services';
import {
  createHeaderButton,
  HUNT_REPORT_SELECTOR,
  setAttribute,
  setClass,
  setTitle,
} from '../../utils';
import { getHuntReportColumnsStyles } from './HuntReportColumns.styles';
import { addColumns, COLUMN_CLASS, removeColumns } from './reportColumns';

const WIDE_CLASS = 'tm-report-wide';
const BUTTON_CLASS = 'tm-report-mode';
const SCREEN_MARGIN_PX = 8;

function touchesReport(node: Node): boolean {
  if (!(node instanceof Element)) return false;

  return node.matches(HUNT_REPORT_SELECTOR) || !!node.querySelector(HUNT_REPORT_SELECTOR);
}

function isReportRecord({ target, addedNodes }: MutationRecord): boolean {
  if (target instanceof Element && target.closest(HUNT_REPORT_SELECTOR)) return true;

  return [...addedNodes].some(touchesReport);
}

/** The "Last hunt" report in three columns, switched from its header. */
export class HuntReportColumnsController extends BaseController {
  readonly name = 'huntReportColumns';

  private isWide = false;

  init(): void {
    this.isWide = !!storage.get(STORAGE_KEYS.HUNT_REPORT_COLUMNS, false);

    addStyles(
      getHuntReportColumnsStyles({
        windowSelector: HUNT_REPORT_SELECTOR,
        wideClass: WIDE_CLASS,
        columnClass: COLUMN_CLASS,
        buttonClass: BUTTON_CLASS,
      }),
    );

    this.scan();

    // Before the next paint: the game re-renders the whole report.
    domObserver.onChange((records) => {
      if (records.some(isReportRecord)) this.scan();
    });
  }

  private scan(): void {
    for (const report of document.querySelectorAll<HTMLElement>(HUNT_REPORT_SELECTOR)) {
      this.addButton(report);
      this.render(report);
    }
  }

  private addButton(report: HTMLElement): void {
    const header = report.querySelector(':scope > header');

    if (!header || header.querySelector(`.${BUTTON_CLASS}`)) return;

    const button = createHeaderButton({
      className: BUTTON_CLASS,
      text: '▥',
      onClick: () => this.toggle(report),
    });

    header.insertBefore(button, header.querySelector('.hunt-report-close'));
  }

  private toggle(report: HTMLElement): void {
    this.isWide = !this.isWide;

    storage.set(STORAGE_KEYS.HUNT_REPORT_COLUMNS, this.isWide);
    this.render(report);

    if (this.isWide) this.keepOnScreen(report);
  }

  private render(report: HTMLElement): void {
    const button = report.querySelector<HTMLElement>(`.${BUTTON_CLASS}`);
    const body = report.querySelector<HTMLElement>('.hunt-report-body');

    setClass(report, WIDE_CLASS, this.isWide);

    if (button) this.renderButton(button);
    if (!body) return;

    if (this.isWide) addColumns(body);
    else removeColumns(body);
  }

  private renderButton(button: HTMLElement): void {
    const title = this.isWide ? 'Single-column layout' : 'Three-column layout';

    setAttribute(button, 'aria-pressed', String(this.isWide));
    setAttribute(button, 'aria-label', title);
    setTitle(button, title);
  }

  private keepOnScreen(report: HTMLElement): void {
    requestAnimationFrame(() => {
      const { right, width } = report.getBoundingClientRect();

      if (right <= innerWidth - SCREEN_MARGIN_PX) return;

      const left = Math.max(SCREEN_MARGIN_PX, innerWidth - width - SCREEN_MARGIN_PX);

      report.style.left = `${left}px`;
    });
  }
}
