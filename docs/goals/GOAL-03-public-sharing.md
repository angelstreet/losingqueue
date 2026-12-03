# GOAL-03 — Keep public sharing honest

**Status:** active
**Arbitrator:** the owner

Version 2.1.6 is live at https://www.losingqueue.lol/. The site can turn one analyzed
game into a share card or a local promotion package (image, caption, optional Short).
The daily workflow that was supposed to generate that package produced no-op runs and
was disabled. This goal is the decision on that automation, plus the rule that anything
public still describes the analyzed game and stays unofficial.

## End state (success criteria)

- [#4](https://github.com/angelstreet/losingqueue/issues/4) is resolved the way the owner
  chooses: fix `.github/workflows/generate-promotion.yml` so a run actually generates one
  package, replace that workflow, or remove it.
- [#5](https://github.com/angelstreet/losingqueue/issues/5) is resolved: the branch
  `codex/promotion-isolated` is updated or deleted, as the owner decides.
- Sharing still uses the rendered analysis. `scripts/promotion/generate.mjs` does not
  calculate a second fairness score. YouTube and X publish workflows stay manual.
  `publish-youtube.mjs` and `publish-x.mjs` stay dry-run unless someone passes `--publish`.
  YouTube uploads in this implementation stay private.
- Public copy keeps the heuristic and the unofficial-not-endorsed-by-Riot disclosure.
  Template placeholders stay `{hook}`, `{verdict}`, and `{url}`.

## Exists today / Gap

- **Exists:** in-product Share and Create content (French or English, three tones),
  documented in `docs/PROMOTION.md` and `README.md`. Local generation is
  `npm run promo:generate` (`node scripts/promotion/generate.mjs`). Animated Shorts are
  `npm run promo:short`. `publish-youtube.yml` and `publish-x.yml` are
  `workflow_dispatch` only. CI does not run the promotion workflows.
- **Gap:** #4 records that the daily `generate-promotion.yml` schedule (`17 9 * * *`)
  never generated a package and that GitHub auto-disabled it for inactivity on
  2026-11-26. No decision yet on fix, replace, or remove. #5 records that
  `codex/promotion-isolated` is stale, with no decision on update or delete.

## Guardrails

- Do not pass `--publish`, re-enable the disabled schedule, or post to YouTube or X
  without an approved issue that says to publish.
- Do not commit or change secrets or environment variables in code. That includes
  `PROMOTION_AUTOMATION_TOKEN`, Turso credentials, YouTube tokens, X tokens, the Riot
  key, and Clerk secrets. Do not put them in issues, artifacts, or `VITE_*` names.
- Do not add factual claims in captions or translations beyond the analyzed match.
  No unsolicited replies, comments, mentions, or repeated near-identical posts.
- The exported share image hides player Riot IDs unless the searched player opts in
  to showing their own. Do not check a screenshot with other players' names into the repo.
- Code changes go through a branch and a pull request, never directly to `main`. The
  project lead bot merges after review and green CI. Deploys go through Vercel on merge
  to `main`.

## Arbitration gates

- Choosing fix, replace, or remove for promotion automation (#4).
- Deleting or rewriting `codex/promotion-isolated` (#5).
- Any live publish, any new scheduled workflow, and any change to upload privacy.
- Tightening CORS or quotas. `README.md` flags that as required before heavy public use;
  it is not approved by this goal.

## Active tasks

- [#4](https://github.com/angelstreet/losingqueue/issues/4) — decide whether to fix, replace, or remove promotion automation.
- [#5](https://github.com/angelstreet/losingqueue/issues/5) — delete or update the stale `codex/promotion-isolated` branch.

## Log

- 2026-12-03 — Goal created.
