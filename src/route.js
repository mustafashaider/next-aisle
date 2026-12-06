// A trip is the pasted list, resolved to store sections and sorted into walking order.
import { resolveItem } from './match.js';

let seq = 0;
const uid = (p) => p + Date.now().toString(36) + (seq++).toString(36);

export function buildTrip(parsed, { store, learned = {}, order }) {
  const items = parsed.map((p, idx) => ({
    id: uid('i'),
    ...p,
    idx,
    status: 'todo', // todo | got | missing
    later: false,
    ...resolveItem(p, store, learned),
  }));
  const trip = {
    id: uid('t'),
    createdAt: Date.now(),
    items,
    focus: null,
    firstAt: null,
    lastAt: null,
    finishedAt: null,
    logged: false,
  };
  return sortTrip(trip, order);
}

// Re-resolve every item (after a spot is saved or a backup restored), then re-sort.
export function refreshTrip(trip, { store, learned = {}, order }) {
  for (const it of trip.items) Object.assign(it, resolveItem(it, store, learned));
  return sortTrip(trip, order);
}

export function sortTrip(trip, order) {
  const pos = (id) => {
    const i = order.indexOf(id);
    return i < 0 ? order.length : i;
  };
  trip.items.sort((a, b) => pos(a.zone) - pos(b.zone) || a.rank - b.rank || a.idx - b.idx);
  return trip;
}

export function nextItem(trip) {
  const todo = trip.items.filter((i) => i.status === 'todo');
  if (trip.focus) {
    const f = todo.find((i) => i.id === trip.focus);
    if (f) return f;
  }
  return todo.find((i) => !i.later) || todo[0] || null;
}

// Items are already sorted, so consecutive runs of a zone form its group.
export function groupByZone(trip) {
  const groups = [];
  for (const it of trip.items) {
    let g = groups[groups.length - 1];
    if (!g || g.zoneId !== it.zone) {
      g = { zoneId: it.zone, items: [] };
      groups.push(g);
    }
    g.items.push(it);
  }
  return groups;
}

export function tripStats(trip) {
  const n = trip.items.length;
  const got = trip.items.filter((i) => i.status === 'got').length;
  const missing = trip.items.filter((i) => i.status === 'missing').length;
  const minutes = trip.firstAt && trip.lastAt ? Math.max(1, Math.round((trip.lastAt - trip.firstAt) / 60000)) : null;
  return { n, got, missing, done: got + missing, minutes };
}
