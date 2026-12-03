import type { GameBridge } from '../../shared/types';
import type { HunteraApi } from './hunteraApi';

declare global {
  interface Window {
    __hunteraTweaksLoaded?: boolean;
    huntera: HunteraApi;
    hunteraMultiview: GameBridge;
  }
}
