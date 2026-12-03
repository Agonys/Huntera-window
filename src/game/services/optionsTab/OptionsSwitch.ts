import { setAttribute, setText } from '../../utils/guardedWrites';
import { getScopedNodeFactory } from './createScopedNode';
import type { OptionsSetting } from './types';

/** One setting of the tab: label, description and an on/off switch. */
export class OptionsSwitch {
  readonly element: HTMLElement;

  private readonly button: HTMLButtonElement;
  private readonly stateLabel: HTMLElement;

  constructor(
    private readonly setting: OptionsSetting,
    id: string,
    scopeAttribute: string | null,
  ) {
    const createScopedNode = getScopedNodeFactory(scopeAttribute);
    const { label, description } = setting;
    const labelId = `${id}-label`;
    const descriptionId = `${id}-description`;

    const copy = createScopedNode('div', {
      className: 'options-setting-copy',
      children: [createScopedNode('strong', { text: label, attributes: { id: labelId } })],
    });

    this.stateLabel = createScopedNode('span', { className: 'options-switch-state' });

    this.button = createScopedNode('button', {
      className: 'options-switch',
      attributes: { type: 'button', role: 'switch', 'aria-labelledby': labelId },
      children: [
        this.stateLabel,
        createScopedNode('span', {
          className: 'options-switch-track',
          attributes: { 'aria-hidden': 'true' },
          children: [createScopedNode('span')],
        }),
      ],
    });

    if (description) {
      const attributes = { id: descriptionId };

      copy.append(createScopedNode('small', { text: description, attributes }));
      this.button.setAttribute('aria-describedby', descriptionId);
    }

    this.button.addEventListener('click', this.toggle);

    this.element = createScopedNode('div', {
      className: 'options-setting',
      children: [copy, this.button],
    });

    this.sync();
  }

  sync(): void {
    const isOn = this.setting.isOn();

    setAttribute(this.button, 'aria-checked', String(isOn));
    setText(this.stateLabel, isOn ? 'On' : 'Off');
  }

  private readonly toggle = (event: MouseEvent): void => {
    event.stopPropagation();

    this.setting.setOn(!this.setting.isOn());
    this.sync();
  };
}
