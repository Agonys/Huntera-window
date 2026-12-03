import { DropStore } from './DropStore';
import { LiveUpdates } from './LiveUpdates';
import { Updater } from './Updater';

export { IconStore } from './IconStore';
export { logger } from './logger';

export const dropStore = new DropStore();
export const liveUpdates = new LiveUpdates(dropStore);
export const updater = new Updater();
