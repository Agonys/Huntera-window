import { settings } from '../services';
import { sanitizeSettings } from '../utils';
import { applySettings } from './applySettings';

/** From the settings window. */
export async function changeSettings(change: unknown): Promise<void> {
  await applySettings(sanitizeSettings(change, settings.values));
}
