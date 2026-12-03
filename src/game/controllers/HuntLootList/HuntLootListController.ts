import { TIMINGS } from '../../../config/game';
import { BaseController } from '../../core';
import { addStyles, domObserver } from '../../services';
import { getClosest } from '../../utils';
import { addDispatchSegments, SEGMENTS_CLASS, syncDispatchSegments } from './DispatchSegments';
import { getHuntLootListStyles } from './HuntLootList.styles';

const LIST_SELECTOR = '.hunt-loot';
const ROW_SELECTOR = '.hunt-loot-entry';
const SELECT_SELECTOR = 'select.hunt-loot-dispatch';
const TAKE_CHECKBOX_SELECTOR = '.hunt-loot-auto';
const OWN_CLICKS_SELECTOR = '.hunt-loot-sell-cell, label.hunt-loot-take';

/**
 * The "possible loot" list: clickable rows, rarity under the name, dispatch buttons.
 *
 * @see docs/decisions/tweaks/hidden-game-controls.md
 */
export class HuntLootListController extends BaseController {
  readonly name = 'huntLootList';

  init(): void {
    addStyles(
      getHuntLootListStyles({
        listSelector: LIST_SELECTOR,
        rowSelector: ROW_SELECTOR,
        segmentsClass: SEGMENTS_CLASS,
      }),
    );

    this.scan();
    domObserver.onChangedFrame(this.scan);

    // Values also change in place, without a DOM change.
    setInterval(this.scan, TIMINGS.LOOT_LIST_SYNC_MS);
  }

  private readonly scan = (): void => {
    for (const list of document.querySelectorAll(LIST_SELECTOR)) {
      for (const row of list.querySelectorAll<HTMLElement>(ROW_SELECTOR)) this.enhanceRow(row);

      for (const select of list.querySelectorAll<HTMLSelectElement>(SELECT_SELECTOR)) {
        syncDispatchSegments(select);
      }
    }
  };

  private enhanceRow(row: HTMLElement): void {
    if (row.dataset.tmEnhanced) return;

    row.dataset.tmEnhanced = '1';

    const select = row.querySelector<HTMLSelectElement>(SELECT_SELECTOR);

    if (select) addDispatchSegments(select);

    row.addEventListener('click', (event) => {
      if (getClosest(event, OWN_CLICKS_SELECTOR)) return;

      row.querySelector<HTMLElement>(TAKE_CHECKBOX_SELECTOR)?.click();
    });
  }
}
