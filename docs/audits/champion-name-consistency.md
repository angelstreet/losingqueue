# Champion-name consistency across the static data files

Read-only audit of `lib/counters.mjs`, `lib/builds.mjs`, `lib/champstats.mjs`, `lib/duosynergy.mjs` and `lib/proExamples.mjs` at commit `8917769`.

## Result

- **Spelling is consistent.** The five files use 173 distinct names between them. No two differ only by case or punctuation.
- **No display names** (such as "Wukong", "Kai'Sa", "Renata Glasc") are used as keys or champion entries.
- **No duplicates**: no repeated object key in any file, no repeated entry in any counter list.
- **One suspicious gap:** `proExamples` has no key for 21 champions, and each of them has a display name that differs from its internal name (see below).
- The other gaps are listed below.

## Counts per file

"Missing" is measured against the 173-name union.

| File | Champions named | Missing |
|---|---|---|
| `lib/counters.mjs` | 170 | 3 |
| `lib/builds.mjs` | 166 | 7 |
| `lib/champstats.mjs` | 172 | 1 |
| `lib/duosynergy.mjs` | 119 | 54 |
| `lib/proExamples.mjs` | 173 | 0 |

| Name set | Count | Missing |
|---|---|---|
| counters keys | 170 | 3 |
| counters entries | 86 | 87 |
| builds keys | 166 | 7 |
| champstats keys | 172 | 1 |
| duosynergy halves | 119 | 54 |
| proExamples keys | 152 | 21 |
| proExamples opponents | 169 | 4 |

## Suspicious names and gaps

### 1. proExamples keys: 21 champions, probably a fetch bug

AurelionSol, Belveth, Chogath, DrMundo, JarvanIV, KSante, Kaisa, Khazix, KogMaw, Leblanc, LeeSin, MasterYi, MissFortune, MonkeyKing, Nunu, RekSai, Renata, TahmKench, TwistedFate, Velkoz, XinZhao

All 21 appear as `opponent` values in the same file, so pro games involving them exist. All 21 have a display name that differs from the internal name (space, apostrophe, capitalisation, or a different word: Wukong, Renata Glasc, Nunu & Willump). `scripts/refresh-snapshots.mjs` builds the lolvvv URL from the display name, so the likely cause is that the site expects another form. This was **not verified**: it needs a request to lolvvv, which this audit did not make. The file header says an absent champion simply has no pro games, which is doubtful for champions such as LeeSin or Kaisa. Effect: no pro example is shown for these champions.

### 2. champstats: Nunu

The only name absent from `STATS` (172 of 173, as its header says). Possible cause, **not verified**: the script's row regex rejects a backslash in the champion name, and "Nunu & Willump" may arrive with "&" escaped as `\u0026`.

### 3. counters: no key for Locke, Yunara, Zaahen

They are also in no counter list, so a lane against them never gets a counter penalty. The matrix is hand-curated.

### 4. builds: Amumu, Ivern, Nilah, Quinn, Taric, Trundle, Udyr

The header states 166 of 173. A role is dropped when an item or rune id does not resolve; the per-champion reason was not determined.

### 5. duosynergy: 54 champions in no pair

Expected from the design: it keeps only top-10 partners for a curated pool of champions.

### 6. counters entries and proExamples opponents

Only 86 champions appear inside a counter list; this follows from the hand-curated, one-direction matrix. Briar, Morgana, Nilah and Rammus never appear as a pro-example opponent.

### 7. Fiddlesticks

All five files use `Fiddlesticks`. Match-v5 can return `FiddleSticks`; `lib/riot.mjs` already normalises it (`CHAMPION_NAME_FIXUPS`). No data change is needed.

### Names with inner capitals (correct internal names, not display names)

AurelionSol, DrMundo, JarvanIV, KogMaw, LeeSin, MasterYi, MissFortune, MonkeyKing, RekSai, TahmKench, TwistedFate, XinZhao. Lower-cased forms such as Belveth, Chogath, Kaisa, Khazix, Leblanc and Velkoz are also the internal names.

## Missing names by set

### counters keys: 3 missing

Locke, Yunara, Zaahen

### counters entries: 87 missing

Aatrox, Akali, Akshan, Alistar, Ambessa, Amumu, Anivia, Aphelios, AurelionSol, Aurora, Azir, Belveth, Briar, Cassiopeia, Evelynn, Ezreal, Fiddlesticks, Garen, Gragas, Gwen, Heimerdinger, Hwei, Ivern, Jhin, Jinx, KSante, Kalista, Karthus, Kayn, Kled, KogMaw, Locke, Lux, Maokai, MasterYi, Mel, Milio, MissFortune, MonkeyKing, Mordekaiser, Naafiri, Nasus, Neeko, Nilah, Orianna, Ornn, Qiyana, Rakan, RekSai, Rell, Renata, Ryze, Senna, Seraphine, Sett, Shaco, Shen, Singed, Sion, Smolder, Sona, Soraka, Swain, Sylas, Syndra, TahmKench, Taliyah, Taric, Trundle, Tryndamere, TwistedFate, Twitch, Udyr, Urgot, Veigar, Vex, Viego, Viktor, Volibear, Xayah, Yone, Yorick, Yunara, Yuumi, Zaahen, Zilean, Zoe

### builds keys: 7 missing

Amumu, Ivern, Nilah, Quinn, Taric, Trundle, Udyr

### champstats keys: 1 missing

Nunu

### duosynergy halves: 54 missing

Ambessa, Amumu, Anivia, AurelionSol, Aurora, Belveth, Brand, Briar, DrMundo, Gangplank, Gwen, Heimerdinger, Hwei, KSante, Kassadin, Kayle, Kennen, Kled, Malzahar, Maokai, Mel, Neeko, Nilah, Nunu, Olaf, Poppy, Quinn, Rammus, RekSai, Riven, Ryze, Shyvana, Singed, Sion, Skarner, Swain, Taliyah, Teemo, Trundle, Tryndamere, Udyr, Urgot, Velkoz, Vex, Vladimir, Warwick, XinZhao, Yorick, Zaahen, Zac, Ziggs, Zilean, Zoe, Zyra

### proExamples keys: 21 missing

AurelionSol, Belveth, Chogath, DrMundo, JarvanIV, KSante, Kaisa, Khazix, KogMaw, Leblanc, LeeSin, MasterYi, MissFortune, MonkeyKing, Nunu, RekSai, Renata, TahmKench, TwistedFate, Velkoz, XinZhao

### proExamples opponents: 4 missing

Briar, Morgana, Nilah, Rammus

## Per-file matrix

Every name absent from at least one file (58 of 173). The other 115 are in all five.

| Champion | counters | builds | champstats | duosynergy | proExamples |
|---|---|---|---|---|---|
| Ambessa | yes | yes | yes | **no** | yes |
| Amumu | yes | **no** | yes | **no** | yes |
| Anivia | yes | yes | yes | **no** | yes |
| AurelionSol | yes | yes | yes | **no** | opponent only |
| Aurora | yes | yes | yes | **no** | yes |
| Belveth | yes | yes | yes | **no** | opponent only |
| Brand | yes | yes | yes | **no** | yes |
| Briar | yes | yes | yes | **no** | yes |
| DrMundo | yes | yes | yes | **no** | opponent only |
| Gangplank | yes | yes | yes | **no** | yes |
| Gwen | yes | yes | yes | **no** | yes |
| Heimerdinger | yes | yes | yes | **no** | yes |
| Hwei | yes | yes | yes | **no** | yes |
| Ivern | yes | **no** | yes | yes | yes |
| KSante | yes | yes | yes | **no** | opponent only |
| Kassadin | yes | yes | yes | **no** | yes |
| Kayle | yes | yes | yes | **no** | yes |
| Kennen | yes | yes | yes | **no** | yes |
| Kled | yes | yes | yes | **no** | yes |
| Locke | **no** | yes | yes | yes | yes |
| Malzahar | yes | yes | yes | **no** | yes |
| Maokai | yes | yes | yes | **no** | yes |
| Mel | yes | yes | yes | **no** | yes |
| Neeko | yes | yes | yes | **no** | yes |
| Nilah | yes | **no** | yes | **no** | yes |
| Nunu | yes | yes | **no** | **no** | opponent only |
| Olaf | yes | yes | yes | **no** | yes |
| Poppy | yes | yes | yes | **no** | yes |
| Quinn | yes | **no** | yes | **no** | yes |
| Rammus | yes | yes | yes | **no** | yes |
| RekSai | yes | yes | yes | **no** | opponent only |
| Riven | yes | yes | yes | **no** | yes |
| Ryze | yes | yes | yes | **no** | yes |
| Shyvana | yes | yes | yes | **no** | yes |
| Singed | yes | yes | yes | **no** | yes |
| Sion | yes | yes | yes | **no** | yes |
| Skarner | yes | yes | yes | **no** | yes |
| Swain | yes | yes | yes | **no** | yes |
| Taliyah | yes | yes | yes | **no** | yes |
| Taric | yes | **no** | yes | yes | yes |
| Teemo | yes | yes | yes | **no** | yes |
| Trundle | yes | **no** | yes | **no** | yes |
| Tryndamere | yes | yes | yes | **no** | yes |
| Udyr | yes | **no** | yes | **no** | yes |
| Urgot | yes | yes | yes | **no** | yes |
| Velkoz | yes | yes | yes | **no** | opponent only |
| Vex | yes | yes | yes | **no** | yes |
| Vladimir | yes | yes | yes | **no** | yes |
| Warwick | yes | yes | yes | **no** | yes |
| XinZhao | yes | yes | yes | **no** | opponent only |
| Yorick | yes | yes | yes | **no** | yes |
| Yunara | **no** | yes | yes | yes | yes |
| Zaahen | **no** | yes | yes | **no** | yes |
| Zac | yes | yes | yes | **no** | yes |
| Ziggs | yes | yes | yes | **no** | yes |
| Zilean | yes | yes | yes | **no** | yes |
| Zoe | yes | yes | yes | **no** | yes |
| Zyra | yes | yes | yes | **no** | yes |

## Method

1. Imported the five modules with Node and collected: `COUNTERS` keys and entries, `BUILDS` keys, `STATS` keys, both halves of every `ROLE_PAIRS` key (10 role pairs; `PAIRS` is an alias of `BOTTOM+UTILITY` and is not counted twice), `EXAMPLES` keys and each example's `opponent`.
2. Compared each set with the union of all of them.
3. Flagged names containing anything but letters, and names equal after lower-casing and stripping punctuation.
4. Parsed the source with Rollup's `parseAst` to find duplicate object keys (an import would silently keep only the last) and duplicate counter-list entries.
5. Read file headers, `lib/riot.mjs` and `scripts/refresh-snapshots.mjs` for context.

## Limits

- No Riot or Data Dragon request was made and no local copy of the roster was used. The union of 173 matches the roster size the file headers state, but a champion absent from all five files, or a wrong name used identically everywhere, would not be detected.
- Comments and non-champion strings (items, runes, pro names) were not audited.
