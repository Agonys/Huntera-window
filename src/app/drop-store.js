// Drop history, in memory only (gone when the app closes). New drops collect in
// a buffer; when it is full it joins the history and the oldest entries beyond
// MAX go in one step, so a full history isn't shifted on every drop.
const MAX = 1000;
const BUFFER = 300;

function createDropStore() {
  let nextId = 1;
  let history = [];
  let buffer = [];

  return {
    /** Store one drop; returns it with its id. */
    add(drop) {
      const entry = { id: nextId++, ...drop };
      buffer.push(entry);
      if (buffer.length >= BUFFER) {
        history = history.concat(buffer).slice(-MAX);
        buffer = [];
      }
      return entry;
    },
    /** Oldest first. */
    all: () => history.concat(buffer),
    oldestId: () => (history[0] ?? buffer[0])?.id ?? nextId,
  };
}

module.exports = { createDropStore, MAX, BUFFER };
