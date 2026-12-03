// Experience per hour in the current hunt, from the "You gained N experience
// points" messages (every account gets those; Hunt Analyzer totals need premium).
import { game } from './game.js';

const WARM_UP_MS = 30_000; // too little to go by before this
const KEEP_MS = 12 * 3_600_000;

let gains = []; // { at, value }, oldest first
let startedAt = 0; // when we began listening

export function trackExperience() {
  if (startedAt) return;
  startedAt = Date.now();
  game.onReady((gs) => {
    startedAt = Date.now();
    gs.socket.messages$.subscribe((msg) => {
      if (msg?.type !== 'experience-gain' || !(msg.value > 0) || msg.playerId !== gs.myPlayerId?.()) return;
      gains.push({ at: Date.now(), value: msg.value });
    });
  });
}

/** { perHour, estimated } in the current hunt, or null: no hunt, or too early to tell. */
export function experienceRate(gs) {
  const now = Date.now();
  const analyzer = gs.huntAnalyzer?.();
  if (analyzer) { // the game's own numbers
    const ms = now - analyzer.startedAt;
    return ms >= WARM_UP_MS ? { perHour: analyzer.experience * 3_600_000 / ms, estimated: false } : null;
  }
  const session = gs.huntSessionStartedAt?.();
  if (session == null) return null;
  if (gains.length && gains[0].at < now - KEEP_MS) gains = gains.filter((g) => g.at >= now - KEEP_MS);
  // Loaded in the middle of a hunt: only the part we saw counts.
  const from = Math.max(session, startedAt, now - KEEP_MS);
  const ms = now - from;
  if (ms < WARM_UP_MS) return null;
  const sum = gains.reduce((n, g) => (g.at >= from ? n + g.value : n), 0);
  return { perHour: sum * 3_600_000 / ms, estimated: true };
}
