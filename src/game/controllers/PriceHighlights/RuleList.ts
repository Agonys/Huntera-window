import { PRICE_RULES } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import { createRuleId, notifyPricesChanged, priceState } from '../../services';
import type { PriceRule } from '../../types';
import { setText } from '../../utils';
import { createAmountInput } from './createAmountInput';
import type { RuleCounts } from './paintSlots';
import { startRuleDrag } from './startRuleDrag';

const COLOR_PROPERTY = '--tm-price-color';
const COUNT_CLASS = 'tm-price-count';

/** The editable list of price rules. */
export class RuleList {
  readonly element = createNode('div', { className: 'tm-price-rules' });

  constructor(private readonly repaint: () => void) {}

  render(): void {
    const rows = priceState.rules.map((rule, ruleIndex) => this.createRow(rule, ruleIndex));

    if (!rows.length) {
      const emptyNote = createNode('div', { className: 'tm-price-empty', text: 'No rules yet.' });

      this.element.replaceChildren(emptyNote);
      return;
    }

    this.element.replaceChildren(...rows);
    this.repaint();
  }

  renderCounts(counts: RuleCounts): void {
    for (const row of this.getRows()) {
      const rule = this.getRule(row);
      const countNode = row.querySelector(`.${COUNT_CLASS}`);

      if (rule && countNode) setText(countNode, `${counts.get(rule) ?? 0}×`);
    }
  }

  addRule(): void {
    const lastMaximum = priceState.rules.at(-1)?.max ?? null;

    priceState.rules.push({
      id: createRuleId(),
      min: lastMaximum === null ? null : lastMaximum + 1,
      max: null,
      color: PRICE_RULES.NEW_RULE_COLOR,
    });

    this.render();
    notifyPricesChanged();

    this.element.lastElementChild?.querySelector<HTMLElement>('input[type="text"]')?.focus();
  }

  private removeRule(ruleIndex: number): void {
    priceState.rules.splice(ruleIndex, 1);

    this.render();
    notifyPricesChanged();
  }

  private readonly saveOrder = (): void => {
    const orderedRules = this.getRows().flatMap((row) => this.getRule(row) ?? []);
    const hasChanged = orderedRules.some((rule, i) => rule !== priceState.rules[i]);

    if (hasChanged) {
      // In place: `huntera.priceRules` is this array.
      priceState.rules.splice(0, priceState.rules.length, ...orderedRules);
      notifyPricesChanged();
    }

    this.render();
  };

  private createRow(rule: PriceRule, ruleIndex: number): HTMLElement {
    const row = createNode('div', {
      className: 'tm-price-rule',
      attributes: { 'data-index': String(ruleIndex) },
    });

    row.style.setProperty(COLOR_PROPERTY, rule.color);

    row.append(
      this.createHandle(row),
      this.createColorInput(rule, row),
      this.createMinimumInput(rule),
      createNode('span', { className: 'tm-price-dash', text: '–' }),
      this.createMaximumInput(rule),
      createNode('span', { className: COUNT_CLASS, title: 'Matching slots' }),
      this.createRemoveButton(ruleIndex),
    );

    return row;
  }

  private createHandle(row: HTMLElement): HTMLElement {
    const handle = createNode('span', {
      className: 'tm-price-handle',
      text: '⠿',
      title: 'Drag to reorder',
    });

    handle.addEventListener('pointerdown', (event) => {
      startRuleDrag({ event, handle, row, list: this.element, onDrop: this.saveOrder });
    });

    return handle;
  }

  private createColorInput(rule: PriceRule, row: HTMLElement): HTMLElement {
    const input = createNode('input', {
      title: 'Border colour',
      attributes: { type: 'color' },
    });

    input.value = rule.color;

    input.addEventListener('input', () => {
      rule.color = input.value;
      row.style.setProperty(COLOR_PROPERTY, rule.color);
      notifyPricesChanged();
    });

    return input;
  }

  private createMinimumInput(rule: PriceRule): HTMLElement {
    return createAmountInput({
      amount: rule.min,
      placeholder: '–',
      title: 'Empty: from 0, and also items with no price',
      onChange: (amount) => {
        rule.min = amount;
        notifyPricesChanged();
      },
    });
  }

  private createMaximumInput(rule: PriceRule): HTMLElement {
    return createAmountInput({
      amount: rule.max,
      placeholder: '∞',
      title: 'Empty: no upper limit',
      onChange: (amount) => {
        rule.max = amount;
        notifyPricesChanged();
      },
    });
  }

  private createRemoveButton(ruleIndex: number): HTMLElement {
    const button = createNode('button', {
      className: 'tm-price-del',
      text: '×',
      title: 'Remove rule',
      attributes: { type: 'button' },
    });

    button.addEventListener('click', () => this.removeRule(ruleIndex));

    return button;
  }

  private getRows(): HTMLElement[] {
    return [...this.element.querySelectorAll<HTMLElement>('.tm-price-rule')];
  }

  private getRule({ dataset }: HTMLElement): PriceRule | undefined {
    return priceState.rules[Number(dataset.index)];
  }
}
