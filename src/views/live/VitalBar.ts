import { createNode } from '../../shared/dom';

interface VitalBarContent {
  className: string;
  percent: number;
  left?: string;
  center?: string;
  right?: string;
}

/** @see docs/decisions/app/live-bars-are-updated-in-place.md */
export class VitalBar {
  readonly element: HTMLElement;

  private readonly fill = createNode('div', { className: 'fill' });
  private readonly left = createNode('span', { className: 'left' });
  private readonly center = createNode('span');
  private readonly right = createNode('span', { className: 'right' });

  constructor() {
    this.element = createNode('div', {
      children: [this.fill, this.left, this.center, this.right],
    });
  }

  render({ className, percent, left = '', center = '', right = '' }: VitalBarContent): void {
    this.element.className = `vital ${className}`;
    this.fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    this.left.textContent = left;
    this.center.textContent = center;
    this.right.textContent = right;
  }
}
