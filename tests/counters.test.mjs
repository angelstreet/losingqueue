import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTERS, counterPenalty, netCounter } from '../lib/counters.mjs';

// Static-data-only tests for the champion lane-counter matrix: no network, no Riot API, no
// mutation. COUNTERS is a constant exported from lib/counters.mjs; every assertion below runs
// against that in-memory table.

test('COUNTERS is a non-empty table of non-empty string lists', () => {
  const entries = Object.entries(COUNTERS);
  assert.ok(entries.length > 100, `expected >100 champions, got ${entries.length}`);
  for (const [champ, list] of entries) {
    assert.equal(typeof champ, 'string');
    assert.ok(champ.length > 0);
    assert.ok(Array.isArray(list), `${champ} should map to an array`);
    assert.ok(list.length > 0, `${champ} should have at least one counter`);
    for (const c of list) {
      assert.equal(typeof c, 'string');
      assert.ok(c.length > 0, `${champ} has an empty counter entry`);
    }
  }
});

test('COUNTERS has no duplicate counters within any champion list', () => {
  for (const [champ, list] of Object.entries(COUNTERS)) {
    assert.equal(new Set(list).size, list.length, `${champ} lists a counter twice`);
  }
});

test('every listed counter is itself a key in COUNTERS (closed champion set)', () => {
  const missing = [];
  for (const [champ, list] of Object.entries(COUNTERS)) {
    for (const c of list) {
      if (!(c in COUNTERS)) missing.push(`${champ} -> ${c}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('COUNTERS uses internal match-v5 champion names, not display names', () => {
  // The comment at the top of lib/counters.mjs lists the internal-name mapping. Spot-check a
  // few of those champions are present under their internal names.
  for (const internal of ['MonkeyKing', 'Kaisa', 'DrMundo', 'JarvanIV', 'KogMaw', 'KSante', 'Chogath', 'Renata']) {
    assert.ok(internal in COUNTERS, `${internal} should be a key`);
  }
  assert.ok(COUNTERS.MonkeyKing.includes('Jayce'));
  assert.ok(COUNTERS.Kaisa.includes('Draven'));
  assert.ok(COUNTERS.DrMundo.includes('Vayne'));
  assert.ok(COUNTERS.JarvanIV.includes('Olaf'));
});

test('COUNTERS contains no mutual (bidirectional) pairs', () => {
  const mutual = [];
  for (const [champ, list] of Object.entries(COUNTERS)) {
    for (const c of list) {
      if (COUNTERS[c]?.includes(champ)) mutual.push(`${champ} <-> ${c}`);
    }
  }
  assert.deepEqual(mutual, [], 'a matchup should only list one direction');
});

test('counterPenalty returns 8 for a listed counter and 0 otherwise', () => {
  assert.equal(counterPenalty('Aatrox', 'Vayne'), 8);
  assert.equal(counterPenalty('Aatrox', 'Fiora'), 8);
  assert.equal(counterPenalty('Ahri', 'Yasuo'), 8);
  assert.equal(counterPenalty('Akali', 'Galio'), 8);

  // Reverse direction of a one-way pair is not penalised.
  assert.equal(counterPenalty('Vayne', 'Aatrox'), 0);
  // Same champion is not a counter.
  assert.equal(counterPenalty('Aatrox', 'Aatrox'), 0);
  // Unrelated champions.
  assert.equal(counterPenalty('Aatrox', 'Ahri'), 0);
  assert.equal(counterPenalty('Quinn', 'Draven'), 0);
});

test('counterPenalty is case-sensitive and tolerates unknown/absent champions', () => {
  assert.equal(counterPenalty('Aatrox', 'vayne'), 0);
  assert.equal(counterPenalty('aatrox', 'Vayne'), 0);
  assert.equal(counterPenalty('UnknownChamp', 'Vayne'), 0);
  assert.equal(counterPenalty('Aatrox', 'UnknownChamp'), 0);
  assert.equal(counterPenalty(undefined, 'Vayne'), 0);
  assert.equal(counterPenalty('Aatrox', undefined), 0);
});

test('counterPenalty is 8 for every pair actually listed in COUNTERS', () => {
  for (const [champ, list] of Object.entries(COUNTERS)) {
    for (const c of list) {
      assert.equal(counterPenalty(champ, c), 8, `${c} should counter ${champ}`);
    }
  }
});

test('netCounter returns the countered champion for every listed pair, independent of argument order', () => {
  for (const [champ, list] of Object.entries(COUNTERS)) {
    for (const c of list) {
      assert.equal(netCounter(champ, c), champ);
      assert.equal(netCounter(c, champ), champ);
    }
  }
});

test('netCounter returns null when neither side counters the other or both do', () => {
  assert.equal(netCounter('Aatrox', 'Ahri'), null);
  assert.equal(netCounter('Ahri', 'Aatrox'), null);
  assert.equal(netCounter('Aatrox', 'Aatrox'), null);
  assert.equal(netCounter('UnknownChamp', 'UnknownChamp'), null);
  assert.equal(netCounter('UnknownChamp', 'Aatrox'), null);
  assert.equal(netCounter(undefined, undefined), null);
});

test('netCounter is symmetric and never penalises both sides for every champion pair', () => {
  const champs = Object.keys(COUNTERS);
  for (const a of champs) {
    for (const b of champs) {
      const ab = netCounter(a, b);
      assert.equal(ab, netCounter(b, a), `netCounter not symmetric for ${a}, ${b}`);
      const aP = counterPenalty(a, b) > 0;
      const bP = counterPenalty(b, a) > 0;
      if (aP === bP) {
        assert.equal(ab, null, `${a} vs ${b} should be null`);
      } else {
        assert.equal(ab, aP ? a : b);
        assert.equal(counterPenalty(ab, ab === a ? b : a), 8, 'returned side must actually be countered');
      }
    }
  }
});
