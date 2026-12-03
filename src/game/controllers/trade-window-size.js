// Trade window (Store / Npc / Valuables / Auction / RMT share one frame):
// bigger than the game's 1120×680. Same specificity bump only, no !important,
// so the game's phone layout (inset: 0 !important ...) still wins there.
import { css } from '../core/dom.js';

export function tradeWindowSize() {
  css(`
    section.trade-window {
      width: min(1480px, 96vw);
      height: min(900px, 90vh);
    }
  `);
}
