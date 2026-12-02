// localStorage helpers. Every access is guarded: storage can be blocked or full.

/** Read a JSON value, or `fallback` when missing/unreadable. */
export function get(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Write a JSON value. Returns false when storage refused it (e.g. quota). */
export function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Write a raw string (for keys the game itself reads). */
export function setRaw(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

/** Returns `save()` that writes `getValue()` under `key` at most once per `ms`. */
export function debounced(key, getValue, ms = 300) {
  let timer = 0;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(() => set(key, getValue()), ms);
  };
}
