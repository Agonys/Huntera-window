// The game auto-opens its Twitch window on login and keeps the player playing.
// Close it whenever it opens without the user having just clicked a Twitch button.
import { onMutation, recentFlag } from '../core/dom.js';
import { setRaw } from '../core/storage.js';

const WIN_SEL = 'section.twitch-window';
const OPENERS = '#nav-twitch, .hud-status-twitch';

export function twitchBlocker() {
  const userClick = recentFlag(2000);
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest?.(OPENERS)) userClick.mark();
  }, true);

  function suppress() {
    const win = document.querySelector(WIN_SEL);
    if (!win || win.hidden || userClick.active) return;
    // The game asks "Close the broadcast?" once; mark it as already asked so closing is silent.
    setRaw('tibia-web.twitchCloseAsked', '1');
    win.querySelector('.twitch-close')?.click();
  }

  let armed = true; // react only to hidden -> visible transitions we haven't allowed yet
  onMutation(() => {
    const win = document.querySelector(WIN_SEL);
    if (!win) return;
    if (win.hidden) { armed = true; return; }
    if (!armed) return;
    armed = false;
    suppress();
    if (win.hidden) armed = true; // we closed it: re-arm for the next auto-open
  });
  suppress();
}
