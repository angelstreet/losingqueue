import test from 'node:test';
import assert from 'node:assert/strict';
import { ROLE_PAIRS } from '../lib/duosynergy.mjs';
import { STATS } from '../lib/champstats.mjs';
import {
  analyzeLive, analyzeMatch, fairness, gaScore, performanceRatings, pStats, queuedDuoCandidates, tierNum, tierStr,
} from '../lib/riot.mjs';

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const DAY = 24 * 60 * 60 * 1000;

function ga(over = {}) {
  return { ga: 50, smurf: false, autofill: false, streak: '1W', ...over };
}

function lobby(patch) {
  const rows = [];
  for (const team of [100, 200]) {
    for (const pos of ROLES) {
      const side = team === 100 ? 'B' : 'R';
      rows.push({ name: `${side}-${pos}`, team, pos, champ: `NoData${side}${pos}`, tierN: 4, ga: ga() });
    }
  }
  patch?.(rows);
  return rows;
}

function at(rows, team, pos) {
  return rows.find(r => r.team === team && r.pos === pos);
}

function prior(over = {}) {
  return { win: true, k: 2, d: 2, a: 2, champId: 1, champ: 'A', pos: 'MIDDLE', start: 0, remake: false, earlySurrender: false, ...over };
}

function current(over = {}) {
  return { champId: 1, pos: 'MIDDLE', start: 10 * DAY, summonerLevel: 200, ...over };
}

function entry(over = {}) {
  return { tier: 'GOLD', rank: 'IV', leaguePoints: 20, wins: 50, losses: 50, ...over };
}

// Empty history, no mastery: comfort 2, role 8, season 3, form 0, perf 0. GA = 13 + rank points.
function baseGa(lobbyAvg, rank = entry(), mastery = 0, dominant = false, cur = current()) {
  return gaScore([], cur, rank, lobbyAvg, mastery, dominant).ga;
}

test('rank versus the lobby uses the documented point bands', () => {
  // Gold IV is tier 3. Bands: >= avg+0.75 → 10, >= avg-0.5 → 7, >= avg-1.5 → 5, else 3. Unranked is 5.
  assert.equal(baseGa(2.25), 23);
  assert.equal(baseGa(2.25 + 1e-9), 20);
  assert.equal(baseGa(3), 20);
  assert.equal(baseGa(3.5), 20);
  assert.equal(baseGa(3.5 + 0.02), 18);
  assert.equal(baseGa(4.5), 18);
  assert.equal(baseGa(4.5 + 0.02), 16);
  assert.equal(baseGa(5, null), 18);
});

test('season winrate bands and the 20-game cutoff', () => {
  const at = (wins, losses) => gaScore([], current(), entry({ wins, losses }), 3, 0, false).ga;
  const neutral = at(25, 25); // 50% → 3
  assert.equal(at(29, 21) - neutral, 2); // 58% → 5
  assert.equal(at(27, 23) - neutral, 1); // 54% → 4
  assert.equal(at(23, 27) - neutral, -1); // 46% → 2
  assert.equal(at(22, 28) - neutral, -2); // 44% → 1
  assert.equal(at(19, 0), at(0, 19)); // under 20 games stays neutral
  assert.equal(at(19, 0), neutral);
  assert.equal(at(20, 0) - at(19, 0), 2); // game 20 unlocks the real winrate
});

test('a 3-game streak moves form by 2 and form never goes negative', () => {
  const score = games => gaScore(games, current({ start: 30 * DAY }), entry(), 3, 0, false).ga;
  const wins = [1, 1, 1, 0, 0].map(win => prior({ win: !!win, start: 20 * DAY }));
  const broken = [1, 1, 0, 0, 1].map(win => prior({ win: !!win, start: 20 * DAY }));
  assert.equal(score(wins) - score(broken), 2);
  const losses = [0, 0, 0, 1, 1].map(win => prior({ win: !!win, start: 20 * DAY }));
  const brokenLoss = [0, 0, 1, 1, 0].map(win => prior({ win: !!win, start: 20 * DAY }));
  assert.equal(score(brokenLoss) - score(losses), 2);
  const wiped = gaScore(
    [0, 0, 0, 0, 0].map(() => prior({ win: false, start: 1 })),
    current({ start: 1 + 20 * DAY }), entry(), 3, 0, false,
  );
  assert.equal(wiped.ga >= 0, true);
  assert.equal(wiped.streak, '5L');
});

test('rust and early-surrender each cost 2 form; tilt is a flag only', () => {
  const games = [1, 1, 0, 0, 1].map((win, i) => prior({ win: !!win, start: (10 - i) * DAY }));
  const now = games[0].start + 15 * DAY;
  const fresh = gaScore(games, current({ start: games[0].start + DAY }), entry(), 3, 0, false);
  const rusty = gaScore(games, current({ start: now }), entry(), 3, 0, false);
  const edge = gaScore(games, current({ start: games[0].start + 14 * DAY }), entry(), 3, 0, false);
  assert.equal(rusty.rusty, true);
  assert.equal(edge.rusty, false);
  assert.equal(fresh.ga - rusty.ga, 2);
  assert.equal(edge.ga, fresh.ga);
  const afkGames = games.map((g, i) => i === 2 ? { ...g, earlySurrender: true } : g);
  const afk = gaScore(afkGames, current({ start: games[0].start + DAY }), entry(), 3, 0, false);
  assert.equal(afk.afkRisk, true);
  assert.equal(fresh.ga - afk.ga, 2);

  const session = [0, 0, 1].map((win, i) => prior({ win: !!win, start: 1000 - i * 60 * 60 * 1000 }));
  const tilted = gaScore(session, current({ start: 1000 }), entry(), 3, 0, false);
  const rested = gaScore(session.map(g => ({ ...g, start: 1000 - 4 * 60 * 60 * 1000 })), current({ start: 1000 }), entry(), 3, 0, false);
  assert.equal(tilted.tilt, true);
  assert.equal(rested.tilt, false);
  assert.equal(tilted.ga, rested.ga);
});

test('role heat, autofill, and the in-role < 2 rule', () => {
  const mids = [0, 1, 2, 3, 4].map(i => prior({ pos: 'MIDDLE', start: i }));
  const home = gaScore(mids, current({ pos: 'MIDDLE' }), entry(), 3, 0, false);
  const filled = gaScore(mids, current({ pos: 'TOP' }), entry(), 3, 0, false);
  assert.equal(home.autofill, false);
  assert.equal(filled.autofill, true);
  assert.equal(home.ga - filled.ga, 12); // role 15 vs 3; autofill itself is not a GA penalty here
  const once = [0, 1, 2, 3].map(i => prior({ pos: 'MIDDLE', start: i })).concat(prior({ pos: 'TOP', start: 5 }));
  const onceOff = gaScore(once, current({ pos: 'TOP' }), entry(), 3, 0, false);
  assert.equal(onceOff.autofill, true); // a single game in the off role is still autofill
  const twice = [0, 1, 2].map(i => prior({ pos: 'MIDDLE', start: i })).concat([3, 4].map(i => prior({ pos: 'TOP', start: i })));
  const second = gaScore(twice, current({ pos: 'TOP' }), entry(), 3, 0, false);
  assert.equal(second.mainPos, 'MIDDLE');
  assert.equal(second.autofill, false); // two games in the off role clears the flag
});

test('OTP, mastery bands, and being denied the one-trick', () => {
  const onetrick = [1, 1, 1, 1, 2].map((id, i) => prior({ champId: id, champ: id === 1 ? 'Ahri' : 'Zed', start: i }));
  const otp = gaScore(onetrick, current({ champId: 1 }), entry(), 3, 0, false);
  const off = gaScore(onetrick, current({ champId: 2 }), entry(), 3, 200000, true);
  assert.equal(otp.otp, true);
  assert.equal(otp.otpDenied, false);
  assert.equal(off.otp, false);
  assert.equal(off.otpDenied, true);
  assert.equal(off.deniedChamp, 'Ahri');
  assert.equal(otp.ga > off.ga, true);

  const none = current({ champId: 9 });
  const atMastery = (points, dominant) => gaScore([], none, entry(), 3, points, dominant);
  assert.equal(atMastery(4999, false).ga, atMastery(0, false).ga);
  assert.equal(atMastery(5000, false).ga - atMastery(0, false).ga, 1);
  assert.equal(atMastery(25000, false).ga - atMastery(0, false).ga, 3);
  assert.equal(atMastery(100000, false).ga - atMastery(0, false).ga, 6);
  const veteran = atMastery(150000, false);
  const specialist = atMastery(150000, true);
  assert.equal(veteran.otp, false);
  assert.equal(specialist.otp, true);
  assert.equal(specialist.ga - veteran.ga, 3); // non-OTP 150k+ mastery is credited at 60%
  assert.equal(atMastery(149999, true).otp, false);
});

test('remakes are dropped from the sample and KDA perf is capped', () => {
  const loss = prior({ win: false, k: 0, d: 5, a: 0, start: 2 });
  const remakes = [0, 1, 2, 3].map(i => prior({ win: true, k: 10, d: 0, a: 10, start: i, remake: true }));
  const onlyReal = gaScore([loss], current(), entry(), 3, 0, false);
  const withRemakes = gaScore([...remakes, loss], current(), entry(), 3, 0, false);
  assert.equal(withRemakes.n, 1);
  assert.equal(withRemakes.wins, 0);
  assert.equal(withRemakes.ga, onlyReal.ga);
  const capped = (k) => gaScore([prior({ k, d: 1, a: 0 })], current(), entry(), 3, 0, false).ga;
  assert.equal(capped(10), capped(40));
  assert.equal(capped(10) > capped(0), true);
});

test('a detected smurf is floored at 65 and a level-60 account is not', () => {
  const weak = [0, 1, 2, 3, 4].map(i => prior({ win: false, k: 0, d: 8, a: 0, champId: 100 + i, pos: 'TOP', start: i }));
  const iron = entry({ tier: 'IRON', rank: 'IV', wins: 8, losses: 2 });
  const cur = current({ champId: 9, pos: 'MIDDLE', summonerLevel: 59, start: 50 });
  const smurf = gaScore(weak, cur, iron, 5, 0, false);
  const aged = gaScore(weak, current({ ...cur, summonerLevel: 60 }), iron, 5, 0, false);
  assert.equal(smurf.smurf, true);
  assert.equal(smurf.autofill, true);
  assert.equal(smurf.ga, 65);
  assert.equal(aged.smurf, false);
  assert.equal(aged.ga < 65, true);
  const kdaSmurf = gaScore([prior({ k: 10, d: 1, a: 0 })], current({ summonerLevel: 40 }), entry({ wins: 0, losses: 0 }), 3, 0, false);
  const decent = gaScore([prior({ k: 4, d: 1, a: 0 })], current({ summonerLevel: 40 }), entry({ wins: 0, losses: 0 }), 3, 0, false);
  assert.equal(kdaSmurf.smurf, true);
  assert.equal(decent.smurf, false);
});

test('tier labels and an even lobby are FAIR with a 50/50 and an EVEN draft', () => {
  assert.equal(tierNum(null), null);
  assert.equal(tierNum({ tier: 'GOLD', rank: 'IV' }), 3);
  assert.equal(tierNum({ tier: 'GOLD', rank: 'I' }), 3.75);
  assert.equal(tierNum({ tier: 'MASTER', rank: 'I' }), 7.75);
  assert.equal(tierStr(null), 'Unranked');
  assert.equal(tierStr({ tier: 'GOLD', rank: 'IV', leaguePoints: 50 }), 'Gold IV 50LP');
  const fair = fairness(lobby(), [], 100);
  assert.equal(fair.verdict, 'FAIR');
  assert.equal(fair.direction, null);
  assert.equal(fair.oneLiner, 'Fair lobby — result came down to play.');
  assert.equal(fair.draft.verdict, 'EVEN');
  assert.equal(fair.draft.net, 0);
  assert.deepEqual(fair.winProb, { blue: 50, red: 50 });
  assert.deepEqual(fair.teamGA, { blue: 50, red: 50 });
  assert.equal(fair.botSynergy.blue, null);
  assert.deepEqual(fair.teamSynergy.blue, []);
});

test('a uniform +7 GA edge crosses the net-lane line into NOT FAIR / favor', () => {
  // The UI labels NOT FAIR + direction favor as FAVORED. The engine keeps those two fields.
  const rows = lobby(rows => { for (const r of rows) if (r.team === 100) r.ga.ga = 57; });
  const blue = fairness(rows, [], 100);
  const red = fairness(rows, [], 200);
  assert.equal(blue.verdict, 'NOT FAIR');
  assert.equal(blue.direction, 'favor');
  assert.equal(blue.oneLiner, 'Your Δ35 net across lanes tipped it in your favor.');
  assert.equal(red.verdict, 'NOT FAIR');
  assert.equal(red.direction, 'against');
  assert.equal(red.oneLiner, 'Your Δ35 net across lanes tipped it against you.');
  assert.equal(blue.winProb.blue > 50, true);
  assert.equal(red.winProb.blue, blue.winProb.blue);
});

test('the per-lane cap stops one blowout from outvoting the other four lanes', () => {
  const rows = lobby(rows => {
    at(rows, 100, 'TOP').ga.ga = 90;
    at(rows, 200, 'TOP').ga.ga = 40;
    for (const pos of ROLES) {
      if (pos === 'TOP') continue;
      at(rows, 100, pos).ga.ga = 40;
      at(rows, 200, pos).ga.ga = 55;
    }
  });
  const f = fairness(rows, [], 100);
  assert.equal(f.verdict, 'NOT FAIR');
  assert.equal(f.direction, 'against');
  assert.match(f.verdictTooltip, /top blown out/);
});

test('autofill weights: one stays FAIR, two are NOT FAIR, a smurf autofill does not count', () => {
  const one = fairness(lobby(rows => { at(rows, 100, 'TOP').ga.autofill = true; }), [], 100);
  assert.equal(one.verdict, 'FAIR');
  assert.equal(one.autofillCounts.blue, 1);
  assert.equal(one.draft.verdict, 'EVEN');
  assert.equal(one.verdictTooltip, '');

  const two = fairness(lobby(rows => {
    at(rows, 100, 'TOP').ga.autofill = true;
    at(rows, 100, 'MIDDLE').ga.autofill = true;
  }), [], 100);
  assert.equal(two.verdict, 'NOT FAIR');
  assert.equal(two.direction, 'against');
  assert.equal(two.autofillCounts.blue, 2);
  assert.match(two.verdictTooltip, /2 autofills on your team/);
  assert.equal(two.draft.net, 0);

  const smurf = fairness(lobby(rows => {
    Object.assign(at(rows, 100, 'TOP').ga, { autofill: true, smurf: true });
    at(rows, 100, 'MIDDLE').ga.autofill = true;
  }), [], 100);
  assert.equal(smurf.autofillCounts.blue, 1);
  assert.equal(smurf.verdict, 'FAIR');
});

test('queued-duo team bonus follows the joint record, and both sides having one cancels', () => {
  const pair = (w, l, extra) => fairness(lobby(rows => {
    if (extra) extra(rows);
  }), [ { a: 'B-TOP', b: 'B-MIDDLE', shared: 2, team: 100, jointWins: w, jointLosses: l } ], 100);

  const none = pair(0, 0);
  assert.equal(none.duoBonus.blue, 3); // presence only; no same-team game to grade
  // The +3 is also inside the effective GA and again at 1.5x, and both lanes get +3.
  // That sum clears NET_THRESHOLD, so a record-less duo versus a solo team is already NOT FAIR.
  assert.equal(none.verdict, 'NOT FAIR');
  assert.equal(none.direction, 'favor');
  assert.equal(none.oneLiner, 'Your duo tipped it in your favor.');

  const losing = pair(0, 2);
  assert.equal(losing.duoBonus.blue, 8);
  const even = pair(1, 1);
  assert.equal(even.duoBonus.blue, 9);
  const winning = pair(3, 1);
  assert.equal(winning.duoBonus.blue, 11);
  assert.equal(winning.verdict, 'NOT FAIR');
  assert.equal(winning.direction, 'favor');
  assert.equal(winning.oneLiner, 'Your duo tipped it in your favor.');

  const hot = pair(3, 1, rows => {
    at(rows, 100, 'TOP').ga.streak = '5W';
    at(rows, 100, 'MIDDLE').ga.streak = '5W';
  });
  assert.equal(hot.duoBonus.blue, 16);
  const halfHot = pair(3, 1, rows => { at(rows, 100, 'TOP').ga.streak = '5W'; });
  assert.equal(halfHot.duoBonus.blue, 11);

  const stacked = fairness(lobby(), [
    { a: 'B-TOP', b: 'B-JUNGLE', shared: 3, team: 100, jointWins: 3, jointLosses: 0 },
    { a: 'B-MIDDLE', b: 'B-BOTTOM', shared: 3, team: 100, jointWins: 3, jointLosses: 0 },
  ], 100);
  assert.equal(stacked.duoBonus.blue, 24); // 1.35x of two winning duos plus presence, then the cap

  const both = fairness(lobby(), [
    { a: 'B-TOP', b: 'B-MIDDLE', shared: 2, team: 100, jointWins: 3, jointLosses: 0 },
    { a: 'R-TOP', b: 'R-MIDDLE', shared: 2, team: 200, jointWins: 3, jointLosses: 0 },
  ], 100);
  assert.deepEqual(both.duoBonus, { blue: 8, red: 8 });
  assert.equal(both.verdict, 'FAIR');
  assert.equal(both.direction, null);

  const slight = fairness(lobby(), [
    { a: 'B-TOP', b: 'B-MIDDLE', shared: 2, team: 100, jointWins: 3, jointLosses: 1 },
    { a: 'R-TOP', b: 'R-MIDDLE', shared: 2, team: 200, jointWins: 0, jointLosses: 2 },
  ], 100);
  assert.equal(slight.duoBonus.blue - slight.duoBonus.red, 3);
  assert.equal(slight.verdict, 'FAIR');
  assert.equal(slight.oneLiner, 'Your duo — not enough to tip it either way.');
});

test('a jungle duo cushions a losing lane more than a non-jungle duo', () => {
  const rowsFor = () => lobby(rows => { at(rows, 100, 'MIDDLE').ga.ga = 30; });
  const record = { shared: 4, jointWins: 3, jointLosses: 1 };
  const jungle = fairness(rowsFor(), [{ a: 'B-JUNGLE', b: 'B-MIDDLE', team: 100, ...record }], 100);
  const flat = fairness(rowsFor(), [{ a: 'B-TOP', b: 'B-MIDDLE', team: 100, ...record }], 100);
  assert.equal(jungle.duoBonus.blue, flat.duoBonus.blue);
  assert.equal(jungle.winProb.blue > flat.winProb.blue, true);
});

test('head-to-head rank gap ignores apex divisions and counts divisions below Master', () => {
  const withTiers = (blue, red) => fairness(lobby(rows => {
    for (const r of rows) r.tierN = r.team === 100 ? blue : red;
  }), [], 100);
  const apex = withTiers(7.75, 7); // Master I vs Master IV
  assert.equal(apex.verdict, 'FAIR');
  assert.deepEqual(apex.winProb, { blue: 50, red: 50 });
  const diamond = withTiers(6.75, 6); // Diamond I vs Diamond IV
  assert.equal(diamond.winProb.blue > 50, true);
  const fullTier = withTiers(4, 3); // Platinum IV vs Gold IV, every lane
  assert.equal(fullTier.verdict, 'NOT FAIR');
  assert.equal(fullTier.direction, 'favor');
  assert.match(fullTier.oneLiner, /net across lanes/);
});

// Draft bands are ±5. One solo-lane counter is 0.5 * 8 = -4 (EVEN); jungle is 0.5 * 4 = -2.
const draftBand = net => net <= -5 ? 'BAD' : net >= 5 ? 'GOOD' : 'EVEN';

test('draft thresholds and role-weighted counters stay out of the matchmaking verdict', () => {
  // Aatrox is countered by Vayne; Akali by Lissandra. One-way, solo lanes pay 8, jungle pays 4.
  // Each of these lobbies has one real champion per team, so a role-pair snapshot cannot apply.
  const countered = (pos, champ, opp) => lobby(rows => {
    at(rows, 100, pos).champ = champ;
    at(rows, 200, pos).champ = opp;
  });
  const top = fairness(countered('TOP', 'Aatrox', 'Vayne'), [], 100);
  const jungle = fairness(countered('JUNGLE', 'Aatrox', 'Vayne'), [], 100);
  assert.equal(top.verdict, 'FAIR');
  assert.equal(top.draft.verdict, 'EVEN');
  assert.equal(top.draft.net, -4);
  assert.match(top.draft.tooltip, /Aatrox countered by Vayne −8/);
  assert.equal(jungle.draft.net, -2);
  assert.equal(jungle.draft.verdict, 'EVEN');
  assert.equal(jungle.draft.net > top.draft.net, true);

  // Two solo counters. The same-team champions can also be a published role pair, and that
  // synergy is added on top of the -8 counter total (patch 16.23.1: Aatrox+Akali delta about
  // -0.17, so the net rounds to -8.3). The counter lines stay −8; the net is allowed to move
  // with the snapshot. Matchmaking still ignores both.
  const both = lobby(rows => {
    at(rows, 100, 'TOP').champ = 'Aatrox';
    at(rows, 200, 'TOP').champ = 'Vayne';
    at(rows, 100, 'MIDDLE').champ = 'Akali';
    at(rows, 200, 'MIDDLE').champ = 'Lissandra';
  });
  const blue = fairness(both, [], 100);
  const red = fairness(both, [], 200);
  assert.equal(blue.verdict, 'FAIR');
  assert.equal(red.verdict, 'FAIR');
  assert.match(blue.draft.tooltip, /Aatrox countered by Vayne −8/);
  assert.match(blue.draft.tooltip, /Akali countered by Lissandra −8/);
  assert.equal(blue.draft.verdict, draftBand(blue.draft.net));
  assert.equal(red.draft.net, +(-blue.draft.net).toFixed(1));
  assert.equal(red.draft.verdict, draftBand(red.draft.net));
  assert.equal(blue.winProb.blue < 50, blue.draft.net < 0);
  assert.equal(blue.winProb.blue > 50, blue.draft.net > 0);
  assert.equal(blue.winProb.blue === 50, blue.draft.net === 0);
  assert.equal(red.winProb.blue, blue.winProb.blue);
});

function synergyDelta(champA, posA, champB, posB) {
  const aFirst = ROLES.indexOf(posA) <= ROLES.indexOf(posB);
  const map = ROLE_PAIRS[aFirst ? `${posA}+${posB}` : `${posB}+${posA}`];
  if (!map) return null;
  const key = `${aFirst ? champA : champB}+${aFirst ? champB : champA}`;
  const pair = map[key];
  if (!pair) return null;
  const wrA = STATS[champA]?.wr, wrB = STATS[champB]?.wr;
  if (wrA == null || wrB == null) return null;
  return { delta: pair.wr - (wrA + wrB) / 2, wr: pair.wr, games: pair.games };
}

test('missing synergy data adds nothing, and a known pair feeds only the draft', () => {
  const baseline = fairness(lobby(), [], 100);
  const missing = fairness(lobby(rows => {
    at(rows, 100, 'BOTTOM').champ = 'Jinx';
    at(rows, 100, 'UTILITY').champ = 'NoSuchSupport';
  }), [], 100);
  assert.equal(missing.draft.net, baseline.draft.net);
  assert.equal(missing.verdict, baseline.verdict);
  assert.equal(missing.botSynergy.blue, null);
  assert.deepEqual(missing.teamSynergy.blue, []);
  assert.equal(missing.winProb.blue, 50);

  let best = null;
  for (const [key, pair] of Object.entries(ROLE_PAIRS['BOTTOM+UTILITY'])) {
    const plus = key.indexOf('+');
    const found = synergyDelta(key.slice(0, plus), 'BOTTOM', key.slice(plus + 1), 'UTILITY');
    if (found && (!best || Math.abs(found.delta) > Math.abs(best.delta))) {
      best = { adc: key.slice(0, plus), sup: key.slice(plus + 1), ...found, wr: pair.wr, games: pair.games };
    }
  }
  assert.ok(best, 'snapshot should contain a bot pair');
  const rows = lobby(rows => {
    at(rows, 100, 'BOTTOM').champ = best.adc;
    at(rows, 100, 'UTILITY').champ = best.sup;
  });
  const f = fairness(rows, [], 100);
  const clamp = (n, cap) => Math.max(-cap, Math.min(cap, n));
  const expected = 0.5 * (clamp(best.delta, 4) + clamp(best.delta, 4)) + clamp(best.delta, 5);
  const rounded = +expected.toFixed(1);
  assert.equal(f.draft.net, rounded);
  assert.equal(f.draft.verdict, draftBand(rounded));
  assert.equal(f.verdict, 'FAIR');
  assert.equal(f.botSynergy.red, null);
  assert.equal(f.botSynergy.blue.champA, best.adc);
  assert.equal(f.botSynergy.blue.wr, best.wr);
  assert.equal(f.teamSynergy.blue.length, 1);
  assert.equal(f.winProb.blue === 50, rounded === 0);
});

test('a team with no GA has no invented 50/50', () => {
  const rows = lobby(rows => { for (const r of rows) if (r.team === 200) r.ga = null; });
  const f = fairness(rows, [], 100);
  assert.equal(f.winProb, null);
  assert.equal(f.teamGA.red, null);
  assert.equal(f.verdict, 'FAIR');
});

test('queued duos are same-team pairs with at least two shared prior games', () => {
  const parts = [
    { puuid: 'a', teamId: 100 },
    { puuid: 'b', teamId: 100 },
    { puuid: 'c', teamId: 100 },
    { puuid: 'd', teamId: 200 },
    { teamId: 100 },
  ];
  const ids = { a: ['m1', 'm2', 'm3'], b: ['m2', 'm1'], c: ['m1'], d: ['m1', 'm2'] };
  const found = queuedDuoCandidates(parts, ids);
  assert.deepEqual(found.map(p => [p.i, p.j, p.shared, p.team]), [[0, 1, ['m1', 'm2'], 100]]);
  assert.deepEqual(queuedDuoCandidates(parts, {}), []);
});

function boxScore(over = {}) {
  return {
    teamId: 100, win: true, kills: 5, deaths: 2, assists: 5,
    totalDamageDealtToChampions: 10000, totalDamageTaken: 8000, damageDealtToObjectives: 2000,
    totalMinionsKilled: 160, neutralMinionsKilled: 20, visionScore: 24, champLevel: 14,
    ...over,
  };
}

test('performance score ranks the lobby, names MVP and ACE, and ignores the fairness verdict', () => {
  const duration = 1800;
  const rated = performanceRatings([
    boxScore({ teamId: 100, win: true, kills: 2, deaths: 6, assists: 1, totalDamageDealtToChampions: 4000 }),
    boxScore({ teamId: 200, win: false, kills: 18, deaths: 2, assists: 6, totalDamageDealtToChampions: 30000 }),
  ], duration);
  const byIdx = Object.fromEntries(rated.map(r => [r.idx, r]));
  assert.equal(byIdx[1].place, 1);
  assert.equal(byIdx[1].badge, 'ACE');
  assert.equal(byIdx[1].perfScore, 10);
  assert.equal(byIdx[0].place, 2);
  assert.equal(byIdx[0].badge, 'MVP');
  assert.equal(byIdx[0].perfScore, 1);
  assert.equal(byIdx[1].perfDetail.kda > 10, true);

  const guarded = performanceRatings([
    boxScore({ teamId: 100, win: true, kills: 100, deaths: 6, assists: 0 }),
    boxScore({ teamId: 200, win: false, kills: 100, deaths: 7, assists: 0 }),
  ], duration);
  const guardIdx = Object.fromEntries(guarded.map(r => [r.idx, r]));
  assert.equal(guardIdx[0].perfScore > guardIdx[1].perfScore, true);
  assert.equal(guardIdx[0].perfDetail.kda > 10, true);

  const flat = performanceRatings([boxScore(), boxScore({ teamId: 200, win: false })], duration);
  assert.deepEqual(flat.map(r => r.perfScore), [5.5, 5.5]);
  assert.deepEqual(flat.map(r => r.place), [1, 2]);

  const quiet = performanceRatings([
    boxScore({ kills: 0, assists: 0, deaths: 1, totalDamageDealtToChampions: 0, damageDealtToObjectives: 0, visionScore: undefined }),
    boxScore({ teamId: 200, win: false, kills: 0, assists: 0, deaths: 1, totalDamageDealtToChampions: 0, damageDealtToObjectives: 0 }),
  ], duration);
  assert.equal(quiet.every(r => Number.isFinite(r.perfScore)), true);
});

test('pStats canonicalizes Fiddlesticks and treats sub-300s games as remakes', () => {
  const match = (duration, name = 'Ahri') => ({
    info: {
      gameDuration: duration, gameStartTimestamp: 10,
      participants: [{
        puuid: 'me', championName: name, championId: 9, kills: 1, deaths: 2, assists: 3,
        totalDamageDealtToChampions: 100, totalMinionsKilled: 20, neutralMinionsKilled: 5,
        win: false, teamPosition: 'JUNGLE', teamId: 200, gameEndedInEarlySurrender: false, summonerLevel: 40,
      }],
    },
  });
  assert.equal(pStats(match(299), 'missing'), null);
  const early = pStats(match(299), 'me');
  const full = pStats(match(300, 'FiddleSticks'), 'me');
  assert.equal(early.remake, true);
  assert.equal(full.remake, false);
  assert.equal(full.champ, 'Fiddlesticks');
  assert.equal(full.cs, 25);
  assert.equal(pStats(match(1800, 'Ahri'), 'me').champ, 'Ahri');
});

function participant(i, over = {}) {
  return {
    puuid: `p${i}`, riotIdGameName: `Player${i}`, riotIdTagline: 'EUW',
    championName: `Champ${i}`, championId: 5000 + i,
    kills: 3, deaths: 3, assists: 3, totalDamageDealtToChampions: 8000,
    totalMinionsKilled: 140, neutralMinionsKilled: 10, win: i < 5,
    teamPosition: ROLES[i % 5], teamId: i < 5 ? 100 : 200,
    gameEndedInEarlySurrender: false, summonerLevel: 200,
    totalDamageTaken: 12000, damageDealtToObjectives: 1500, visionScore: 20, champLevel: 13,
    ...over,
  };
}

function matchOf(participants, gameDuration = 1800, gameStartTimestamp = 1_700_000_000_000) {
  return { info: { participants, gameDuration, gameStartTimestamp } };
}

function memDb() {
  const raw = new Map();
  const analysis = new Map();
  return {
    getRaw: async id => raw.get(id) ?? null,
    putRaw: async (id, value) => { raw.set(id, value); },
    getAnalysis: async (id, summoner) => analysis.get(`${id}:${summoner}`) ?? null,
    putAnalysis: async (id, summoner, value) => { analysis.set(`${id}:${summoner}`, value); },
  };
}

function client(handle) {
  return { platform: 'euw1', routing: 'europe', api: async (_host, path) => handle(path) };
}

test('a remake returns before any further Riot reads', async () => {
  const calls = [];
  const match = matchOf([participant(0, { puuid: 'me' })], 299);
  const result = await analyzeMatch(client(path => {
    calls.push(path);
    if (path.endsWith('/EUW1_R')) return match;
    throw new Error(path);
  }), memDb(), { name: 'Player0', tag: 'EUW', puuid: 'me', matchId: 'EUW1_R' });
  assert.deepEqual(result, { matchId: 'EUW1_R', remake: true });
  assert.deepEqual(calls, ['/lol/match/v5/matches/EUW1_R']);
});

test('analyzeMatch detects a queued duo and keeps in-game KDA out of the verdict', async () => {
  const gold = [{ queueType: 'RANKED_SOLO_5x5', tier: 'GOLD', rank: 'IV', leaguePoints: 40, wins: 40, losses: 40 }];
  const priorIds = { p0: ['PRIOR_A', 'PRIOR_B'], p1: ['PRIOR_B', 'PRIOR_A'], p5: ['PRIOR_A', 'PRIOR_B'] };
  const priors = {
    PRIOR_A: matchOf([
      participant(0, { puuid: 'p0', teamId: 100, win: true }),
      participant(1, { puuid: 'p1', teamId: 100, win: true }),
    ], 1600, 1_600_000_000_000),
    PRIOR_B: matchOf([
      participant(0, { puuid: 'p0', teamId: 100, win: true }),
      participant(1, { puuid: 'p1', teamId: 100, win: true }),
    ], 1600, 1_500_000_000_000),
  };
  const analyze = match => analyzeMatch(client(path => {
    if (path.includes('/entries/')) return gold;
    if (path.includes('/ids?')) {
      const puuid = path.split('/by-puuid/')[1].split('/')[0];
      return priorIds[puuid] ?? [];
    }
    if (path.includes('/champion-masteries/')) return [];
    if (path.includes('/matches/')) return path.endsWith('/EUW1_MAIN') ? match : priors[path.split('/').pop()] ?? null;
    throw new Error(path);
  }), memDb(), { name: 'Player0', tag: 'EUW', puuid: 'p0', matchId: 'EUW1_MAIN' });

  const base = matchOf(Array.from({ length: 10 }, (_, i) => participant(i)));
  const entry = await analyze(structuredClone(base));
  assert.equal(entry.duoBonus.blue, 11);
  assert.equal(entry.duoBonus.red, 0);
  assert.equal(entry.duos.length, 1);
  assert.deepEqual(entry.duos[0].slice(0, 2).sort(), ['Player0#EUW', 'Player1#EUW']);
  assert.equal(entry.players.filter(p => p.duo).length, 2);
  assert.equal(entry.players.every(p => typeof p.perfScore === 'number' && p.perfDetail), true);
  assert.equal(entry.players.filter(p => p.badge === 'MVP').length, 1);
  assert.equal(entry.players.filter(p => p.badge === 'ACE').length, 1);

  const stomp = structuredClone(base);
  Object.assign(stomp.info.participants[0], { kills: 20, deaths: 1, assists: 12, totalDamageDealtToChampions: 40000 });
  const violent = await analyze(stomp);
  assert.equal(violent.players[0].perfScore > entry.players[0].perfScore, true);
  assert.equal(violent.matchmaking, entry.matchmaking);
  assert.equal(violent.direction, entry.direction);
  assert.deepEqual(violent.draft, entry.draft);
  assert.deepEqual(violent.winProb, entry.winProb);
  assert.deepEqual(violent.teamGA, entry.teamGA);
});

test('a live lobby leaves performance null and never calls Data Dragon for an idle summoner', async () => {
  const db = memDb();
  const idle = client(() => null);
  assert.deepEqual(await analyzeLive(idle, db, { name: 'Me', tag: 'EUW', puuid: 'me' }), { inGame: false });
  const other = client(() => ({ gameQueueConfigId: 450 }));
  assert.deepEqual(
    await analyzeLive(other, db, { name: 'Me', tag: 'EUW', puuid: 'me' }),
    { inGame: true, unsupported: true, queue: 450 },
  );

  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.endsWith('/api/versions.json')) return { json: async () => ['16.17.1'] };
    if (u.includes('/champion.json')) return { json: async () => ({ data: { Ahri: { key: '103', id: 'Ahri' } } }) };
    throw new Error(`unexpected network ${u}`);
  };
  try {
    const game = {
      gameQueueConfigId: 420, platformId: 'EUW1', gameId: 99,
      gameStartTime: 1_700_000_000_000, gameLength: 40,
      participants: [
        { puuid: 'me', riotId: 'Me#EUW', championId: 103, teamId: 100, summonerLevel: 200 },
        { puuid: null, riotId: '', championId: 266, teamId: 200 },
      ],
    };
    const live = await analyzeLive(client(path => {
      if (path.includes('/active-games/')) return game;
      if (path.includes('/entries/')) return [];
      if (path.includes('/ids?')) return [];
      if (path.includes('/champion-masteries/')) return [];
      throw new Error(path);
    }), db, { name: 'Me', tag: 'EUW', puuid: 'me' });
    assert.equal(live.live, true);
    assert.equal(live.players.length, 2);
    for (const player of live.players) {
      assert.equal(player.perfScore, null);
      assert.equal(player.perfDetail, null);
      assert.equal(player.place, null);
      assert.equal(player.badge, null);
      assert.equal(player.posInferred, true);
    }
    assert.equal(live.players[1].ga, null);
    assert.deepEqual(live.players[1].flags, []);
  } finally {
    globalThis.fetch = realFetch;
  }
});
