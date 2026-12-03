# GOAL-04 — Comp-vs-comp win probability

**Status:** paused
**Arbitrator:** the owner

`ROADMAP.md` lists a trained comp-vs-comp win-probability model as under consideration
and not started. A small proof of concept showed a self-crawled Riot match set can be
collected, and also showed that pairwise synergy needs far more games than that proof
collected. The shipped per-patch snapshots cover most of the same product value without
a crawler or a training pipeline. This goal stays paused until the owner decides the
product needs live-collected, elo-specific data at that scale.

## End state (success criteria)

- The goal stays paused, and no crawl, dataset, or model lands, unless the owner sets
  **Status** back to `active`.
- If it is reactivated, the end state is a model trained on a self-crawled Riot match
  dataset, used only where the roadmap says the snapshots are not enough: live-collected,
  elo-specific comp-vs-comp data. Pairwise synergy in that model is not treated as
  meaningful below the sample size the roadmap already names (10–20k+ games per pair).
- Until then, win probability remains the heuristic already in `lib/riot.mjs` (GOAL-02),
  fed by the snapshots in GOAL-01.

## Exists today / Gap

- **Exists:** the roadmap's proof of concept. A 1,000-game crawl confirmed the pipeline
  (about 650 bytes per game, about 65k games per day on a single dev key) and confirmed
  that pairwise synergy at that volume does not mean anything. Shipped win probability
  is the logistic in `fairness()`, not a trained model. Dev-key limit in `README.md` is
  about 100 requests per 2 minutes.
- **Gap:** no crawler, no training pipeline, and no elo-specific model in the repo. The
  roadmap says to revisit only if the project needs that data at real scale. That
  condition is not met.

## Guardrails

- Do not add a match crawler, a stored match dataset, or a training job while this goal
  is paused. Do not treat the 1,000-game proof of concept as approval to continue.
- Do not put a third-party stats site on the request path, and do not burn the shared
  Riot key on a crawl. One uncached deep analysis is already about 80 Riot calls.
- Do not replace the shipped win-probability bar with a model score.
- Code changes go through a branch and a pull request, never directly to `main`. The
  project lead bot merges after review and green CI. Never commit or change secrets or
  environment variables in code. Deploys go through Vercel on merge to `main`.

## Arbitration gates

- Setting this goal from `paused` to `active`.
- Any crawl, new match store, or training run, including a "small" follow-up to the
  proof of concept.
- Changing the live win-probability formula. That is GOAL-02, and it still needs its
  own approval.

## Active tasks

- (none)

## Log

- 2026-12-03 — Goal created. Status paused: roadmap item is not started.
