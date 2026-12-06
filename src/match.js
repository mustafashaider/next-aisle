// Finds where a list item lives in the store.
//
// Order of trust:
//   1. A spot the shopper saved for these exact words      -> "learned"
//   2. The best catalog match (aliases, plurals, typos)    -> "photo" or "guess"
//      ...unless the shopper saved a spot for that catalog item -> "learned"
//   3. Nothing close enough                                -> "unknown"
//
// Matching rewards the most specific alias that fits: "gluten free cake mix"
// beats "cake mix", "honey wheat bread" beats "bread" and "honey".

export function normalize(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// A small stemmer that maps singular and plural to the same key.
// It only has to be consistent, not pretty: berry/berries -> "berri".
export function stem(w) {
  if (w.length <= 2) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'i';
  if (/(?:ches|shes|sses|xes|zes)$/.test(w)) w = w.slice(0, -2);
  else if (/oes$/.test(w)) w = w.slice(0, -2);
  else if (/(?:ss|us|is)$/.test(w)) {
    /* glass, hummus, tennis: leave alone */
  } else if (/s$/.test(w) && w.length > 3) w = w.slice(0, -1);
  return w.replace(/ie$/, 'i').replace(/y$/, 'i');
}

export function tokens(s) {
  return normalize(s).split(' ').filter(Boolean).map(stem);
}

export function learnKey(name) {
  return tokens(name).join(' ');
}

const STOP = new Set(
  ['store', 'brand', 'the', 'a', 'an', 'of', 'some', 'please', 'pls', 'any', 'kind', 'type', 'for', 'and', 'or',
    'with', 'big', 'small', 'large', 'medium', 'pack', 'count', 'ct', 'regular', 'original', 'fresh', 'new',
    'one', 'ones', 'more', 'extra', 'get'].map(stem),
);

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// How well does query token q stand in for alias token a?
function tokMatch(q, a) {
  if (q === a) return { w: a.length, fuzzy: false };
  const m = Math.min(q.length, a.length);
  if (m >= 5) {
    const max = m >= 8 ? 2 : 1;
    const d = lev(q, a, max);
    if (d <= max) return { w: a.length - d, fuzzy: true }; // typo: "bananna", "yoghurt"
  }
  if (q.length >= 4 && a.length > q.length && a.startsWith(q)) return { w: q.length, fuzzy: true }; // "choc"
  return null;
}

const cache = new WeakMap();
function indexFor(store) {
  let ix = cache.get(store);
  if (ix) return ix;
  ix = store.items.map((item, rank) => ({
    item,
    rank,
    aliases: [item.name, ...item.aliases]
      .map((a) => {
        const t = tokens(a);
        return { t, str: t.join(' ') };
      })
      .filter((a) => a.t.length),
  }));
  cache.set(store, ix);
  return ix;
}

export function matchCatalog(text, store) {
  const q = tokens(text);
  if (!q.length) return null;
  const qs = q.join(' ');
  const content = q.map((w, i) => (STOP.has(w) ? -1 : i)).filter((i) => i >= 0);
  let best = null;

  for (const e of indexFor(store)) {
    for (const al of e.aliases) {
      const used = new Set();
      let w = 0;
      let fuzzy = 0;
      let ok = true;
      for (const a of al.t) {
        let hit = null;
        let at = -1;
        for (let i = 0; i < q.length; i++) {
          if (used.has(i)) continue;
          const r = tokMatch(q[i], a);
          if (r && (!hit || r.w > hit.w)) {
            hit = r;
            at = i;
          }
        }
        if (!hit) {
          ok = false;
          break;
        }
        used.add(at);
        w += hit.w;
        if (hit.fuzzy) fuzzy++;
      }
      if (!ok) continue;
      const coverage = content.length ? content.filter((i) => used.has(i)).length / content.length : 1;
      const score =
        w * 10 - fuzzy * 4 + coverage * 6 + (qs === al.str ? 25 : 0) + (` ${qs} `.includes(` ${al.str} `) ? 3 : 0) + (e.item.seen ? 0.5 : 0);
      if (!best || score > best.score) best = { item: e.item, rank: e.rank, score, fuzzy: fuzzy > 0, alias: al.str, chars: w };
    }
  }
  return best && best.score >= 30 ? best : null;
}

// A saved spot also applies when the same words come in a different order or with
// extras: a spot saved for "birthday candles" catches "candles birthday" and "birthday candles x2".
// It only wins over the catalog when it is at least as specific, so a spot saved
// for "milk" never hijacks "coconut milk".
function findLearned(key, learned, catalogMatch) {
  if (learned[key] && learned[key].zone) return learned[key];
  const q = new Set(key.split(' '));
  let best = null;
  let bestLen = 0;
  for (const [k, v] of Object.entries(learned)) {
    if (k.startsWith('item:') || !v || !v.zone) continue;
    const kt = k.split(' ');
    const len = kt.reduce((n, w) => n + w.length, 0);
    if (len >= 3 && len > bestLen && kt.every((w) => q.has(w))) {
      best = v;
      bestLen = len;
    }
  }
  if (best && catalogMatch && catalogMatch.chars > bestLen) return null;
  return best;
}

export function resolveItem(entry, store, learned = {}) {
  const key = learnKey(entry.name);
  const m = matchCatalog(entry.name, store);
  const own = findLearned(key, learned, m);
  if (own && own.zone) {
    return {
      zone: own.zone,
      shelf: own.shelf || '',
      alt: '',
      conf: 'learned',
      catalogId: m ? m.item.id : own.catalogId || null,
      rank: m ? m.rank : 900,
    };
  }
  if (m) {
    const byItem = learned['item:' + m.item.id];
    if (byItem && byItem.zone) {
      return { zone: byItem.zone, shelf: byItem.shelf || '', alt: '', conf: 'learned', catalogId: m.item.id, rank: m.rank };
    }
    return {
      zone: m.item.zone,
      shelf: m.item.shelf,
      alt: m.item.alt || '',
      conf: m.item.seen ? 'photo' : 'guess',
      catalogId: m.item.id,
      rank: m.rank,
    };
  }
  return { zone: 'unknown', shelf: '', alt: '', conf: 'unknown', catalogId: null, rank: 999 };
}
