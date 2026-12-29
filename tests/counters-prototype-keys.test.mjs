import test from 'node:test';
import assert from 'node:assert/strict';
import { counterPenalty, netCounter } from '../lib/counters.mjs';

// Characterization tests for champion names that collide with Object.prototype keys. They record
// what lib/counters.mjs does TODAY, including the bug, so they are expected to fail once it is
// fixed: update the "KNOWN BUG" assertions then. Static data only.
//
// Cause: COUNTERS is a plain object, so COUNTERS['constructor'] (etc.) returns an inherited,
// non-nullish value. `?.` does not short-circuit, and that value has no `.includes` method.

const PROTOTYPE_KEYS = ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf'];
const INCLUDES_TYPE_ERROR = { name: 'TypeError', message: /includes is not a function/ };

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
  test(`counterPenalty: '${key}' as champ throws`, () => {
    // KNOWN BUG: should return 0, like any unknown champion, instead of throwing.
    assert.throws(() => counterPenalty(key, 'Vayne'), INCLUDES_TYPE_ERROR);
  });

  test(`counterPenalty: '${key}' as opponent returns 0`, () => {
    // Correct today: the real champion's list simply does not contain the name.
    assert.equal(counterPenalty('Aatrox', key), 0);
  });

  test(`netCounter: '${key}' throws in either position`, () => {
    // KNOWN BUG: should return null (unknown champion, neither side countered), not throw.
    assert.throws(() => netCounter(key, 'Aatrox'), INCLUDES_TYPE_ERROR);
    // KNOWN BUG: should return null here too; netCounter also looks up the second name's list.
    assert.throws(() => netCounter('Aatrox', key), INCLUDES_TYPE_ERROR);
    // KNOWN BUG: should return null when both names are unknown, not throw.
    assert.throws(() => netCounter(key, key), INCLUDES_TYPE_ERROR);
  });
}
