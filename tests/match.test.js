import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STORE } from '../src/store-frankfort.js';
import { parseList } from '../src/parse.js';
import { matchCatalog, resolveItem, stem, learnKey } from '../src/match.js';
import { buildTrip, nextItem, groupByZone } from '../src/route.js';
import { MOM_LIST_1, MOM_LIST_2 } from './fixtures.js';

const zoneOf = (text, learned = {}) => resolveItem({ name: text }, STORE, learned).zone;
const order = STORE.zones.map((z) => z.id);

test('every catalog item has a known zone and a unique id', () => {
  const ids = new Set();
  const zones = new Set(order);
  for (const it of STORE.items) {
    assert.ok(zones.has(it.zone), `${it.name} has unknown zone ${it.zone}`);
    assert.ok(!ids.has(it.id), `duplicate id ${it.id}`);
    ids.add(it.id);
    assert.ok(it.shelf, `${it.name} needs a shelf hint`);
  }
});

test('stemmer maps singular and plural together', () => {
  for (const [a, b] of [['bananas', 'banana'], ['tomatoes', 'tomato'], ['berries', 'berry'], ['cookies', 'cookie'], ['boxes', 'box'], ['peaches', 'peach']]) {
    assert.equal(stem(a), stem(b), `${a} vs ${b}`);
  }
  assert.equal(stem('hummus'), 'hummus');
});

test('Mom list 1 goes to the right sections', () => {
  const got = parseList(MOM_LIST_1).map((p) => [p.name, zoneOf(p.name)]);
  assert.deepEqual(got, [
    ['Coconut milk', 'dairy'],
    ['Orange juice', 'dairy'],
    ['Bananas', 'produce'],
    ['Salad bag', 'salads'],
    ['Tomatoes', 'produce'],
    ['Plain yogurt', 'dairy'],
    ['Cream cheese', 'butter'],
    ['Whip cream', 'dairy'],
    ['Condensed milk', 'baking'],
  ]);
});

test('Mom list 2 goes to the right sections', () => {
  const got = parseList(MOM_LIST_2).map((p) => zoneOf(p.name));
  assert.deepEqual(got, ['salads', 'produce', 'bakery', 'dairy', 'dairy', 'dairy', 'snacks', 'pantry', 'baking', 'household', 'baking']);
});

test('the most specific alias wins', () => {
  assert.equal(matchCatalog('Gluten free cake mix', STORE).item.name, 'Gluten free cake mix');
  assert.equal(matchCatalog('cake mix', STORE).item.name, 'Cake mix');
  assert.equal(matchCatalog('Honey wheat bread', STORE).item.name, 'Honey wheat bread');
  assert.equal(matchCatalog('Chewy chocolate chip cookie store brand', STORE).item.name, 'Chewy chocolate chip cookies');
  assert.equal(matchCatalog('chocolate chip cookies', STORE).item.name, 'Cookies');
  assert.equal(matchCatalog('chocolate chips', STORE).item.name, 'Chocolate chips');
  assert.equal(matchCatalog('canned coconut milk', STORE).item.name, 'Canned coconut milk');
  assert.equal(matchCatalog('coconut water', STORE).item.name, 'Coconut water');
  assert.equal(matchCatalog('peanut butter', STORE).item.name, 'Peanut butter');
  assert.equal(matchCatalog('lasagna noodles', STORE).item.name, 'Pasta');
  assert.equal(matchCatalog('apple juice', STORE).item.name, 'Juice');
  assert.equal(matchCatalog('rice cakes', STORE).item.name, 'Rice cakes');
});

test('typos and abbreviations still match', () => {
  assert.equal(zoneOf('bananna'), 'produce');
  assert.equal(zoneOf('yoghurt'), 'dairy');
  assert.equal(zoneOf('tomatos'), 'produce');
  assert.equal(zoneOf('brocoli'), 'produce_wall');
  assert.equal(zoneOf('choc chip cookies'), 'snacks');
});

test('nonsense stays unknown', () => {
  assert.equal(resolveItem({ name: 'xyzzy' }, STORE).conf, 'unknown');
  assert.equal(resolveItem({ name: 'birthday card for grandma' }, STORE).conf, 'unknown');
});

test('confidence: photo vs best guess', () => {
  assert.equal(resolveItem({ name: 'Napkins' }, STORE).conf, 'photo');
  assert.equal(resolveItem({ name: 'Milk' }, STORE).conf, 'guess');
});

test('a saved spot beats the catalog, for the same words and for the same item', () => {
  const entry = { zone: 'entry', shelf: 'Right by the cider', catalogId: 'orange-juice' };
  const learned = { [learnKey('Orange juice')]: entry, 'item:orange-juice': entry };
  const r = resolveItem({ name: 'Orange juice' }, STORE, learned);
  assert.equal(r.zone, 'entry');
  assert.equal(r.conf, 'learned');
  // different wording, same catalog item
  assert.equal(resolveItem({ name: 'OJ' }, STORE, learned).zone, 'entry');
});

test('a saved spot catches reworded items, but never a more specific catalog item', () => {
  const learned = {
    [learnKey('Birthday candles')]: { zone: 'baking', shelf: 'Top shelf' },
    [learnKey('Milk')]: { zone: 'entry', shelf: 'By the cider', catalogId: null },
  };
  assert.equal(resolveItem({ name: 'Candles birthday' }, STORE, learned).zone, 'baking');
  assert.equal(resolveItem({ name: 'Milk' }, STORE, learned).zone, 'entry');
  assert.equal(resolveItem({ name: 'Coconut milk' }, STORE, learned).zone, 'dairy');
  assert.equal(resolveItem({ name: 'Condensed milk' }, STORE, learned).zone, 'baking');
});

test('trip comes out in walking order and walks item by item', () => {
  const trip = buildTrip(parseList(MOM_LIST_2), { store: STORE, learned: {}, order });
  const zonesInOrder = groupByZone(trip).map((g) => g.zoneId);
  const idx = zonesInOrder.map((z) => order.indexOf(z));
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b));
  assert.equal(zonesInOrder[0], 'produce');
  assert.equal(zonesInOrder.at(-1), 'baking');

  const first = nextItem(trip);
  first.later = true;
  assert.notEqual(nextItem(trip).id, first.id, '"come back to it" skips ahead');
  for (const it of trip.items) if (it.id !== first.id) it.status = 'got';
  assert.equal(nextItem(trip).id, first.id, 'skipped item comes back at the end');
});

test('changing the walking order re-sorts the trip', () => {
  const custom = ['baking', ...order.filter((z) => z !== 'baking')];
  const trip = buildTrip(parseList(MOM_LIST_2), { store: STORE, learned: {}, order: custom });
  assert.equal(trip.items[0].zone, 'baking');
});
