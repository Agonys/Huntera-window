import { createNode } from '../../shared/dom';
import { createSettingRow } from './createSettingRow';

interface ToggleSettingOptions {
  title: string;
  /** One paragraph each. */
  description: string | string[];
  onToggle: (isOn: boolean) => void;
}

/** A setting that is on or off, with a switch. */
export class ToggleSetting {
  readonly element: HTMLElement;

  private readonly toggle: HTMLButtonElement;

  constructor({ title, description, onToggle }: ToggleSettingOptions) {
    this.toggle = createNode('button', {
      className: 'toggle',
      attributes: { type: 'button', role: 'switch', 'aria-label': title, 'aria-checked': 'false' },
      children: [createNode('span', { className: 'knob' })],
    });

    this.toggle.addEventListener('click', () => onToggle(!this.isOn()));

    this.element = createSettingRow({ title, description, control: this.toggle });
  }

  render(isOn: boolean, isDisabled = false): void {
    this.toggle.setAttribute('aria-checked', String(isOn));
    this.toggle.disabled = isDisabled;
    this.element.classList.toggle('disabled', isDisabled);
  }

  private isOn(): boolean {
    return this.toggle.getAttribute('aria-checked') === 'true';
  }
}
