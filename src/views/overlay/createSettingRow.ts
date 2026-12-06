import { createNode } from '../../shared/dom';

interface SettingRowOptions {
  title: string;
  /** One paragraph each. */
  description: string | string[];
  control: HTMLElement;
}

/** One row of a settings card: what it is on the left, its control on the right. */
export function createSettingRow({ title, description, control }: SettingRowOptions): HTMLElement {
  const copy = createNode('div', {
    className: 'setting-copy',
    children: [
      createNode('h3', { text: title }),
      ...[description].flat().map((text) => createNode('p', { text })),
    ],
  });

  return createNode('div', { className: 'setting-row', children: [copy, control] });
}
