# Roadmap

What has shipped, and what has not. Shipped snapshot features follow the project's existing
pattern: static per-patch files (`lib/*.mjs`, community-editable, regenerated with
`node scripts/refresh-snapshots.mjs`) feeding a live analysis that only ever calls the Riot API
at request time — never a third-party site.

## Shipped

### Performance score, independent of fairness
Finished games show a /10 performance score next to each player, from the same in-game rating
that already drives MVP/ACE and the #1–#10 lobby ranking (KDA, kill participation, damage share,
objective share, damage taken, CS, vision). It is normalized inside that lobby, shown regardless
of the FAIR / NOT FAIR / FAVORED verdict, and never feeds fairness, draft, or win probability.
Click the chip for the numbers behind the score. A live lobby has no final box score, so it
shows none.

### Meta and pro build reference per matchup
- Recommended keystone, core items, boots, and skill order per champion and role, from a
  per-patch snapshot (`lib/builds.mjs`) sourced from deeplol.gg — win rate and sample size
  included. A `build` chip on the matchup row expands it.
- A "pro example" line on that same panel when a tracked pro game exists for this champion
  against the enemy laner actually in the game (`lib/proExamples.mjs`, lolvvv.com). Thin samples
  stay an example, not a norm; a missing matchup shows nothing.

### Full-team draft synergy
`lib/duosynergy.mjs` stores all 10 role pairs (`ROLE_PAIRS`: every role with every later role,
from TOP+JUNGLE through BOTTOM+UTILITY). `PAIRS` is only an alias of the original bot-lane map.
Each same-team pair that has data feeds the `DRAFT` verdict (`GOOD` / `BAD` / `EVEN`) and a
per-lane synergy chip. That number never enters the matchmaking-fairness verdict, which stays
about what Riot handed you. Coverage is a top-10-per-champion list, not every possible pair; a
missing pair means no chip and no scoring adjustment.

## Under consideration (not started)

- **A trained comp-vs-comp win-probability model** from a large self-crawled Riot match
  dataset. A 1,000-game proof of concept confirmed the pipeline works (~650 bytes/game,
  ~65k games/day on a single dev key) but also confirmed that pairwise synergy needs
  10–20k+ games per pair to mean anything — the snapshot approach above gets most of the
  value without a crawler or a training pipeline. Revisit if the project ever needs
  live-collected, elo-specific data at real scale.
