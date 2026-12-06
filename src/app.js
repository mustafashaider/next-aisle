import { STORE } from './store-frankfort.js';
import { parseList, qtyLabel } from './parse.js';
import { resolveItem, learnKey } from './match.js';
import { buildTrip, refreshTrip, sortTrip, nextItem, groupByZone, tripStats } from './route.js';
import { load, save, remove, persistent } from './storage.js';

const K = {
  trip: 'na.trip.v1', learned: 'na.learned.v1', order: 'na.order.v1',
  history: 'na.history.v1', prefs: 'na.prefs.v1', draft: 'na.draft.v1',
};

const SAMPLE = [
  'Salad bag', 'Bananas green 7', 'Honey wheat bread', 'Milk 2 gallons', 'Coconut milk', 'Orange Juice carton',
  'Chewy chocolate chip cookie store brand', 'Brown rice', 'Stevia', 'Napkins', 'Gluten free cake mix',
].join('\n');

const CONF = { photo: 'From your photos', guess: 'Best guess', learned: 'You saved this spot', unknown: 'Not mapped yet' };
const UNKNOWN_ZONE = { id: 'unknown', short: 'Not sure', name: 'Not sure yet', where: 'Not mapped yet' };
const zoneMap = Object.fromEntries(STORE.zones.map((z) => [z.id, z]));
const zoneOf = (id) => zoneMap[id] || UNKNOWN_ZONE;

const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  logo: '<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#1d2127"/><path d="M9 25V12.5h12" fill="none" stroke="#ffd23f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 8l4.5 4.5-4.5 4.5" fill="none" stroke="#ffd23f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="25" r="2.6" fill="#fff"/></svg>',
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (sel) => document.querySelector(sel);

function fixOrder(o) {
  const ids = STORE.zones.map((z) => z.id);
  const out = Array.isArray(o) ? o.filter((id) => ids.includes(id)) : [];
  for (const id of ids) if (!out.includes(id)) out.push(id);
  return out;
}

const S = {
  view: 'shop',
  sheet: null,
  resetArmed: false,
  trip: load(K.trip, null),
  learned: load(K.learned, {}) || {},
  order: fixOrder(load(K.order, null)),
  history: load(K.history, []) || [],
  prefs: load(K.prefs, { momPhone: '' }) || { momPhone: '' },
  draft: load(K.draft, '') || '',
};

const ctx = () => ({ store: STORE, learned: S.learned, order: S.order });
function makeTrip(text, sample) {
  const trip = buildTrip(parseList(text), ctx());
  trip.sample = !!sample;
  return trip;
}
if (!S.trip || !Array.isArray(S.trip.items)) S.trip = makeTrip(SAMPLE, true);

function persist() {
  save(K.trip, S.trip);
  save(K.learned, S.learned);
  save(K.order, S.order);
  save(K.history, S.history);
  save(K.prefs, S.prefs);
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

const find = (id) => S.trip.items.find((i) => i.id === id);

function stamp() {
  const now = Date.now();
  if (!S.trip.firstAt) S.trip.firstAt = now;
  S.trip.lastAt = now;
}

function checkDone() {
  const t = S.trip;
  const left = t.items.some((i) => i.status === 'todo');
  if (left) {
    t.finishedAt = null;
    return;
  }
  if (!t.finishedAt) {
    t.finishedAt = Date.now();
    S.view = 'done';
    if (!t.sample && !t.logged && t.items.length) {
      const st = tripStats(t);
      S.history.unshift({ at: t.finishedAt, n: st.n, got: st.got, missing: st.missing, minutes: st.minutes });
      S.history = S.history.slice(0, 30);
      t.logged = true;
    }
  }
}

/* ---------- views ---------- */

function header() {
  const on = (v) => (S.view === v ? ' on' : '');
  return `<header class="bar"><div class="wrap bar-in">
    <button class="brand" data-a="go" data-v="shop" aria-label="Back to the list">${ICON.logo}<span><b>Next Aisle</b><small>${esc(STORE.name)}</small></span></button>
    <nav aria-label="Main"><button class="nav${on('paste')}" data-a="go" data-v="paste">New list</button><button class="nav${on('settings')}" data-a="go" data-v="settings">Settings</button></nav>
  </div></header>`;
}

function badge(conf) {
  return `<span class="badge ${conf}"><i class="d ${conf}"></i>${CONF[conf]}</span>`;
}

function whereText(it) {
  if (it.conf === 'unknown') return 'Not mapped yet';
  return it.shelf || zoneOf(it.zone).where;
}

function routeStrip(groups, cur) {
  const lis = groups.map((g) => {
    const z = zoneOf(g.zoneId);
    const left = g.items.filter((i) => i.status === 'todo').length;
    const st = cur && cur.zone === g.zoneId ? 'now' : left === 0 ? 'done' : 'todo';
    return `<li class="st ${st}"${st === 'now' ? ' aria-current="step"' : ''}><span class="dot">${st === 'done' ? ICON.check : ''}</span><span class="lbl">${esc(z.short)}</span><span class="ct">${g.items.length - left}/${g.items.length}</span></li>`;
  });
  return `<nav class="route" aria-label="Your route through the store"><ol class="stations">${lis.join('')}</ol></nav>`;
}

function nextCard(cur, groups) {
  const z = zoneOf(cur.zone);
  const stop = groups.findIndex((g) => g.zoneId === cur.zone) + 1;
  const q = qtyLabel(cur);
  const unknown = cur.conf === 'unknown';
  const where = unknown
    ? 'I haven’t mapped this one yet. When you spot it, tap “Found it here” and I’ll remember the spot for next week.'
    : whereText(cur);
  return `<section class="next" aria-live="polite" aria-label="Next item">
    <div class="hang"><h2 class="sign">${esc(z.name)}</h2></div>
    <article class="tag">
      <div class="tag-top"><span>Stop ${stop} of ${groups.length}</span>${badge(cur.conf)}</div>
      <h1 class="item">${q ? `<span class="qty">${esc(q)}</span>` : ''}${esc(cur.name)}</h1>
      ${cur.note ? `<p class="note"><b>Mom’s note:</b> ${esc(cur.note)}</p>` : ''}
      <p class="where">${ICON.pin}<span>${esc(where)}</span></p>
      ${cur.alt ? `<p class="alt">${esc(cur.alt)}</p>` : ''}
    </article>
    <div class="acts">
      ${unknown
        ? `<button class="btn go" data-a="teach" data-id="${cur.id}" data-mode="found">Found it here</button>`
        : `<button class="btn go" data-a="got" data-id="${cur.id}">${ICON.check}Got it</button>`}
      <button class="btn ghost" data-a="miss" data-id="${cur.id}">Can’t find it</button>
    </div>
    <div class="acts2">
      ${unknown ? '<span></span>' : `<button class="lnk" data-a="teach" data-id="${cur.id}" data-mode="found">It was somewhere else</button>`}
      <button class="lnk" data-a="later" data-id="${cur.id}">Come back to it</button>
    </div>
  </section>`;
}

function finCard(st) {
  return `<section class="next fin">
    <div class="hang"><h2 class="sign">Self-checkout</h2></div>
    <article class="tag">
      <h1 class="item">That’s the whole list</h1>
      <p>${st.got} in the cart${st.missing ? `, ${st.missing} couldn’t find` : ''}.</p>
    </article>
    <div class="row-btns"><button class="btn go wide" data-a="go" data-v="done">Summary and text to Mom</button></div>
  </section>`;
}

function row(it, cur) {
  const q = qtyLabel(it);
  const mark = it.status === 'got' ? ICON.check : it.status === 'missing' ? ICON.x : '';
  const label = it.status === 'todo' ? `Mark ${it.name} as in the cart` : `Put ${it.name} back on the list`;
  return `<li class="row ${it.status}${cur && cur.id === it.id ? ' cur' : ''}">
    <button class="chk" data-a="toggle" data-id="${it.id}" aria-label="${esc(label)}"><span>${mark}</span></button>
    <button class="row-main" data-a="open" data-id="${it.id}"><span class="nm">${q ? `<b>${esc(q)}</b>` : ''}${esc(it.name)}</span><span class="wh">${esc(whereText(it))}</span></button>
    <i class="d ${it.conf}" title="${CONF[it.conf]}"></i>
  </li>`;
}

function viewShop() {
  const t = S.trip;
  const st = tripStats(t);
  const cur = nextItem(t);
  const groups = groupByZone(t);
  const mins = t.firstAt ? Math.max(1, Math.round((Date.now() - t.firstAt) / 60000)) : null;
  const banner = t.sample
    ? `<p class="sample">This is Mom’s Dec 5 list as an example. <button class="lnk" data-a="go" data-v="paste">Paste this week’s list</button></p>`
    : '';
  const list = groups
    .map((g) => `<div class="grp"><h3 class="mini">${esc(zoneOf(g.zoneId).name)}</h3><ul>${g.items.map((it) => row(it, cur)).join('')}</ul></div>`)
    .join('');
  return `<main class="wrap shop">
    <div class="left">
      ${banner}
      <div class="prog"><span><b>${st.done}</b> of ${st.n} done</span><span>${t.finishedAt && st.minutes ? `${st.minutes} min` : mins && !t.finishedAt ? `${mins} min in` : 'Not started'}</span></div>
      <div class="pbar"><i style="width:${st.n ? Math.round((st.done / st.n) * 100) : 0}%"></i></div>
      ${routeStrip(groups, cur)}
      ${cur ? nextCard(cur, groups) : finCard(st)}
    </div>
    <section class="list" aria-label="Whole list">
      <div class="list-h"><h2>Whole list</h2>
        <p class="legend"><span><i class="d photo"></i>Your photos</span><span><i class="d guess"></i>Best guess</span><span><i class="d learned"></i>You saved</span><span><i class="d unknown"></i>Not mapped</span></p>
      </div>
      ${list || '<p class="muted">The list is empty. Tap New list to paste one.</p>'}
    </section>
  </main>`;
}

function viewPaste() {
  const clip = !!(navigator.clipboard && navigator.clipboard.readText);
  return `<main class="wrap page">
    <h1>Paste Mom’s list</h1>
    <p class="lead">Copy her text, paste it here, and it comes back in walking order for the ${esc(STORE.name)}, with the shelf for each item.</p>
    <div class="paste-grid">
      <div>
        <label class="field" for="listInput">Mom’s list</label>
        <textarea id="listInput" class="inp" rows="11" spellcheck="false" autocapitalize="sentences" placeholder="Salad bag&#10;Bananas green 7&#10;Milk 2 gallons&#10;Coconut milk">${esc(S.draft)}</textarea>
        <div class="row-btns">
          ${clip ? '<button class="btn ghost sm" data-a="pasteClip">Paste from clipboard</button>' : ''}
          <button class="btn ghost sm" data-a="sample">Use Mom’s Dec 5 list</button>
          <button class="btn ghost sm" data-a="clear">Clear</button>
        </div>
        <button class="btn go wide" data-a="build">Make my route</button>
      </div>
      <div id="preview" class="pv" aria-live="polite"></div>
    </div>
  </main>`;
}

function renderPreview() {
  const box = $('#preview');
  const ta = $('#listInput');
  if (!box || !ta) return;
  const parsed = parseList(ta.value);
  if (!parsed.length) {
    box.innerHTML = '<p class="empty">Your route shows up here as you paste. One item per line works best, and quantities like “Milk 2 gallons” or “6 bananas” are picked up.</p>';
    return;
  }
  const trip = sortTrip({ items: parsed.map((p, idx) => ({ ...p, idx, ...resolveItem(p, STORE, S.learned) })) }, S.order);
  const c = { photo: 0, guess: 0, learned: 0, unknown: 0 };
  trip.items.forEach((i) => c[i.conf]++);
  const parts = [
    c.photo && `${c.photo} from your photos`,
    c.learned && `${c.learned} you saved`,
    c.guess && `${c.guess} best guess`,
    c.unknown && `${c.unknown} not mapped`,
  ].filter(Boolean);
  box.innerHTML = `<p class="pv-h"><b>${trip.items.length} items</b> · ${parts.join(' · ')}</p>
    <ol>${trip.items.map((i) => {
      const q = qtyLabel(i);
      return `<li><span>${q ? `<b>${esc(q)}</b> ` : ''}${esc(i.name)}</span><span class="z"><i class="d ${i.conf}"></i>${esc(zoneOf(i.zone).short)}</span></li>`;
    }).join('')}</ol>`;
}

function viewSettings() {
  const own = Object.entries(S.learned).filter(([k]) => !k.startsWith('item:'));
  const zones = S.order.map((id, i) => {
    const z = zoneOf(id);
    return `<li><span><b>${i + 1}. ${esc(z.name)}</b><small>${esc(z.where)}</small></span><span class="zb">
      <button class="ib" data-a="zup" data-z="${id}" aria-label="Move ${esc(z.name)} earlier"${i === 0 ? ' disabled' : ''}>${ICON.up}</button>
      <button class="ib" data-a="zdown" data-z="${id}" aria-label="Move ${esc(z.name)} later"${i === S.order.length - 1 ? ' disabled' : ''}>${ICON.down}</button></span></li>`;
  }).join('');
  const spots = own.length
    ? `<ul class="slist">${own.map(([k, v]) => `<li><span><b>${esc(v.label || k)}</b><small>${esc(zoneOf(v.zone).name)}${v.shelf ? ' · ' + esc(v.shelf) : ''}</small></span><button class="btn ghost sm" data-a="forget" data-k="${esc(k)}">Forget</button></li>`).join('')}</ul>`
    : '<p class="muted">None yet. When you tell the app where something is, it shows up here and gets used every week after.</p>';
  const trips = S.history.length
    ? `<ul class="slist">${S.history.map((h) => `<li><span><b>${new Date(h.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b><small>${h.got} of ${h.n} found${h.missing ? ` · ${h.missing} missing` : ''}</small></span><span>${h.minutes ? `${h.minutes} min` : ''}</span></li>`).join('')}</ul>`
    : '<p class="muted">Finished trips show up here with how long they took, so you can see if the app is saving you time.</p>';
  const seen = STORE.items.filter((i) => i.seen).length;
  return `<main class="wrap page">
    <h1>Settings</h1>
    ${persistent ? '' : '<p class="sample">This browser isn’t letting the app save. Saved spots last until you close the page.</p>'}
    <div class="cards">
      <section class="card"><h2>Walking order</h2>
        <p class="muted">Worked out from your photos. Move sections to match the way you actually walk the store; the current list re-sorts right away.</p>
        <ol class="zlist">${zones}</ol>
      </section>
      <div>
        <section class="card"><h2>Spots you’ve saved</h2>${spots}</section>
        <section class="card"><h2>Texting Mom</h2>
          <label class="field" for="momPhone">Mom’s phone number (optional)</label>
          <input id="momPhone" class="inp" type="tel" inputmode="tel" autocomplete="off" value="${esc(S.prefs.momPhone)}" placeholder="Leave blank to pick her in Messages">
          <p class="muted">Only kept on this phone. Used for the “Open in Messages” button.</p>
        </section>
        <section class="card"><h2>Trips</h2>${trips}</section>
        <section class="card"><h2>Backup</h2>
          <p class="muted">Saved spots live in this browser. Copy a backup to keep somewhere safe or move to a new phone.</p>
          <div class="row-btns"><button class="btn ghost sm" data-a="copyBackup">Copy backup</button></div>
          <label class="field" for="restoreBox">Restore from a backup</label>
          <textarea id="restoreBox" class="inp" rows="3" placeholder="Paste a backup here"></textarea>
          <div class="row-btns"><button class="btn ghost sm" data-a="restore">Restore</button></div>
        </section>
        <section class="card"><h2>Start over</h2>
          <p class="muted">Erases saved spots, trips and the walking order on this phone.</p>
          <button class="btn ghost sm danger" data-a="reset">${S.resetArmed ? 'Tap again to erase everything' : 'Erase saved data'}</button>
        </section>
      </div>
    </div>
    <p class="about">Store map: ${STORE.items.length} items in ${STORE.zones.length} sections, built from your photo walk-through on Dec 5, 2026. ${seen} spots are confirmed in the photos; the rest are best guesses until you find them.</p>
  </main>`;
}

function momMessage(st, missing) {
  if (!missing.length) return 'Hi Mom, I got everything on the list. Heading home now!';
  return `Hi Mom, ALDI didn’t have: ${missing.map((m) => m.name).join(', ')}. Want me to get anything else instead?`;
}
function smsHref(msg) {
  const num = (S.prefs.momPhone || '').replace(/[^\d+]/g, '');
  return `sms:${num}?&body=${encodeURIComponent(msg)}`;
}

function viewDone() {
  const t = S.trip;
  const st = tripStats(t);
  const missing = t.items.filter((i) => i.status === 'missing');
  const got = t.items.filter((i) => i.status === 'got');
  const saved = Object.entries(S.learned).filter(([k, v]) => !k.startsWith('item:') && v.at >= t.createdAt).length;
  const msg = momMessage(st, missing);
  const date = new Date(t.finishedAt || Date.now()).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  return `<main class="wrap page">
    <div class="done-wrap">
      <section class="receipt" aria-label="Trip summary">
        <h1>Ready for checkout</h1>
        <p class="sub">${esc(date)}${st.minutes ? ` · ${st.minutes} min in the store` : ''}</p>
        <div class="tot"><div><b>${st.got}</b><span>in the cart</span></div><div><b>${st.missing}</b><span>couldn’t find</span></div><div><b>${saved}</b><span>new ${saved === 1 ? 'spot' : 'spots'} saved</span></div></div>
        ${missing.length
          ? `<h2>Couldn’t find</h2><ul class="lines">${missing.map((m) => `<li><span>${esc(m.name)}</span><span class="muted">${esc(zoneOf(m.zone).short)}</span></li>`).join('')}</ul>`
          : '<p class="allgood">Everything on Mom’s list is in the cart.</p>'}
        <h2>Text Mom</h2>
        <label class="sr" for="momMsg">Message to Mom</label>
        <textarea id="momMsg" class="inp" rows="4">${esc(msg)}</textarea>
        <div class="row-btns"><a class="btn go" id="smsLink" href="${esc(smsHref(msg))}">Open in Messages</a><button class="btn ghost" data-a="copyMsg">Copy message</button></div>
        <p class="muted">If Messages doesn’t open, copy the message and paste it into your chat with Mom.</p>
      </section>
      <section>
        <h2 class="field" style="font-size:20px">In the cart</h2>
        <ul class="lines">${got.map((g) => `<li><span>${qtyLabel(g) ? `<b>${esc(qtyLabel(g))}</b> ` : ''}${esc(g.name)}</span><span class="muted">${esc(zoneOf(g.zone).short)}</span></li>`).join('') || '<li class="muted">Nothing checked off.</li>'}</ul>
        <div class="row-btns"><button class="btn ghost sm" data-a="go" data-v="shop">Back to the list</button><button class="btn go sm" data-a="go" data-v="paste">Start a new list</button></div>
      </section>
    </div>
  </main>`;
}

function sheet() {
  if (!S.sheet) return '';
  const it = find(S.sheet.id);
  if (!it) return '';
  if (S.sheet.type === 'teach') {
    const opts = S.order.map((id) => {
      const z = zoneOf(id);
      return `<label class="zopt"><input type="radio" name="zone" value="${id}"${it.zone === id ? ' checked' : ''}><span><b>${esc(z.name)}</b><small>${esc(z.where)}</small></span></label>`;
    }).join('');
    const found = S.sheet.mode === 'found';
    return `<div class="scrim" data-a="close"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">
        <div class="grab"></div>
        <h2 id="shT">Where is “${esc(it.name)}”?</h2>
        <p class="muted">Pick the section. The app remembers it for every list after this one.</p>
        <div class="zopts" role="radiogroup" aria-label="Sections">${opts}</div>
        <label class="field" for="shelfNote">Shelf note (optional)</label>
        <input id="shelfNote" class="inp" type="text" autocomplete="off" placeholder="Top shelf, next to the peanut butter" value="${it.conf === 'learned' ? esc(it.shelf) : ''}">
        <div class="stackb"><button class="btn go" data-a="saveTeach" data-id="${it.id}" data-mode="${found ? 'found' : 'move'}">${found ? 'Save spot and check it off' : 'Save spot'}</button><button class="lnk" data-a="close">Cancel</button></div>
      </div>`;
  }
  const z = zoneOf(it.zone);
  return `<div class="scrim" data-a="close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">
      <div class="grab"></div>
      <h2 id="shT">${qtyLabel(it) ? esc(qtyLabel(it)) + ' ' : ''}${esc(it.name)}</h2>
      <p>${badge(it.conf)}</p>
      <p><b>${esc(z.name)}.</b> ${esc(it.conf === 'unknown' ? 'Not mapped yet.' : whereText(it))}</p>
      ${it.note ? `<p class="note"><b>Mom’s note:</b> ${esc(it.note)}</p>` : ''}
      <div class="stackb">
        ${it.status === 'todo' ? `<button class="btn go" data-a="makeNext" data-id="${it.id}">Go to this one next</button>` : `<button class="btn ghost" data-a="toggle" data-id="${it.id}">Put back on the list</button>`}
        <button class="btn ghost" data-a="teach" data-id="${it.id}" data-mode="move">Change where it is</button>
        <button class="btn ghost danger" data-a="removeItem" data-id="${it.id}">Remove from this list</button>
        <button class="lnk" data-a="close">Close</button>
      </div>
    </div>`;
}

let lastView = null;
function render() {
  const app = $('#app');
  const body = S.view === 'paste' ? viewPaste() : S.view === 'settings' ? viewSettings() : S.view === 'done' ? viewDone() : viewShop();
  app.innerHTML = header() + body + sheet();
  if (S.view === 'paste') renderPreview();
  const now = app.querySelector('.st.now') || app.querySelector('.st.todo');
  if (now && now.scrollIntoView) {
    const strip = now.parentElement;
    strip.scrollLeft = Math.max(0, now.offsetLeft - strip.clientWidth / 2 + now.clientWidth / 2);
  }
  if (S.sheet) {
    const first = app.querySelector('.sheet input:checked, .sheet .btn');
    if (first) first.focus({ preventScroll: true });
  }
  if (lastView !== S.view) window.scrollTo(0, 0);
  lastView = S.view;
}

function commit() {
  persist();
  render();
}

/* ---------- actions ---------- */

function setStatus(id, status) {
  const it = find(id);
  if (!it) return;
  it.status = status;
  it.later = false;
  if (S.trip.focus === id) S.trip.focus = null;
  S.sheet = null;
  stamp();
  checkDone();
  commit();
}

function moveZone(id, dir) {
  const i = S.order.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= S.order.length) return;
  [S.order[i], S.order[j]] = [S.order[j], S.order[i]];
  sortTrip(S.trip, S.order);
  commit();
  const btn = document.querySelector(`[data-a="${dir < 0 ? 'zup' : 'zdown'}"][data-z="${id}"]`);
  if (btn && !btn.disabled) btn.focus({ preventScroll: true });
}

async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    toast(ok ? okMsg : 'Couldn’t copy. Press and hold the text to copy it.');
  }
}

const A = {
  go(el) {
    S.view = el.dataset.v;
    S.sheet = null;
    S.resetArmed = false;
    render();
  },
  got: (el) => setStatus(el.dataset.id, 'got'),
  miss(el) {
    setStatus(el.dataset.id, 'missing');
    toast('Marked as missing. It goes in the text to Mom at the end.');
  },
  later(el) {
    const it = find(el.dataset.id);
    if (!it) return;
    it.later = true;
    if (S.trip.focus === it.id) S.trip.focus = null;
    commit();
  },
  toggle(el) {
    const it = find(el.dataset.id);
    if (!it) return;
    it.status = it.status === 'todo' ? 'got' : 'todo';
    it.later = false;
    S.sheet = null;
    stamp();
    const before = S.view;
    checkDone();
    if (before === 'shop' && S.view === 'done') S.view = 'shop'; // ticking the last box in the list keeps you on the list
    commit();
  },
  open(el) {
    S.sheet = { type: 'item', id: el.dataset.id };
    render();
  },
  teach(el) {
    S.sheet = { type: 'teach', id: el.dataset.id, mode: el.dataset.mode || 'move' };
    render();
  },
  close() {
    S.sheet = null;
    render();
  },
  saveTeach(el) {
    const it = find(el.dataset.id);
    const picked = document.querySelector('.sheet input[name="zone"]:checked');
    if (!it) return;
    if (!picked) {
      toast('Pick a section first.');
      return;
    }
    const shelf = ($('#shelfNote')?.value || '').trim();
    const entry = { zone: picked.value, shelf, label: it.name, at: Date.now(), catalogId: it.catalogId || null };
    S.learned[learnKey(it.name)] = entry;
    if (it.catalogId) S.learned['item:' + it.catalogId] = entry;
    refreshTrip(S.trip, ctx());
    if (el.dataset.mode === 'found') {
      const fresh = find(it.id);
      if (fresh) {
        fresh.status = 'got';
        fresh.later = false;
      }
      stamp();
      checkDone();
    }
    S.sheet = null;
    commit();
    toast(`Saved. “${it.name}” is in ${zoneOf(entry.zone).name} from now on.`);
  },
  makeNext(el) {
    S.trip.focus = el.dataset.id;
    S.sheet = null;
    commit();
  },
  removeItem(el) {
    S.trip.items = S.trip.items.filter((i) => i.id !== el.dataset.id);
    S.sheet = null;
    commit();
  },
  build() {
    const text = $('#listInput').value;
    if (!parseList(text).length) {
      toast('Paste or type at least one item.');
      return;
    }
    S.trip = makeTrip(text, false);
    S.draft = '';
    remove(K.draft);
    S.view = 'shop';
    commit();
  },
  sample() {
    $('#listInput').value = SAMPLE;
    onDraft();
  },
  clear() {
    $('#listInput').value = '';
    onDraft();
    $('#listInput').focus();
  },
  async pasteClip() {
    try {
      const text = await navigator.clipboard.readText();
      $('#listInput').value = text;
      onDraft();
    } catch {
      $('#listInput').focus();
      toast('Tap the box, then press and hold and choose Paste.');
    }
  },
  zup: (el) => moveZone(el.dataset.z, -1),
  zdown: (el) => moveZone(el.dataset.z, 1),
  forget(el) {
    const k = el.dataset.k;
    const entry = S.learned[k];
    delete S.learned[k];
    if (entry && entry.catalogId) delete S.learned['item:' + entry.catalogId];
    refreshTrip(S.trip, ctx());
    commit();
  },
  copyMsg() {
    copyText($('#momMsg').value, 'Message copied.');
  },
  copyBackup() {
    const data = { app: 'next-aisle', v: 1, store: STORE.id, learned: S.learned, order: S.order, history: S.history, prefs: S.prefs };
    copyText(JSON.stringify(data), 'Backup copied. Paste it into Notes to keep it safe.');
  },
  restore() {
    const raw = ($('#restoreBox')?.value || '').trim();
    try {
      const d = JSON.parse(raw);
      if (!d || d.app !== 'next-aisle' || typeof d.learned !== 'object') throw new Error('bad');
      S.learned = d.learned || {};
      S.order = fixOrder(d.order);
      S.history = Array.isArray(d.history) ? d.history : [];
      S.prefs = { momPhone: '', ...(d.prefs || {}) };
      refreshTrip(S.trip, ctx());
      commit();
      toast('Backup restored.');
    } catch {
      toast('That doesn’t look like a Next Aisle backup.');
    }
  },
  reset() {
    if (!S.resetArmed) {
      S.resetArmed = true;
      render();
      return;
    }
    S.resetArmed = false;
    S.learned = {};
    S.history = [];
    S.prefs = { momPhone: '' };
    S.order = fixOrder(null);
    S.trip = makeTrip(SAMPLE, true);
    commit();
    toast('Everything erased.');
  },
};

function onDraft() {
  const ta = $('#listInput');
  if (!ta) return;
  S.draft = ta.value;
  save(K.draft, S.draft);
  renderPreview();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (!fn) return;
  e.preventDefault();
  fn(el, e);
});

let draftTimer;
document.addEventListener('input', (e) => {
  if (e.target.id === 'listInput') {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(onDraft, 120);
  } else if (e.target.id === 'momMsg') {
    const a = $('#smsLink');
    if (a) a.href = smsHref(e.target.value);
  } else if (e.target.id === 'momPhone') {
    S.prefs.momPhone = e.target.value.trim();
    save(K.prefs, S.prefs);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.sheet) {
    S.sheet = null;
    render();
  }
});

render();

// Offline support for the installed app. Skipped in the single-file build and inside embedded viewers.
try {
  const embedded = window.self !== window.top;
  if (typeof __SINGLE_FILE__ === 'undefined' && !embedded && 'serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
} catch {
  /* cross-origin frame: no service worker */
}
