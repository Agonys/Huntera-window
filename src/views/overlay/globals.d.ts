import type { OverlayBridge } from '../../shared/types';

declare global {
  interface Window {
    multiview: OverlayBridge;
  }
}
