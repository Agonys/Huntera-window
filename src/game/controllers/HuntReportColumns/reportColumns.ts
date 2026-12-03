import { createNode } from '../../../shared/dom';
import { getReportSectionKind, type ReportSectionKind } from '../../utils';

export const COLUMN_CLASS = 'tm-report-cols';

const COLUMN_COUNT = 3;
const COLUMNS_SELECTOR = `:scope > .${COLUMN_CLASS}`;
const SECTIONS_SELECTOR = ':scope > .hunt-report-section';
const DEFAULT_COLUMN = 0;

const COLUMN_OF_KIND: Partial<Record<ReportSectionKind, number>> = {
  damage: 1,
  supplies: 1,
  loot: 2,
};

function getOrder(child: HTMLElement): number {
  return Number(child.dataset.tmOrder);
}

export function addColumns(body: HTMLElement): void {
  if (body.querySelector(COLUMNS_SELECTOR)) return;

  const sections = [...body.querySelectorAll(SECTIONS_SELECTOR)];
  const children = [...body.children] as HTMLElement[];

  const columns = Array.from({ length: COLUMN_COUNT }, () =>
    createNode('div', { className: COLUMN_CLASS }),
  );

  children.forEach((child, childIndex) => {
    const kind = getReportSectionKind(child, sections);
    const column = (kind && COLUMN_OF_KIND[kind]) ?? DEFAULT_COLUMN;

    child.dataset.tmOrder = String(childIndex);
    columns[column].append(child);
  });

  body.append(...columns);
}

export function removeColumns(body: HTMLElement): void {
  const columns = [...body.querySelectorAll(COLUMNS_SELECTOR)];

  if (!columns.length) return;

  const children = columns.flatMap((column) => [...column.children] as HTMLElement[]);

  children.sort((first, second) => getOrder(first) - getOrder(second));
  body.append(...children);

  for (const column of columns) column.remove();
}
