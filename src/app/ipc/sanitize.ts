import { MESSAGE_LIMITS } from '../../config/app';

export function toNumber(value: unknown): number {
  return Number(value) || 0;
}

export function toNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function toName(value: unknown): string {
  return String(value).slice(0, MESSAGE_LIMITS.NAME_LENGTH);
}

export function toNameOrNull(value: unknown): string | null {
  return typeof value === 'string' ? toName(value) : null;
}
