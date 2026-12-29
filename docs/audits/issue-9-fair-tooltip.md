# Audit — Issue #9: FAIR verdict shows an empty tooltip when win probability is lopsided

Scope: analysis only. No source code is changed by this audit. All line references are against
`f22e639` (base of `feat/bg-lq-fair`).

## Symptom

A game can show the green `FAIR` badge with:

- `title=""` on the badge (hovering it shows nothing), and
- the one-liner `Fair lobby — result came down to play.`,

while the win-probability bar right next to it reads clearly off 50/50 (e.g. `70%–30%`).
`public/scoring.html:91` promises "Hover any of the three for the actual reason", so an empty
tooltip is a contract violation, not just polish.

## Root cause

The tooltip is built **only** from the matchmaking `reasons` array, and the "nothing fired"
branch hardcodes an empty tooltip. But win probability is computed from a different, wider set
of inputs. Whenever `reasons` is empty and those other inputs move win probability away from
50/50, the engine emits `verdict: 'FAIR'` + `verdictTooltip: ''`, and the frontend renders
`title=""`.

Step by step:

1. `lib/riot.mjs:663` — `reasons` is populated only by individual matchmaking triggers:
   tier spread (`:665-669`), team GA gap ≥12 (`:670-673`), duo asymmetry (`:683-690`),
   autofill risk **only when the user's own team is worse off** (`:717-720`), heavy lanes
   (`:787-800`), blowout lane (`:802-807`), net lanes ≥35 (`:811-815`).
2. `lib/riot.mjs:905-908` — the very first verdict branch is:
   ```js
   if (reasons.length === 0) {
     verdict = 'FAIR'; verdictDirection = null;
     oneLiner = 'Fair lobby — result came down to play.';
     verdictTooltip = '';
   }
   ```
   This short-circuit runs **before** the `|netMM| >= NET_THRESHOLD` check at `:909`. So an empty
   `reasons` array always wins, even when `netMM` alone crossed the NOT FAIR threshold, or when
   `netDraft` is strongly lopsided.
3. `lib/riot.mjs:859` — `netMM` includes `autofillWeight(enemyAutofillCount) -
   autofillWeight(userAutofillCount)`. Enemy autofills move `netMM` (favouring the user) but
   never produce a reason, because the risk reason at `:717` requires
   `userRisk > enemyRisk` (user's side only).
4. `lib/riot.mjs:874-876` — `netDraft` (0.5 × capped draft lane deltas + capped synergy
   term) is built from counter penalties and champion-pair synergy. These are **never pushed
   into `reasons`** (by design since the v4.21 MM/draft split). They feed `netTotal` and
   therefore `winProb` (`:972-979`), but not `verdictTooltip`.
5. `lib/riot.mjs:972-979` — `winProb` = logistic on `netMM + netDraft`, computed after the
   verdict/tooltip branches and completely independent of whether any reason fired.
6. `lib/riot.mjs:936-959` — second FAIR path (reasons fired but `|netMM| < 10`): a reason with
   `favorsUser: null` (only possible for `tierSpread` when both teams have the same spread,
   `:667`) is filtered out by both `=== true` and `=== false` (`:938-939`); if the synthesized
   lane fallbacks (`:947-948`) also miss, the final `else` (`:956-958`) again sets
   `verdictTooltip = ''`.
7. Frontend: `src/main.js:390-395` (`verdictTitle`) returns `''` when the verdict is FAIR and
   the stored tooltip is empty (`:393`). That empty string is written into the badge's `title`
   attribute at `src/main.js:1199` (list row), `src/main.js:3058` (matchup card),
   `src/main.js:1368` (post-analysis DOM update). Legacy/cached entries keep the frozen empty
   string because `verdictTooltip` is persisted and served verbatim
   (`api/history.mjs:27`, `api/matches.mjs:63`, localStorage copy at `src/main.js:579`).

### Secondary consequence: verdict/win-prob disagreement, not just a cosmetic gap

Because `:905` short-circuits before `:909`, the engine can return `FAIR` while `netMM` is
already above `NET_THRESHOLD` (10). This is a scoring inconsistency alongside the empty tooltip;
the fix below should handle it rather than only papering over the tooltip text.

## Reproductions (offline, `lib/riot.mjs` only, no network)

Run with the same `lobby()` shape as `tests/scoring.test.mjs` (10 players, GA 50 unless changed):

| Scenario | verdict | oneLiner | verdictTooltip | winProb (blue) |
|---|---|---|---|---|
| Enemy team has 3 autofills (blue 0) | `FAIR` | `Fair lobby — result came down to play.` | `""` | `70/30` |
| All 5 blue lanes +4 GA over red (small, no trigger) | `FAIR` | `Fair lobby — result came down to play.` | `""` | `57/43` |
| 4 lanes countered (`Aatrox` vs `Vayne`), no MM reasons | `FAIR` | `Fair lobby — result came down to play.` | `""` | `44/56` (draft `BAD`, net −11.5) |
| Same tier spread (3 tiers) on both teams, else even | `FAIR` | `Fair lobby — result came down to play.` | `""` | `50/50` |

In the enemy-3-autofill case `netMM = autofillWeight(3) = +35`, well past `NET_THRESHOLD = 10`
(`lib/riot.mjs:715-716, 859, 829`), yet the verdict is FAIR and the tooltip is empty. In the
4-counter case the FAIR verdict itself is the intended v4.21 split (draft is not matchmaking —
`lib/riot.mjs:722-731`), but the win-probability bar moves to 44/56 with *zero* explanation on
the badge, and the one-liner reads "Fair lobby — result came down to play".

The same frozen `oneLiner` is also shown in the live card header next to `70% you`
(`src/main.js:1071-1073`), using `analyzeLive`'s copy of `fair.oneLiner` (`lib/riot.mjs:1252`).

## Proposed fix

No code was changed here. Suggested patch, smallest first:

### 1. Engine: never emit FAIR with an empty tooltip when the numbers moved (`lib/riot.mjs`)

- Move the `reasons.length === 0` short-circuit so it cannot bypass the threshold decision:
  only take the "nothing fired, plain FAIR" branch when
  `reasons.length === 0 && Math.abs(netMM) < NET_THRESHOLD && Math.abs(netTotal) <
  A_MIN_DISPLAY_NET` (e.g. `netTotal` |x| ≥ 1, i.e. winProb not exactly 50/50).
- Make the risk reason symmetric so enemy autofills can enter `reasons` (and the verdict):
  when `Math.abs(riskB - riskR) >= 8 && enemyRisk > userRisk`, push a `risk` reason with
  `favorsUser: true`, terse e.g. `${n} autofill${n === 1 ? '' : 's'} on the enemy team`,
  note `'enemy autofills'`. This turns the 3-enemy-autofill case into `NOT FAIR` / `FAVORED`
  with a real tooltip, matching the existing `netMM` math (`:859`).
- When `reasons` is still empty but `netMM` or `netTotal` is non-zero, synthesize the same
  fallback reasons the FAIR branch already uses (`:947-948`): lanes leaning a side, small GA
  gap, or enemy autofills, so the offset/not-decisive tooltip at `:951` / `:955` has text.
  The generic "Fair lobby" message should only survive when `netMM === 0 && netDraft === 0`.
- In the FAIR offset branch (`:949-955`), include `tierSpread` reasons with `favorsUser: null`
  explicitly (e.g. "equal 3.0-tier spread on both teams") instead of dropping them at
  `:938-939`, so the equal-spread case is not tooltip-less.
- When the verdict is FAIR but `winProb` is off 50/50 because of `netDraft` (the 4-counter case),
  append the draft explanation to `verdictTooltip`, using the already-built `draftTooltip`
  (`:901`) / `draftReasons` (`:885-900`): e.g.
  `EVEN matchmaking — win chance leans red (44/56) from champion select: Aatrox countered by
  Vayne −8 · …`. This keeps the intended v4.21 split (matchmaking is fair; the win-probability
  curve still sums the draft side, `:729-731, 962-970`) while explaining the lopsided number.

### 2. Frontend safety net for frozen cached entries (`src/main.js`)

`verdictTooltip` is stored per analysis and served verbatim (`api/history.mjs:27`,
`api/matches.mjs:63`, `src/main.js:579`), so entries analyzed before the fix will keep `''`
until re-analyzed. Change `verdictTitle` (`src/main.js:390-395`): instead of returning `''`
for FAIR-with-empty-tooltip at `:393`, return a non-empty generic sentence such as
"Matchmaking was even — no single factor tipped it." (and, if `g.draft?.tooltip` is present on
the card, append it). That guarantees the badge's `title` is never empty at any of the three
render sites (`:1199`, `:3058`, `:1368`).

### Suggested regression tests (`tests/scoring.test.mjs`)

- Enemy 3 autofills → `verdict` is non-FAIR (`direction: 'favor'`), `verdictTooltip` non-empty.
- 5 blue lanes +4 GA each → `verdict` is NOT FAIR (or at least `verdictTooltip` non-empty when
  `winProb.blue !== 50`); asserting "FAIR implies non-empty tooltip whenever winProb ≠ 50/50"
  captures the issue directly.
- 4 countered lanes, no MM reasons → `verdict === 'FAIR'`, `winProb.blue !== 50`, and
  `verdictTooltip` names the draft cause.
- Symmetric 3-tier spread → `verdictTooltip` non-empty.
- Existing tests in `tests/scoring.test.mjs:183-196` (even lobby FAIR tooltip) stay unchanged.

## Out of scope / notes

- The v4.21 MM/draft split itself is intentional and should not be reverted; draft factors
  must stay out of the FAIR/NOT-FAIR verdict. Only the explanation (and the `reasons.length===0`
  short-circuit that skips the `netMM` threshold) is at fault.
- No network calls, Riot API usage, or GitHub issue edits were made for this audit.
