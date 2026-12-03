# Losing Queue

**Was your League of Legends game actually winnable — or were you dropped into a losing queue?**

Enter a Riot ID, pick a game (or your **current live game**), and get a fairness verdict — **FAIR / NOT FAIR / FAVORED** — with a one-line reason and a lane-by-lane matchup table for all 10 players, computed from **pre-game data only** (what everyone looked like *before* the match started, not after).

> Free & open source (MIT).

<p align="center">
  <a href="docs/media/short-fr.mp4"><img src="docs/media/short-preview.gif" width="270" alt="15-second animated Short: the question 'Cette ranked était-elle jouable ?', a zoom into the player's row of the matchup table, the 41% / 59% pregame odds bar, DEFEAT then FAVORED verdicts, and a losingqueue.lol call to action"></a>
</p>

![A matchup card showing a NOT FAIR-verdict game: five lane rows with champion icons, GA scores and chips (autofill, OTP, smurf, duo, countered), a Favored column, and a team-footer win-probability bar](public/screenshot.png)
*A real analyzed game — matchmaking-side verdict (lane GA + queued duos) split from the draft-side read (counter picks and role-pair synergy), win probability bar, and per-player chips for autofill/OTP/smurf/duo/streaks.*

## Features

- 🎯 **Ranked Solo/Duo only** (queue 420) — ARAM and flex never pollute the data
- ⏪ **Pre-game form** for every player: W-L of their 5 ranked games *before* the analyzed match — current form lies, pre-game form doesn't
- ⚖️ **Symmetric lane-by-lane matchup table**: champion · player · GA per side, `EVEN` / `BLUE +n` / `RED +n` verdicts with role icons, favored-side tinting, and a TEAM footer with the overall call
- 🎲 **Matchmaking vs. draft, split apart**: the `FAIR / NOT FAIR / FAVORED` verdict is the lobby the matchmaker handed you (lane strength, autofill, queued duos); a separate `DRAFT` line (`GOOD` / `BAD` / `EVEN`) calls out counter-picks and role-pair synergy across the whole team — on the players, not the queue
- 📊 **Win probability bar**: a poker-style blue/red % split. It predicts the outcome from the matchmaking gap and the draft read together, so it can lean a different way than the fairness verdict
- 🤝 **Duo detection**: proven by *shared pre-game match IDs* (not guessed from names), with joint W-L record. Role-pair synergy on the `DRAFT` line is a champion snapshot, not proof two players queued together
- 🏷️ **At-a-glance chips** per player: `⚠️ autofill`, `OTP` / `OTP denied`, `🔗 duo`, `SMURF?`, `🔥/❄️` streaks, mastery %, rank·winrate tags, color-coded CS/min
- 👑 **MVP / ACE + 1st–10th** in-game performance ranking (KDA, kill participation, damage dealt share, **objective damage**, **damage taken** with an over-death guard, CS, vision — support- and tank-friendly)
- 📈 **Performance score**: a /10 chip on each matchup row and a Perf column in the details table, from the same stats as the ranking above and independent of the fairness verdict. Click the chip for the numbers behind it. Finished games only — a live lobby has no final box score
- 🧰 **Recommended build**: a `build` chip on the matchup row (keystone, core items, boots, skill order, with win rate and sample size) from a per-patch snapshot. If a tracked pro played that champion into this game's enemy laner, the panel adds their build as an example, not a stat
- 🚩 **"LOSING QUEUE?" streak badge** when a player's last 3+ analyzed games were *all* stacked against them, win or lose — the matchmaker pattern, not any one result
- 🔴 **Live game analysis** (spectator-v5): analyze your *current* lobby during loading screen — know by minute 2 which lanes are favored and where to play (roles inferred from each player's history)
- 🌆 **Dynamic background**: the searched player's most-played champion splash, low-opacity behind the whole page
- 📤 **Share cards**: a "Share" button captures the *actual rendered matchup card* (not a redrawn graphic) into a downloadable/clipboard-ready PNG, plus a one-click profile link and a per-game deep link that loads keylessly for anyone
- ⭐ **Bookmarked profiles** in the search field's dropdown; with **sign-in (Clerk)** they sync across devices
- 📜 **Analyzed history** per player with pagination beyond the last 10 games
- 🔓 **Keyless browsing**: any game analyzed once is cached (Turso) and viewable by anyone with zero Riot key, forever — deep links and profile links both resolve straight from that shared cache
- 🔑 **Bring-your-own-key**: paste your free Riot API key for unlimited analyses; keyless visitors get 3 free deep analyses/day (5 when signed in) on the shared key with a fair-use lock

## How it works

```
Vercel (free tier)
├── Vite static frontend
└── /api serverless functions (Node; only deps: @libsql/client, jose)
    ├── /api/matches    — recent ranked games + cached flags                  (~2s)
    ├── /api/analyze    — deep analysis of ONE game (~80 Riot calls)          (~20–60s, cached forever)
    ├── /api/live       — spectator-v5 lobby of the current game              (~20–60s, cached per game)
    ├── /api/history    — paged archive of analyzed games                     (instant)
    └── /api/bookmarks  — per-account bookmarks (Clerk JWT verified via JWKS)
Turso (free tier, SQLite over HTTP)
├── matches_raw   raw Riot match JSON (shared across all users)
├── analyses      verdicts + full player breakdowns
├── rate_lock     serializes shared-key usage across serverless instances
├── quota         per-IP / per-user daily limits
└── bookmarks     starred profiles per signed-in user
```

Live match data comes from the official [Riot Games API](https://developer.riotgames.com) — no scraping.

## Notes & limits

- Riot dev keys allow ~100 requests / 2 min. One uncached deep analysis ≈ 80 calls; back-to-back analyses on one key pause between games (the UI retries automatically).
- Spectator data has no assigned roles — live-game positions are inferred from each player's recent history and labeled as such.
- The GA score and verdicts are **heuristics**: a "NOT OK" lobby can still be won; the point is knowing when the queue — not you — decided the game.
- Tighten CORS / quotas before heavy public use, and mind [Riot's API policies](https://developer.riotgames.com/policies/general) beyond personal use.
- Champion meta and role-pair synergy (`lib/champstats.mjs`, `lib/duosynergy.mjs`, op.gg), recommended builds (`lib/builds.mjs`, deeplol.gg), and pro examples (`lib/proExamples.mjs`, lolvvv.com) are static per-patch snapshots — refresh them once per patch with `node scripts/refresh-snapshots.mjs`.

## License

[MIT](LICENSE) — do whatever you want, attribution appreciated.

*Losing Queue isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.*
