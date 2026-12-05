import { createNode } from '../../shared/dom';

const ACTIVE_CLASS = 'active';

interface Choice<Value> {
  value: Value;
  label: string;
  title?: string;
}

interface ChoiceSettingOptions<Value> {
  title: string;
  /** One paragraph each. */
  description: string | string[];
  choices: Choice<Value>[];
  onChoose: (value: Value) => void;
}

/** A setting with a few buttons, one of them active. */
export class ChoiceSetting<Value> {
  readonly element: HTMLElement;

  private readonly buttons = new Map<Value, HTMLElement>();

  constructor({ title, description, choices, onChoose }: ChoiceSettingOptions<Value>) {
    const group = createNode('div', {
      className: 'choices compact',
      attributes: { role: 'group', 'aria-label': title },
      children: choices.map((choice) => this.createButton(choice, onChoose)),
    });

    group.style.gridTemplateColumns = `repeat(${choices.length}, 1fr)`;

    this.element = createNode('div', {
      className: 'setting',
      children: [
        createNode('h2', { text: title }),
        ...[description].flat().map((text) => createNode('p', { text })),
        group,
      ],
    });
  }

  render(current: Value): void {
    for (const [value, button] of this.buttons) {
      const isActive = value === current;

      button.classList.toggle(ACTIVE_CLASS, isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }
  }

  private createButton({ value, label, title }: Choice<Value>, onChoose: (value: Value) => void) {
    const button = createNode('button', {
      className: 'choice',
      text: label,
      title,
      attributes: { type: 'button' },
    });

    button.addEventListener('click', () => onChoose(value));
    this.buttons.set(value, button);

    return button;
  }
}
