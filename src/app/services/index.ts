import { DropStore } from './DropStore';
import { LiveUpdates } from './LiveUpdates';
import { LootPresetStore } from './LootPresetStore';
import { SettingsStore } from './SettingsStore';
import { Updater } from './Updater';

export { IconStore } from './IconStore';
export { logger } from './logger';

export const dropStore = new DropStore();
export const liveUpdates = new LiveUpdates(dropStore);
export const settings = new SettingsStore();
export const updater = new Updater();
export const lootPresets = new LootPresetStore();
