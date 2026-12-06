import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLine, parseList, qtyLabel } from '../src/parse.js';

import { MOM_LIST_1, MOM_LIST_2 } from './fixtures.js';

const pick = ({ name, qty, unit, note }) => ({ name, qty, unit, note });

test('Mom list 1: names, quantities and notes', () => {
  const got = parseList(MOM_LIST_1).map(pick);
  assert.deepEqual(got, [
    { name: 'Coconut milk', qty: null, unit: null, note: '' },
    { name: 'Orange juice', qty: null, unit: null, note: '' },
    { name: 'Bananas', qty: 6, unit: null, note: 'green or less ripe' },
    { name: 'Salad bag', qty: null, unit: null, note: '' },
    { name: 'Tomatoes', qty: 8, unit: null, note: '' },
    { name: 'Plain yogurt', qty: null, unit: null, note: '' },
    { name: 'Cream cheese', qty: 3, unit: null, note: '' },
    { name: 'Whip cream', qty: 2, unit: null, note: '' },
    { name: 'Condensed milk', qty: null, unit: null, note: '' },
  ]);
});

test('Mom list 2: trailing numbers and units', () => {
  const got = parseList(MOM_LIST_2).map(pick);
  assert.equal(got.length, 11);
  assert.deepEqual(got[1], { name: 'Bananas green', qty: 7, unit: null, note: '' });
  assert.deepEqual(got[3], { name: 'Milk', qty: 2, unit: 'gallons', note: '' });
  assert.equal(got[6].name, 'Chewy chocolate chip cookie store brand');
});

test('bullets, checkboxes and numbering are dropped', () => {
  assert.equal(parseLine('- eggs').name, 'Eggs');
  assert.equal(parseLine('• bread').name, 'Bread');
  assert.equal(parseLine('1. rice').name, 'Rice');
  assert.equal(parseLine('☐ napkins').name, 'Napkins');
  assert.equal(parseLine('[ ] stevia').name, 'Stevia');
});

test('quantity formats', () => {
  assert.deepEqual(pick(parseLine('2x paper towels')), { name: 'Paper towels', qty: 2, unit: null, note: '' });
  assert.deepEqual(pick(parseLine('milk x2')), { name: 'Milk', qty: 2, unit: null, note: '' });
  assert.deepEqual(pick(parseLine('a dozen eggs')), { name: 'Eggs', qty: 1, unit: 'dozen', note: '' });
  assert.deepEqual(pick(parseLine('two bags of salad')), { name: 'Salad', qty: 2, unit: 'bags', note: '' });
  assert.deepEqual(pick(parseLine('3 cans coconut milk')), { name: 'Coconut milk', qty: 3, unit: 'cans', note: '' });
});

test('numbers that belong to the name stay in the name', () => {
  assert.equal(parseLine('2% milk').name, '2% milk');
  assert.equal(parseLine('Diapers size 4').name, 'Diapers size 4');
  assert.equal(parseLine('Diapers size 4').qty, null);
});

test('a unit word with nothing after it is the item, not a unit', () => {
  assert.equal(parseLine('6 rolls').name, 'Rolls');
  assert.equal(parseLine('6 rolls').qty, 6);
});

test('chit-chat and headers are skipped', () => {
  assert.equal(parseLine('Thanks!'), null);
  assert.equal(parseLine('Love you'), null);
  assert.equal(parseLine('ALDI list:'), null);
  assert.equal(parseLine('“'), null);
  assert.equal(parseLine('🍌'), null);
});

test('one comma-separated line becomes several items', () => {
  assert.deepEqual(parseList('milk, eggs, bread').map((i) => i.name), ['Milk', 'Eggs', 'Bread']);
});

test('dash notes', () => {
  assert.deepEqual(pick(parseLine('Bananas - the green ones')), { name: 'Bananas', qty: null, unit: null, note: 'the green ones' });
});

test('qty labels', () => {
  assert.equal(qtyLabel({ qty: 7, unit: null }), '×7');
  assert.equal(qtyLabel({ qty: 2, unit: 'gallons' }), '2 gallons');
  assert.equal(qtyLabel({ qty: null, unit: null }), '');
});
