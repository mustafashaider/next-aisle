// localStorage with a safety net: private browsing and some embedded viewers
// throw on access, so fall back to memory and keep the app working.
const mem = new Map();

function probe() {
  try {
    const s = globalThis.localStorage;
    if (!s) return null;
    s.setItem('__na', '1');
    s.removeItem('__na');
    return s;
  } catch {
    return null;
  }
}

const ls = probe();
export const persistent = !!ls;

export function load(key, fallback) {
  try {
    const raw = ls ? ls.getItem(key) : mem.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  const raw = JSON.stringify(value);
  try {
    if (ls) ls.setItem(key, raw);
    else mem.set(key, raw);
  } catch {
    mem.set(key, raw);
  }
}

export function remove(key) {
  try {
    if (ls) ls.removeItem(key);
  } catch {
    /* ignore */
  }
  mem.delete(key);
}
