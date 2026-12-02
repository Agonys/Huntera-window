// Drop history. New drops collect in a buffer; when it is full it joins the
// history and the oldest entries beyond MAX go in one step, so a full history
// isn't shifted on every drop. Each drop is also appended to the log file.
const fs = require('node:fs');

const MAX = 1000;
const BUFFER = 300;
const RESTORE_BYTES = 512 * 1024; // tail of the log read on start (MAX lines fit easily)

const clean = (s) => String(s).replace(/[\t\r\n]+/g, ' ');
const pad = (n, w = 2) => String(n).padStart(w, '0');

/** Local time, "2026-12-02 14:03:05.123". */
function stamp(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} `
    + `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

function restore(file) {
  let fd;
  try { fd = fs.openSync(file, 'r'); } catch { return []; }
  try {
    const { size } = fs.fstatSync(fd);
    const start = Math.max(0, size - RESTORE_BYTES);
    const buf = Buffer.alloc(size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    const lines = buf.toString('utf8').split('\n');
    if (start > 0) lines.shift(); // cut in the middle
    return lines.flatMap((line) => {
      const [time, character, count, itemId, name, value, color, monster] = line.split('\t');
      const at = Date.parse(time?.replace(' ', 'T'));
      return name && Number.isFinite(at) ? [{ at, character, count: Number(count), itemId: Number(itemId), name, value: value ? Number(value) : null, color: color || null, monster: monster || null }] : [];
    }).slice(-MAX);
  } finally {
    fs.closeSync(fd);
  }
}

function createDropStore(file) {
  let nextId = 1;
  let history = restore(file).map((e) => ({ id: nextId++, ...e }));
  let buffer = [];

  return {
    /** Store and log one drop; returns it with its id. */
    add(drop) {
      const entry = { id: nextId++, ...drop, character: clean(drop.character), name: clean(drop.name), monster: drop.monster ? clean(drop.monster) : null };
      buffer.push(entry);
      if (buffer.length >= BUFFER) {
        history = history.concat(buffer).slice(-MAX);
        buffer = [];
      }
      try {
        fs.appendFileSync(file, `${[stamp(entry.at), entry.character, entry.count, entry.itemId, entry.name, entry.value ?? '', entry.color ?? '', entry.monster ?? ''].join('\t')}\n`);
      } catch (err) {
        console.error('[multiview] drops.log write failed', err);
      }
      return entry;
    },
    /** Oldest first. */
    all: () => history.concat(buffer),
    oldestId: () => (history[0] ?? buffer[0])?.id ?? nextId,
  };
}

module.exports = { createDropStore, MAX, BUFFER };
