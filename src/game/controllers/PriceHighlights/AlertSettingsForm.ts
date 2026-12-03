import { PRICE_RULES } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import { api, findAlertRule, notifyPricesChanged, priceState } from '../../services';
import type { PriceRule } from '../../types';
import { formatAmount } from '../../utils';
import { createAmountInput, keepKeysFromGame } from './createAmountInput';

const DEFAULT_COLOR = '#3b4261';
const OFF_CLASS = 'off';

type RuleOption = [ruleId: string, text: string];

const CUSTOM_OPTION: RuleOption = ['', 'Custom'];

function getRuleOption({ id, min, max }: PriceRule, ruleIndex: number): RuleOption {
  const minimum = min == null ? '–' : formatAmount(min);
  const maximum = max == null ? '∞' : formatAmount(max);

  return [id, `Rule ${ruleIndex + 1}: ${minimum} – ${maximum}`];
}

/** The "Valuable drop alert" part of the Price highlights window. */
export class AlertSettingsForm {
  readonly element: HTMLElement;

  private readonly enabled = this.createEnabledInput();
  private readonly ruleSelect = this.createRuleSelect();
  private readonly threshold = this.createThresholdInput();

  constructor() {
    const fields = createNode('div', {
      className: 'tm-alert-grid',
      children: [
        createNode('span', { className: 'tm-alert-label', text: 'Min value' }),
        this.ruleSelect,
        this.threshold,
        createNode('span', { className: 'tm-alert-label', text: 'Show for' }),
        this.createDurationInput(),
        createNode('span', { className: 'tm-alert-unit', text: 'ms' }),
      ],
    });

    this.element = createNode('div', {
      className: 'tm-alert',
      children: [this.createTitle(), fields],
    });

    this.render();
  }

  render(): void {
    const { alert } = priceState;
    const linkedRule = findAlertRule();

    // The linked rule may have been removed.
    if (!linkedRule) alert.ruleId = null;

    this.renderRuleOptions();

    this.ruleSelect.value = linkedRule?.id ?? '';
    this.enabled.checked = alert.enabled;
    this.element.style.setProperty('--tm-alert-color', linkedRule?.color ?? DEFAULT_COLOR);
    this.element.classList.toggle(OFF_CLASS, !alert.enabled);

    this.renderThreshold(linkedRule);
  }

  private renderRuleOptions(): void {
    const options = [CUSTOM_OPTION, ...priceState.rules.map(getRuleOption)];
    const signature = JSON.stringify(options);

    if (signature === this.ruleSelect.dataset.sig) return;

    this.ruleSelect.dataset.sig = signature;
    this.ruleSelect.replaceChildren(...options.map(([ruleId, text]) => new Option(text, ruleId)));
  }

  private renderThreshold(linkedRule: PriceRule | null): void {
    const isTyping = document.activeElement === this.threshold;

    this.threshold.disabled = linkedRule !== null;

    if (linkedRule) this.threshold.value = formatAmount(linkedRule.min ?? 0);
    else if (!isTyping) this.threshold.value = formatAmount(priceState.alert.threshold);
  }

  private createTitle(): HTMLElement {
    const label = createNode('label', { children: [this.enabled, ' Valuable drop alert'] });

    const testButton = createNode('button', {
      className: 'tm-alert-test',
      text: 'Test',
      title: 'Show a sample alert',
      attributes: { type: 'button' },
    });

    testButton.addEventListener('click', () => api.testDropAlert?.());

    return createNode('h3', { children: [label, testButton] });
  }

  private createEnabledInput(): HTMLInputElement {
    const input = createNode('input', { attributes: { type: 'checkbox' } });

    input.addEventListener('change', () => {
      priceState.alert.enabled = input.checked;
      notifyPricesChanged();
    });

    return input;
  }

  private createRuleSelect(): HTMLSelectElement {
    const select = createNode('select', {
      title: 'Use a custom amount, or follow the min of one of the rules above',
    });

    select.addEventListener('change', () => {
      priceState.alert.ruleId = select.value || null;
      notifyPricesChanged();
    });

    select.addEventListener('keydown', (event) => event.stopPropagation());

    return select;
  }

  private createThresholdInput(): HTMLInputElement {
    return createAmountInput({
      amount: priceState.alert.threshold,
      placeholder: '0',
      title: 'Alert when one item is worth at least this much (gp)',
      onChange: (amount) => {
        priceState.alert.threshold = amount;
        notifyPricesChanged();
      },
    });
  }

  private createDurationInput(): HTMLInputElement {
    const input = createNode('input', {
      title: 'How long the alert stays on screen (ms)',
      attributes: { type: 'text', inputmode: 'numeric' },
    });

    input.value = String(priceState.alert.durationMs);

    input.addEventListener('input', () => {
      const durationMs = Number(input.value.replace(/[\s_]/g, ''));
      const isValid =
        Number.isInteger(durationMs) && durationMs >= PRICE_RULES.MIN_ALERT_DURATION_MS;

      input.classList.toggle('invalid', !isValid);

      if (!isValid) return;

      priceState.alert.durationMs = durationMs;
      notifyPricesChanged();
    });

    keepKeysFromGame(input);

    return input;
  }
}
