# Issue #10 — second blowout lane dropped from the fairness summary

Audit only: no code was changed. Investigation of `fairness()` in `lib/riot.mjs`.

## Symptom

When two or more lanes in a lobby are each a blowout (`|mmDelta| >= 30`), only one of them
appears in the fairness summary (`verdictTooltip` / `oneLiner`); the other blowout lane is
silently dropped from the `reasons` list.

Reproduced offline against `fairness()` with two opposite-side blowouts of equal magnitude
(blue top +50 GA over red top, red jungle +50 GA over blue jungle, the other three lanes even):

```
verdict: FAIR direction: null
oneLiner: Δ50 top lane — not enough to tip it either way.
tooltip: EVEN overall — top blown out (Δ50), not decisive
red-perspective tooltip: EVEN overall — top blown out (Δ50), not decisive
```

The jungle Δ50 blowout is absent from the tooltip (and therefore from the summary) in both
perspectives.

## Root cause

`lib/riot.mjs:802` uses `Array.prototype.find` instead of scanning all blowout lanes:

```js
// lib/riot.mjs:802-807
const blowoutLane = laneAdj.find(l => Math.abs(l.mmDelta) >= 30);
if (blowoutLane && !namedHeavy.has(blowoutLane.pos)) {
  const favorsUser = userTeam === 100 ? blowoutLane.mmDelta > 0 : blowoutLane.mmDelta < 0;
  const mag = Math.abs(Math.round(blowoutLane.mmDelta));
  reasons.push({ type: 'lane', terse: `${LANE_NAME[blowoutLane.pos]} blown out (Δ${mag})`, weight: mag, favorsUser, note: `Δ${mag} ${LANE_NAME[blowoutLane.pos]} lane` });
}
```

`find` returns only the first element of `laneAdj` (which is ordered `TOP, JUNGLE, MIDDLE,
BOTTOM, UTILITY`, see `lib/riot.mjs:762`) whose `|mmDelta| >= 30`. Every other blowout lane is
never inspected, so it never gets a `lane` reason pushed. Because `verdictTooltip`
(`lib/riot.mjs:935`) and the one-liners (`lib/riot.mjs:919-934`, `lib/riot.mjs:938-955`) are all
built from `reasons`, the second blowout disappears from the summary. It can still reach the
verdict numerically via `netLaneSumCapped` (`lib/riot.mjs:841`), which only makes the omission
inconsistent rather than harmless.

The guard `!namedHeavy.has(blowoutLane.pos)` is intended to avoid double-reporting a lane
already named by the heavy-lane imbalance branch (`lib/riot.mjs:787-800`, which names every
heavy lane when `heavyDiff >= 2`). That guard is not what drops the second lane; the `find`
is. Note that when `heavyDiff < 2` no lanes are added to `namedHeavy`, so the blowout branch is
the only place these lanes can surface in `reasons`.

Secondary observation (not the primary drop): even once both blowouts are in `reasons`, the
one-liner still names only one lane, because `combinedOneLiner` (`lib/riot.mjs:930-934`) only
combines the dominant reason with a reason of a *different* `type`, and both blowouts have
`type: 'lane'`. The tooltip will list both; the one-liner will show only the highest-weight one
(or the net-lanes reason if it fires). The FAIR-branch one-liner likewise picks a single
`forUser`/`againstUser` name (`lib/riot.mjs:938-955`).

## Proposed fix

Iterate over every blowout lane instead of taking only the first (report text remains
one reason per unnamed blowout lane):

```js
// lib/riot.mjs:802
const blowoutLanes = laneAdj.filter(l => Math.abs(l.mmDelta) >= 30);
for (const l of blowoutLanes) {
  if (namedHeavy.has(l.pos)) continue;
  const favorsUser = userTeam === 100 ? l.mmDelta > 0 : l.mmDelta < 0;
  const mag = Math.abs(Math.round(l.mmDelta));
  reasons.push({ type: 'lane', terse: `${LANE_NAME[l.pos]} blown out (Δ${mag})`, weight: mag, favorsUser, note: `Δ${mag} ${LANE_NAME[l.pos]} lane` });
  namedHeavy.add(l.pos);
}
```

This preserves existing output when there is a single blowout lane (same order, same text,
same weight) and adds a reason for each additional blowout lane not already covered by the
heavy-lane branch. Behaviour of the numeric verdict is unchanged: `netMM` already uses the
per-lane `±15` cap (`lib/riot.mjs:840-842`), and the tooltip/summary now reflects every
blowout that actually fired. If a single combined one-liner naming two lanes is also desired,
allow same-`type: 'lane'` pairing in `combinedOneLiner` or keep as-is and rely on the tooltip;
that is a separate, optional presentation change.

Suggested regression test to add alongside the existing blowout test
(`tests/scoring.test.mjs:217`): a lobby with two blowout lanes (e.g. blue TOP +50 and red
JUNGLE +50, other lanes even) asserting `verdictTooltip` matches both `/top blown out/` and
`/jungle blown out/`.

## Files referenced

- `lib/riot.mjs:762-785` — `laneAdj` construction (lane order).
- `lib/riot.mjs:787-800` — heavy-lane naming (`namedHeavy`).
- `lib/riot.mjs:802-807` — blowout-lane reason (the `find` bug).
- `lib/riot.mjs:809-815` — net-lanes reason.
- `lib/riot.mjs:840-842` — `LANE_NET_CAP` per-lane cap used by `netMM`.
- `lib/riot.mjs:919-935` — `oneLiner` / `verdictTooltip` construction from `reasons`.
- `lib/riot.mjs:938-959` — FAIR-branch summary.
- `lib/riot.mjs:572-585` — `ONE_LINER_MAX` / `combinedOneLiner`.
- `tests/scoring.test.mjs:217-231` — existing blowout cap test.
