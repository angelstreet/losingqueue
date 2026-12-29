# GOAL-02 — Keep fairness and draft scoring accurate

**Status:** active
**Arbitrator:** the owner

A ranked Solo/Duo game (queue 420) gets a pre-game fairness verdict for the lobby the
matchmaker handed you, and a separate draft read for what the players picked. The win
probability bar may lean a different way than the fairness badge, because it predicts
the outcome from both. This goal keeps that split intact and gets an owner decision on
the two open scoring questions before any math changes.

## End state (success criteria)

- `fairness()` in `lib/riot.mjs` still decides `FAIR` / `NOT FAIR` from matchmaking
  signals only (lane strength, autofill, queued duos, and the other signals already in
  that function). The UI still labels `NOT FAIR` plus a `favor` direction as `FAVORED`.
- The `draft` field stays its own `GOOD` / `BAD` / `EVEN` verdict from counter picks and
  role-pair synergy. It never moves the matchmaking verdict.
- `winProb` may sum matchmaking and draft, and may disagree with the fairness badge.
  The performance score stays a finished-game /10 from the same in-game rating as
  MVP/ACE and the lobby ranking, and it never feeds fairness, draft, or win probability.
  A live lobby still has no score.
- [#9](https://github.com/angelstreet/losingqueue/issues/9) and
  [#10](https://github.com/angelstreet/losingqueue/issues/10) are closed with the owner's
  decision. If that decision changes behavior, `tests/scoring.test.mjs` covers it and
  CI is green.

## Exists today / Gap

- **Exists:** the split above is what ships, including on the live site (version 2.1.6,
  https://www.losingqueue.lol/). When no fairness reason has fired, the verdict is
  `FAIR` and the tooltip is empty, while win probability is computed separately and can
  already read 55/45 or more. A blowout lane is `|mmDelta| >= 30`; the summary keeps one
  of them via `Array.find`, so a second blowout lane is dropped. Neither case was
  changed when the scoring tests landed. `npm test` runs `tests/scoring.test.mjs` and
  `tests/promotion.test.mjs`.
- **Gap:** #9 and #10 are open questions, not confirmed bugs. #9 asks whether a lopsided
  win-probability bar should surface a reason or shift a `FAIR` verdict. #10 asks whether
  the summary should list every blowout lane.

## Guardrails

- Do not fold counter picks or role-pair synergy into the matchmaking verdict.
- Do not let the performance score, a build chip, or a pro example change fairness,
  draft, or win probability.
- Do not change thresholds, tooltip text, or which lanes the summary names until the
  owner decides #9 and #10. A heuristic can still be wrong about who wins; do not
  "fix" that by rewriting the verdict.
- Ranked Solo/Duo only. Do not pull ARAM or flex into the scoring path.
- Code changes go through a branch and a pull request, never directly to `main`. The
  project lead bot merges after review and green CI. Never commit or change secrets or
  environment variables in code. Deploys go through Vercel on merge to `main`.

## Arbitration gates

- Any change to verdict labels, thresholds, the one-line reason, or the tooltip.
- Closing #9 or #10, and any code change that claims to resolve either issue.
- Adding a signal (new chip, new stat, snapshot field) into `fairness()`, `draft`, or
  `winProb`.

## Active tasks

- [#9](https://github.com/angelstreet/losingqueue/issues/9) — `FAIR` can show an empty tooltip while the win-probability bar is already 55/45 or more.
- [#10](https://github.com/angelstreet/losingqueue/issues/10) — a second blowout lane is dropped from the fairness summary.

## Log

- 2026-12-03 — Goal created.
