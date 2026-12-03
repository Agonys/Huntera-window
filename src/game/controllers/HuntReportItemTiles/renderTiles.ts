import { createNode } from '../../../shared/dom';
import { game } from '../../services';
import type { ReportItem } from '../../types';
import { setClass } from '../../utils';
import { parseGold } from './parseGold';

export type TileSectionKind = 'loot' | 'supplies';

const QUANTITY_CLASS = 'tm-tile-qty';
const TOTAL_CLASS = 'tm-tile-total';
const DETAILS_CLASS = 'tm-tile-meta';

/** The "|" and the gaps around it. */
const SEPARATOR_SPACE_PX = 14;

function formatNumber(amount: number): string {
  return Math.round(amount).toLocaleString();
}

function takeReportItem(reportItems: ReportItem[], itemName: string): ReportItem | undefined {
  const index = reportItems.findIndex(({ name }) => name?.toLowerCase() === itemName.toLowerCase());

  return index < 0 ? undefined : reportItems.splice(index, 1)[0];
}

function renderTile(row: Element, reportItems: ReportItem[]): void {
  const name = row.querySelector('.hunt-report-item-name')?.textContent.trim() ?? '';
  const countNode = row.querySelector<HTMLElement>('.hunt-report-item-count');
  const valueNode = row.querySelector<HTMLElement>('.hunt-report-item-value');

  const reportItem = takeReportItem(reportItems, name);
  const count = reportItem?.count ?? parseGold(countNode?.textContent) ?? 0;
  const total = reportItem?.value ?? parseGold(valueNode?.textContent) ?? 0;
  const unitValue = count > 0 ? total / count : 0;

  const quantity = createNode('span', {
    className: QUANTITY_CLASS,
    text: `${formatNumber(count)} × ${formatNumber(unitValue)}gp`,
  });

  const details = createNode('span', { className: DETAILS_CLASS, children: [quantity] });

  if (valueNode) {
    valueNode.classList.add(TOTAL_CLASS);
    details.append(createNode('span', { className: 'tm-tile-sep', text: '|' }), valueNode);
  }

  row.append(details);

  if (countNode) countNode.hidden = true;
}

/** @see docs/decisions/tweaks/tile-wrapping.md */
function wrapLongDetails(body: Element): void {
  for (const details of body.querySelectorAll(`.${DETAILS_CLASS}`)) {
    const quantity = details.querySelector<HTMLElement>(`.${QUANTITY_CLASS}`);
    const total = details.querySelector<HTMLElement>(`.${TOTAL_CLASS}`);

    if (!quantity || !total) continue;

    const neededWidth = quantity.offsetWidth + total.offsetWidth + SEPARATOR_SPACE_PX;

    setClass(details, 'wrapped', neededWidth > details.clientWidth);
  }
}

export function renderTiles(body: Element, kind: TileSectionKind): void {
  const reportItems = [...(game.state?.huntReport?.()?.report?.[kind] ?? [])];

  for (const row of body.querySelectorAll('.hunt-report-item')) renderTile(row, reportItems);

  new ResizeObserver(() => wrapLongDetails(body)).observe(body);
}
