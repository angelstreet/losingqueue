import test from 'node:test';
import assert from 'node:assert/strict';
import { counterPenalty, netCounter } from '../lib/counters.mjs';

// Regression tests for champion names that collide with Object.prototype keys. COUNTERS is a
// plain object, so an unguarded lookup would return inherited Object.prototype values for these
// names instead of treating them as unknown champions. Static data only.

const PROTOTYPE_KEYS = ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf'];

test('real champions still behave normally', () => {
  assert.equal(counterPenalty('Aatrox', 'Vayne'), 8);
  assert.equal(counterPenalty('Vayne', 'Aatrox'), 0);
  assert.equal(counterPenalty('Ahri', 'Yasuo'), 8);
  assert.equal(netCounter('Aatrox', 'Vayne'), 'Aatrox');
  assert.equal(netCounter('Vayne', 'Aatrox'), 'Aatrox');
  assert.equal(netCounter('Aatrox', 'Ahri'), null);
});

test('an ordinary unknown champion is neutral (the behaviour prototype keys should match)', () => {
  assert.equal(counterPenalty('NotAChampion', 'Vayne'), 0);
  assert.equal(counterPenalty('Aatrox', 'NotAChampion'), 0);
  assert.equal(netCounter('NotAChampion', 'Aatrox'), null);
  assert.equal(netCounter('Aatrox', 'NotAChampion'), null);
});

for (const key of PROTOTYPE_KEYS) {
  test(`counterPenalty: '${key}' as champ returns 0`, () => {
    assert.equal(counterPenalty(key, 'Vayne'), 0);
  });

  test(`counterPenalty: '${key}' as opponent returns 0`, () => {
    // The real champion's list simply does not contain the name.
    assert.equal(counterPenalty('Aatrox', key), 0);
  });

  test(`netCounter: '${key}' is neutral in either position`, () => {
    assert.equal(netCounter(key, 'Aatrox'), null);
    assert.equal(netCounter('Aatrox', key), null);
    assert.equal(netCounter(key, key), null);
  });
}
