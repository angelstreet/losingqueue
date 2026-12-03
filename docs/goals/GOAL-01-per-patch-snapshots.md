# GOAL-01 — Keep per-patch snapshots current

**Status:** active
**Arbitrator:** the owner

Champion meta, role-pair synergy, recommended builds, and pro examples are static
per-patch files. A live analysis calls the Riot API only at request time, never a
third-party site. This goal keeps those four files on the patch their sources are
reporting, regenerated with the existing script and reviewed like any other change.

## End state (success criteria)

- `lib/champstats.mjs` and `lib/duosynergy.mjs` export a `PATCH` that matches the patch
  op.gg was reporting when they were last fetched.
- `lib/builds.mjs` exports a `PATCH` equal to the Data Dragon `game_version` sent to
  deeplol.gg for that same refresh. `lib/proExamples.mjs` rows come from that refresh
  and carry the patch lolvvv reported.
- The refresh command is `node scripts/refresh-snapshots.mjs`. A real overwrite lands
  only through a branch and a pull request. `npm test` and `vite build` stay green
  (CI in `.github/workflows/ci.yml` runs `npm test` and `npx vite build`).
- A champion, pair, role, or example the sources do not have stays absent. The UI shows
  nothing for it. No file invents a win rate, sample size, or pro game.

## Exists today / Gap

- **Exists:** all four files, fetched 2026-12-03. `champstats` and `duosynergy` are on
  patch `16.23.1` (172 of 173 champions in `STATS`). `builds` is on `16.23` (166 of 173
  champions, 218 champion+role builds). Pro examples are tagged `16.23` (152 of 173
  champions, 1511 games) and are an illustration, not a win-rate stat. Duo coverage is
  a top-10-per-champion list, not every pair. Sources: op.gg, deeplol.gg, lolvvv.com.
  `node scripts/refresh-snapshots.mjs --dry-run` fetches and diffs without writing `lib/`.
- **Gap:** nothing in CI refreshes the files. The next patch stays stale until someone
  runs the script and opens a pull request. A missing pair already means no synergy
  chip and no scoring adjustment; that limit is the shipped design, not a backlog item.

## Guardrails

- Do not call op.gg, deeplol.gg, or lolvvv.com from `api/` or the request path. Live
  match data stays the official Riot API.
- The four files are curated and may be edited, but a win rate, game count, or pro
  example that the source did not return stays absent. A patch bump goes through
  `node scripts/refresh-snapshots.mjs`, not a hand-written number.
- Synergy from `lib/duosynergy.mjs` feeds the draft read only. It does not enter the
  matchmaking-fairness verdict. Champion meta is context, not a fairness input.
- Code changes go through a branch and a pull request, never directly to `main`. The
  project lead bot merges after review and green CI. Never commit or change secrets or
  environment variables in code. Deploys go through Vercel on merge to `main`.

## Arbitration gates

- Changing which sources the four files come from, or adding a fifth snapshot.
- Treating thin pro-example samples as a norm, or widening duo coverage past the
  top-10-per-champion list.
- Any refresh that would also change scoring, the fairness verdict, or the draft verdict.

## Active tasks

- (none)

## Log

- 2026-12-03 — Goal created.
