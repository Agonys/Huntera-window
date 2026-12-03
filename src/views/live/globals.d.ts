import type { LiveBridge } from '../../shared/types';

declare global {
  interface Window {
    live: LiveBridge;
  }
}
