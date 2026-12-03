import { createNode } from '../../../shared/dom';
import { parseAmount } from '../../../shared/utils';
import { formatAmount } from '../../utils';

const INVALID_CLASS = 'invalid';

interface AmountInputOptions {
  amount: number | null;
  placeholder: string;
  title: string;
  onChange: (amount: number | null) => void;
}

function parseWholeAmount(text: string): number | null {
  const amount = parseAmount(text);

  return amount === null ? null : Math.round(amount);
}

/** Otherwise the character moves while you type. */
export function keepKeysFromGame(field: HTMLElement): void {
  field.addEventListener('keydown', (event) => event.stopPropagation());
  field.addEventListener('keyup', (event) => event.stopPropagation());
}

export function createAmountInput(options: AmountInputOptions): HTMLInputElement {
  const { placeholder, title, onChange } = options;
  let { amount } = options;

  const input = createNode('input', {
    title,
    attributes: { type: 'text', inputmode: 'numeric', placeholder },
  });

  input.value = formatAmount(amount);

  input.addEventListener('input', () => {
    const newAmount = parseWholeAmount(input.value);
    const isInvalid = Number.isNaN(newAmount);

    input.classList.toggle(INVALID_CLASS, isInvalid);

    if (isInvalid) return;

    amount = newAmount;
    onChange(newAmount);
  });

  input.addEventListener('blur', () => {
    if (!input.classList.contains(INVALID_CLASS)) input.value = formatAmount(amount);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') input.blur();
  });

  keepKeysFromGame(input);

  return input;
}
