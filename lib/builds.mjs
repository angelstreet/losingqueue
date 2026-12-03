// lib/builds.mjs — static per-patch recommended-build snapshot (same philosophy as
// lib/champstats.mjs and lib/duosynergy.mjs: a curated, community-editable data file rather than
// a live API call).
//
// Source: https://b2c-api-cdn.deeplol.gg/champion/build (deeplol.gg's public soloq-build API,
// platform_id=KR, tier=Emerald+ — no auth/key required). Fetched 2026-12-03 via
// scripts/refresh-snapshots.mjs. Patch: 16.23 (the game_version sent in the request, derived
// from Data Dragon's current version at fetch time).
//
// Keyed by match-v5's internal championName (see lib/counters.mjs's header for the Wukong ->
// MonkeyKing style id quirks — same id space used here), then by Riot's teamPosition
// (TOP/JUNGLE/MIDDLE/BOTTOM/UTILITY — deeplol.gg's own lane labels are Top/Jungle/Middle/Bot/
// Supporter/Aram; Aram is dropped since it's a different map/queue, not a Summoner's Rift role).
// Only the roles a champion's own deeplol.gg response actually lists are present — no role
// assumptions hardcoded here.
//
// Each role stores the single most-played build variant: keystone name, up to 2 core items
// (deeplol's own "main item" first, then the next distinct item from its build order), boots,
// skill-max order (Q/W/E, R excluded), and that variant's own win_rate/games — so a low-sample
// build isn't shown with false confidence. Rune/item ids are resolved to names via Data Dragon's
// item.json and runesReforged.json for this same patch; an id that patch doesn't recognize
// (e.g. a brand-new item) drops that whole role rather than storing a partial or wrong build —
// same "missing data -> no display, never a fabricated number" rule as champstats.mjs.
//
// 166 of 173 real champions matched, 218 champion+role builds total.
//
// Refresh cadence: once per patch, alongside champstats.mjs/duosynergy.mjs. Run
// `node scripts/refresh-snapshots.mjs` to regenerate all four files from their live sources.
export const PATCH = '16.23';

export const BUILDS = {
  Aatrox: {
    JUNGLE: { keystone: "Conqueror", items: ["Voltaic Cyclosword","Sundered Sky"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 48.8, games: 1125 },
    TOP: { keystone: "Conqueror", items: ["Spear of Shojin","Sundered Sky"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.3, games: 8228 },
  },
  Ahri: {
    MIDDLE: { keystone: "Electrocute", items: ["Malignance","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 51.9, games: 23026 },
  },
  Akali: {
    MIDDLE: { keystone: "Electrocute", items: ["Hextech Gunblade","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 50.9, games: 29419 },
    TOP: { keystone: "Electrocute", items: ["Hextech Gunblade","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 51.1, games: 10141 },
  },
  Akshan: {
    MIDDLE: { keystone: "Press the Attack", items: ["The Collector","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 52.2, games: 3697 },
  },
  Alistar: {
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 53.5, games: 9874 },
  },
  Ambessa: {
    JUNGLE: { keystone: "Conqueror", items: ["Profane Hydra","Voltaic Cyclosword"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 48.3, games: 1473 },
    TOP: { keystone: "Grasp of the Undying", items: ["Eclipse","Spear of Shojin"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 49.7, games: 13963 },
  },
  Anivia: {
    MIDDLE: { keystone: "Electrocute", items: ["Rod of Ages","Archangel's Staff"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 51.2, games: 4967 },
    TOP: { keystone: "Deathfire Touch", items: ["Rod of Ages","Archangel's Staff"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 52.6, games: 1049 },
  },
  Annie: {
    MIDDLE: { keystone: "Electrocute", items: ["Malignance","Hextech Rocketbelt"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 54.7, games: 5375 },
  },
  Aphelios: {
    BOTTOM: { keystone: "Press the Attack", items: ["The Collector","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 49.9, games: 8431 },
  },
  Ashe: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Hexoptics C44","Phantom Dancer"], boots: "Berserker's Greaves", skillOrder: ["W","Q","E"], winRate: 50.8, games: 11493 },
  },
  AurelionSol: {
    MIDDLE: { keystone: "Deathfire Touch", items: ["Rylai's Crystal Scepter","Liandry's Torment"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 53, games: 2748 },
  },
  Aurora: {
    MIDDLE: { keystone: "Electrocute", items: ["Stormsurge","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 54.6, games: 6232 },
  },
  Azir: {
    MIDDLE: { keystone: "Press the Attack", items: ["Nashor's Tooth","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["W","Q","E"], winRate: 50.1, games: 6503 },
  },
  Bard: {
    UTILITY: { keystone: "Electrocute", items: ["Locket of the Iron Solari","Bloodsong"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 51.8, games: 11051 },
  },
  Belveth: {
    JUNGLE: { keystone: "Lethal Tempo", items: ["Kraken Slayer","Blade of The Ruined King"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 55, games: 1983 },
  },
  Blitzcrank: {
    UTILITY: { keystone: "Glacial Augment", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 52.9, games: 15471 },
  },
  Brand: {
    UTILITY: { keystone: "Deathfire Touch", items: ["Rylai's Crystal Scepter","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["W","Q","E"], winRate: 51.4, games: 1414 },
  },
  Braum: {
    UTILITY: { keystone: "Guardian", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 54.3, games: 11324 },
  },
  Briar: {
    JUNGLE: { keystone: "Press the Attack", items: ["The Collector","Titanic Hydra"], boots: "Plated Steelcaps", skillOrder: ["W","Q","E"], winRate: 51.1, games: 2894 },
  },
  Caitlyn: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Hexoptics C44","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 47.7, games: 14279 },
  },
  Camille: {
    TOP: { keystone: "Grasp of the Undying", items: ["Trinity Force","Ravenous Hydra"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.3, games: 15875 },
    UTILITY: { keystone: "Hail of Blades", items: ["Experimental Hexplate","Bloodsong"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 50.8, games: 3534 },
  },
  Cassiopeia: {
    MIDDLE: { keystone: "Deathfire Touch", items: ["Rod of Ages","Archangel's Staff"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 49.6, games: 4942 },
  },
  Chogath: {
    JUNGLE: { keystone: "Hail of Blades", items: ["Heartsteel","Dead Man's Plate"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 51.2, games: 8692 },
    TOP: { keystone: "Grasp of the Undying", items: ["Heartsteel","Thornmail"], boots: "Plated Steelcaps", skillOrder: ["E","Q","W"], winRate: 51.7, games: 1095 },
  },
  Corki: {
    BOTTOM: { keystone: "Conqueror", items: ["Essence Reaver","The Collector"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.2, games: 18350 },
    MIDDLE: { keystone: "Conqueror", items: ["Trinity Force","Manamune"], boots: "Mercury's Treads", skillOrder: ["Q","E","W"], winRate: 48.7, games: 836 },
  },
  Darius: {
    TOP: { keystone: "Conqueror", items: ["Stridebreaker","Sterak's Gage"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.9, games: 4462 },
  },
  Diana: {
    JUNGLE: { keystone: "Conqueror", items: ["Dusk and Dawn","Riftmaker"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 48.7, games: 2874 },
    MIDDLE: { keystone: "Electrocute", items: ["Stormsurge","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 51, games: 4626 },
  },
  DrMundo: {
    TOP: { keystone: "Grasp of the Undying", items: ["Heartsteel","Warmog's Armor"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 51, games: 7331 },
  },
  Draven: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Bloodthirster","The Collector"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 52.9, games: 4582 },
  },
  Ekko: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Dusk and Dawn","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 52.4, games: 7524 },
    MIDDLE: { keystone: "Hail of Blades", items: ["Dusk and Dawn","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 54.5, games: 6542 },
  },
  Elise: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 52.5, games: 5262 },
    UTILITY: { keystone: "Electrocute", items: ["Stormsurge","Bloodsong"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 54.7, games: 1774 },
  },
  Evelynn: {
    JUNGLE: { keystone: "Electrocute", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 49.7, games: 7629 },
  },
  Ezreal: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Trinity Force","Manamune"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 48.6, games: 84413 },
    MIDDLE: { keystone: "Electrocute", items: ["Hextech Gunblade","Stormsurge"], boots: "Sorcerer's Shoes", skillOrder: ["E","W","Q"], winRate: 45.1, games: 9085 },
    UTILITY: { keystone: "First Strike", items: ["Umbral Glaive","Bloodsong"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 44.3, games: 992 },
  },
  Fiddlesticks: {
    JUNGLE: { keystone: "Electrocute", items: ["Malignance","Zhonya's Hourglass"], boots: "Sorcerer's Shoes", skillOrder: ["W","Q","E"], winRate: 51.6, games: 1046 },
  },
  Fiora: {
    TOP: { keystone: "Press the Attack", items: ["Ravenous Hydra","Trinity Force"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.2, games: 8390 },
  },
  Fizz: {
    JUNGLE: { keystone: "Press the Attack", items: ["Dusk and Dawn","Nashor's Tooth"], boots: "Sorcerer's Shoes", skillOrder: ["W","E","Q"], winRate: 54.1, games: 2904 },
    MIDDLE: { keystone: "Electrocute", items: ["Blackfire Torch","Zhonya's Hourglass"], boots: "Sorcerer's Shoes", skillOrder: ["E","W","Q"], winRate: 52.5, games: 6024 },
  },
  Galio: {
    MIDDLE: { keystone: "Stormraider's Surge", items: ["Hextech Rocketbelt","Imperial Mandate"], boots: "Mercury's Treads", skillOrder: ["Q","W","E"], winRate: 51.5, games: 9643 },
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Plated Steelcaps", skillOrder: ["W","E","Q"], winRate: 53.7, games: 2827 },
  },
  Gangplank: {
    TOP: { keystone: "Deathfire Touch", items: ["Essence Reaver","The Collector"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.3, games: 14161 },
  },
  Garen: {
    TOP: { keystone: "Conqueror", items: ["Stridebreaker","Phantom Dancer"], boots: "Berserker's Greaves", skillOrder: ["E","Q","W"], winRate: 50.7, games: 9049 },
  },
  Gnar: {
    TOP: { keystone: "Lethal Tempo", items: ["Trinity Force","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 51.5, games: 9502 },
  },
  Gragas: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 51.9, games: 1753 },
    TOP: { keystone: "Stormraider's Surge", items: ["Rod of Ages","Winter's Approach"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 49.3, games: 2673 },
  },
  Graves: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Youmuu's Ghostblade","The Collector"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 50, games: 8956 },
  },
  Gwen: {
    TOP: { keystone: "Conqueror", items: ["Riftmaker","Nashor's Tooth"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 50.2, games: 4406 },
  },
  Hecarim: {
    JUNGLE: { keystone: "Stormraider's Surge", items: ["Spear of Shojin","Death's Dance"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 49.9, games: 15458 },
  },
  Heimerdinger: {
    TOP: { keystone: "Conqueror", items: ["Blackfire Torch","Liandry's Torment"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 50.4, games: 1468 },
  },
  Hwei: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Blackfire Torch","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 52.2, games: 7406 },
  },
  Illaoi: {
    TOP: { keystone: "Grasp of the Undying", items: ["Black Cleaver","Iceborn Gauntlet"], boots: "Plated Steelcaps", skillOrder: ["E","Q","W"], winRate: 53.4, games: 1831 },
  },
  Irelia: {
    MIDDLE: { keystone: "Conqueror", items: ["Blade of The Ruined King","Kraken Slayer"], boots: "Gluttonous Greaves", skillOrder: ["Q","W","E"], winRate: 50.7, games: 11929 },
    TOP: { keystone: "Conqueror", items: ["Blade of The Ruined King","Hullbreaker"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 53.1, games: 21919 },
  },
  Janna: {
    UTILITY: { keystone: "Summon Aery", items: ["Moonstone Renewer","Dream Maker"], boots: "Boots of Swiftness", skillOrder: ["E","W","Q"], winRate: 52, games: 972 },
  },
  JarvanIV: {
    JUNGLE: { keystone: "Conqueror", items: ["Black Cleaver","Death's Dance"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.4, games: 12724 },
  },
  Jax: {
    TOP: { keystone: "Lethal Tempo", items: ["Trinity Force","Sundered Sky"], boots: "Plated Steelcaps", skillOrder: ["W","E","Q"], winRate: 52.9, games: 11288 },
  },
  Jayce: {
    JUNGLE: { keystone: "First Strike", items: ["Voltaic Cyclosword","Bastionbreaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 47.7, games: 25364 },
    MIDDLE: { keystone: "Stormraider's Surge", items: ["Youmuu's Ghostblade","Manamune"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 51.7, games: 1705 },
    TOP: { keystone: "Stormraider's Surge", items: ["Youmuu's Ghostblade","Manamune"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 51.1, games: 12964 },
  },
  Jhin: {
    BOTTOM: { keystone: "Fleet Footwork", items: ["Hubris","Phantom Dancer"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 51.6, games: 61241 },
  },
  Jinx: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Hexoptics C44","Runaan's Hurricane"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 51.6, games: 17510 },
  },
  KSante: {
    TOP: { keystone: "Grasp of the Undying", items: ["Iceborn Gauntlet","Unending Despair"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 48.9, games: 15584 },
  },
  Kaisa: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Kraken Slayer","Guinsoo's Rageblade"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 51.3, games: 86112 },
  },
  Kalista: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Statikk Shiv","Guinsoo's Rageblade"], boots: "Gluttonous Greaves", skillOrder: ["E","Q","W"], winRate: 51.2, games: 16750 },
  },
  Karma: {
    UTILITY: { keystone: "Summon Aery", items: ["Echoes of Helia","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 50, games: 10772 },
  },
  Karthus: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Blackfire Torch","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 52, games: 4074 },
  },
  Kassadin: {
    MIDDLE: { keystone: "Electrocute", items: ["Malignance","Archangel's Staff"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 50.5, games: 4145 },
  },
  Katarina: {
    MIDDLE: { keystone: "Electrocute", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 54.4, games: 12377 },
  },
  Kayle: {
    TOP: { keystone: "Press the Attack", items: ["Nashor's Tooth","Dusk and Dawn"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 53.6, games: 1790 },
  },
  Kayn: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Voltaic Cyclosword","Axiom Arc"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 51.5, games: 3052 },
  },
  Kennen: {
    TOP: { keystone: "Electrocute", items: ["Hextech Rocketbelt","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 52.4, games: 4672 },
  },
  Khazix: {
    JUNGLE: { keystone: "First Strike", items: ["Umbral Glaive","Voltaic Cyclosword"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 50.9, games: 7565 },
  },
  Kindred: {
    JUNGLE: { keystone: "Press the Attack", items: ["Kraken Slayer","The Collector"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 51.3, games: 4754 },
  },
  Kled: {
    TOP: { keystone: "Conqueror", items: ["Titanic Hydra","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 53.3, games: 3299 },
  },
  KogMaw: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Guinsoo's Rageblade","Navori Flickerblade"], boots: "Berserker's Greaves", skillOrder: ["W","Q","E"], winRate: 52, games: 3259 },
  },
  Leblanc: {
    MIDDLE: { keystone: "Electrocute", items: ["Luden's Echo","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["W","Q","E"], winRate: 51.4, games: 19019 },
    UTILITY: { keystone: "Electrocute", items: ["Luden's Echo","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["W","Q","E"], winRate: 48.2, games: 2047 },
  },
  LeeSin: {
    JUNGLE: { keystone: "Conqueror", items: ["Eclipse","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 51.1, games: 71190 },
  },
  Leona: {
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Plated Steelcaps", skillOrder: ["W","E","Q"], winRate: 53, games: 21431 },
  },
  Lillia: {
    JUNGLE: { keystone: "Conqueror", items: ["Liandry's Torment","Riftmaker"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 53.3, games: 15861 },
  },
  Lissandra: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Malignance","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 52, games: 5744 },
  },
  Locke: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 47.8, games: 5950 },
    MIDDLE: { keystone: "Electrocute", items: ["Lich Bane","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 50.2, games: 15532 },
  },
  Lucian: {
    BOTTOM: { keystone: "Press the Attack", items: ["Essence Reaver","Navori Flickerblade"], boots: "Gluttonous Greaves", skillOrder: ["Q","E","W"], winRate: 51.1, games: 30870 },
  },
  Lulu: {
    UTILITY: { keystone: "Summon Aery", items: ["Ardent Censer","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["E","W","Q"], winRate: 51.7, games: 26865 },
  },
  Lux: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Luden's Echo","Stormsurge"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 50.2, games: 4337 },
    UTILITY: { keystone: "Arcane Comet", items: ["Luden's Echo","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 50.7, games: 12031 },
  },
  Malphite: {
    TOP: { keystone: "Arcane Comet", items: ["Sunfire Aegis","Thornmail"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 54.2, games: 8119 },
  },
  Malzahar: {
    MIDDLE: { keystone: "Deathfire Touch", items: ["Blackfire Torch","Liandry's Torment"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 51.1, games: 6844 },
  },
  Maokai: {
    TOP: { keystone: "Grasp of the Undying", items: ["Sunfire Aegis","Winter's Approach"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 51.6, games: 744 },
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Solstice Sleigh"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 53.6, games: 3667 },
  },
  MasterYi: {
    JUNGLE: { keystone: "Lethal Tempo", items: ["Kraken Slayer","Guinsoo's Rageblade"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 51.6, games: 5612 },
  },
  Mel: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Luden's Echo","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 50, games: 1415 },
  },
  Milio: {
    UTILITY: { keystone: "Summon Aery", items: ["Echoes of Helia","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["E","W","Q"], winRate: 50.3, games: 5718 },
  },
  MissFortune: {
    BOTTOM: { keystone: "Press the Attack", items: ["Bloodthirster","The Collector"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 52.3, games: 12572 },
  },
  MonkeyKing: {
    JUNGLE: { keystone: "Conqueror", items: ["Trinity Force","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.2, games: 25713 },
    TOP: { keystone: "Conqueror", items: ["Trinity Force","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.2, games: 1447 },
  },
  Mordekaiser: {
    TOP: { keystone: "Conqueror", items: ["Riftmaker","Dusk and Dawn"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.5, games: 5268 },
  },
  Morgana: {
    UTILITY: { keystone: "Arcane Comet", items: ["Liandry's Torment","Zaz'Zak's Realmspike"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 51.2, games: 2332 },
  },
  Naafiri: {
    JUNGLE: { keystone: "Conqueror", items: ["Voltaic Cyclosword","Black Cleaver"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 51.8, games: 24231 },
  },
  Nami: {
    UTILITY: { keystone: "Summon Aery", items: ["Echoes of Helia","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 52, games: 6542 },
  },
  Nasus: {
    TOP: { keystone: "Fleet Footwork", items: ["Trinity Force","Frozen Heart"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 52.7, games: 2931 },
  },
  Nautilus: {
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 51.7, games: 37493 },
  },
  Neeko: {
    UTILITY: { keystone: "Arcane Comet", items: ["Hextech Rocketbelt","Celestial Opposition"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 51.9, games: 9657 },
  },
  Nidalee: {
    JUNGLE: { keystone: "Dark Harvest", items: ["Lich Bane","Hextech Rocketbelt"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 54.3, games: 14609 },
  },
  Nocturne: {
    JUNGLE: { keystone: "Conqueror", items: ["Experimental Hexplate","Stridebreaker"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 47.6, games: 4100 },
  },
  Nunu: {
    JUNGLE: { keystone: "Stormraider's Surge", items: ["Liandry's Torment","Dead Man's Plate"], boots: "Mercury's Treads", skillOrder: ["Q","E","W"], winRate: 54.9, games: 1535 },
    MIDDLE: { keystone: "Electrocute", items: ["Stormsurge","Hextech Rocketbelt"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 50.9, games: 2818 },
  },
  Olaf: {
    TOP: { keystone: "Conqueror", items: ["Stridebreaker","Experimental Hexplate"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.6, games: 8162 },
  },
  Orianna: {
    MIDDLE: { keystone: "Summon Aery", items: ["Blackfire Torch","Hextech Rocketbelt"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 50.7, games: 8501 },
  },
  Ornn: {
    TOP: { keystone: "Grasp of the Undying", items: ["Sunfire Aegis","Thornmail"], boots: "Plated Steelcaps", skillOrder: ["W","Q","E"], winRate: 51.7, games: 3099 },
  },
  Pantheon: {
    JUNGLE: { keystone: "Conqueror", items: ["Black Cleaver","Death's Dance"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 50.2, games: 2101 },
    MIDDLE: { keystone: "Electrocute", items: ["Youmuu's Ghostblade","Voltaic Cyclosword"], boots: "Mercury's Treads", skillOrder: ["Q","E","W"], winRate: 54.9, games: 824 },
    TOP: { keystone: "Stormraider's Surge", items: ["Bastionbreaker","Voltaic Cyclosword"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 54, games: 3059 },
    UTILITY: { keystone: "Press the Attack", items: ["Umbral Glaive","Bloodsong"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 47.7, games: 4735 },
  },
  Poppy: {
    TOP: { keystone: "Grasp of the Undying", items: ["Sundered Sky","Winter's Approach"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.1, games: 1983 },
    UTILITY: { keystone: "Aftershock", items: ["Dead Man's Plate","Celestial Opposition"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 53.5, games: 3627 },
  },
  Pyke: {
    UTILITY: { keystone: "Hail of Blades", items: ["Umbral Glaive","Celestial Opposition"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 49.9, games: 16859 },
  },
  Qiyana: {
    JUNGLE: { keystone: "First Strike", items: ["Voltaic Cyclosword","Bastionbreaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 49, games: 17771 },
    MIDDLE: { keystone: "Electrocute", items: ["Profane Hydra","Voltaic Cyclosword"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 51.7, games: 1534 },
  },
  Rakan: {
    UTILITY: { keystone: "Guardian", items: ["Zeke's Convergence","Celestial Opposition"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 53.6, games: 12005 },
  },
  Rammus: {
    JUNGLE: { keystone: "Aftershock", items: ["Thornmail","Sunfire Aegis"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.5, games: 2737 },
  },
  RekSai: {
    JUNGLE: { keystone: "Conqueror", items: ["Stridebreaker","Spear of Shojin"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.7, games: 5581 },
  },
  Rell: {
    UTILITY: { keystone: "Aftershock", items: ["Zeke's Convergence","Celestial Opposition"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 54.2, games: 9359 },
  },
  Renata: {
    UTILITY: { keystone: "Guardian", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Ionian Boots of Lucidity", skillOrder: ["E","W","Q"], winRate: 51.2, games: 2785 },
  },
  Renekton: {
    TOP: { keystone: "Conqueror", items: ["Eclipse","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 51.8, games: 9959 },
  },
  Rengar: {
    JUNGLE: { keystone: "Fleet Footwork", items: ["Umbral Glaive","Edge of Night"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 52.6, games: 3243 },
  },
  Riven: {
    TOP: { keystone: "Conqueror", items: ["Death's Dance","Endless Hunger"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 52.7, games: 1593 },
  },
  Rumble: {
    TOP: { keystone: "Deathfire Touch", items: ["Liandry's Torment","Bloodletter's Curse"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 49.6, games: 5975 },
  },
  Ryze: {
    MIDDLE: { keystone: "Deathfire Touch", items: ["Rod of Ages","Archangel's Staff"], boots: "Mercury's Treads", skillOrder: ["Q","E","W"], winRate: 48.8, games: 5850 },
    TOP: { keystone: "Deathfire Touch", items: ["Rod of Ages","Archangel's Staff"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 51.8, games: 1535 },
  },
  Samira: {
    BOTTOM: { keystone: "Conqueror", items: ["The Collector","Infinity Edge"], boots: "Gluttonous Greaves", skillOrder: ["Q","E","W"], winRate: 53.4, games: 7481 },
  },
  Sejuani: {
    JUNGLE: { keystone: "Aftershock", items: ["Heartsteel","Unending Despair"], boots: "Plated Steelcaps", skillOrder: ["W","Q","E"], winRate: 51.7, games: 3365 },
  },
  Senna: {
    UTILITY: { keystone: "Deathfire Touch", items: ["Black Cleaver","Bloodsong"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 54.4, games: 7849 },
  },
  Seraphine: {
    UTILITY: { keystone: "Summon Aery", items: ["Echoes of Helia","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","W","E"], winRate: 52.5, games: 10389 },
  },
  Sett: {
    TOP: { keystone: "Conqueror", items: ["Stridebreaker","Overlord's Bloodmail"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 52.8, games: 8017 },
  },
  Shaco: {
    JUNGLE: { keystone: "Hail of Blades", items: ["Youmuu's Ghostblade","The Collector"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 49, games: 3678 },
    UTILITY: { keystone: "Arcane Comet", items: ["Blackfire Torch","Zaz'Zak's Realmspike"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 51.6, games: 1321 },
  },
  Shen: {
    TOP: { keystone: "Grasp of the Undying", items: ["Titanic Hydra","Dusk and Dawn"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.5, games: 3703 },
  },
  Shyvana: {
    JUNGLE: { keystone: "Press the Attack", items: ["Kraken Slayer","Dusk and Dawn"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 49.7, games: 1178 },
  },
  Singed: {
    TOP: { keystone: "Deathfire Touch", items: ["Liandry's Torment","Rylai's Crystal Scepter"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 53.9, games: 3366 },
  },
  Sion: {
    MIDDLE: { keystone: "Grasp of the Undying", items: ["Hollow Radiance","Unending Despair"], boots: "Mercury's Treads", skillOrder: ["Q","W","E"], winRate: 51.9, games: 1432 },
    TOP: { keystone: "Grasp of the Undying", items: ["Heartsteel","Unending Despair"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 51.1, games: 3792 },
  },
  Sivir: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Yun Tal Wildarrows","Navori Flickerblade"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 52, games: 8699 },
  },
  Skarner: {
    JUNGLE: { keystone: "Grasp of the Undying", items: ["Heartsteel","Unending Despair"], boots: "Mercury's Treads", skillOrder: ["Q","W","E"], winRate: 53.3, games: 2922 },
  },
  Smolder: {
    BOTTOM: { keystone: "Deathfire Touch", items: ["Essence Reaver","Black Cleaver"], boots: "Gluttonous Greaves", skillOrder: ["Q","W","E"], winRate: 50.7, games: 7074 },
  },
  Sona: {
    UTILITY: { keystone: "Summon Aery", items: ["Echoes of Helia","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","Q","E"], winRate: 53.6, games: 2152 },
  },
  Soraka: {
    UTILITY: { keystone: "Summon Aery", items: ["Moonstone Renewer","Dream Maker"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","Q","E"], winRate: 52.5, games: 5775 },
  },
  Swain: {
    BOTTOM: { keystone: "Conqueror", items: ["Malignance","Rylai's Crystal Scepter"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 55.3, games: 1727 },
    UTILITY: { keystone: "Electrocute", items: ["Rylai's Crystal Scepter","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 50.5, games: 3105 },
  },
  Sylas: {
    JUNGLE: { keystone: "Conqueror", items: ["Hextech Rocketbelt","Riftmaker"], boots: "Sorcerer's Shoes", skillOrder: ["W","E","Q"], winRate: 50.5, games: 27404 },
    MIDDLE: { keystone: "Conqueror", items: ["Hextech Rocketbelt","Riftmaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 48.8, games: 18927 },
    TOP: { keystone: "Conqueror", items: ["Hextech Rocketbelt","Riftmaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","E","Q"], winRate: 51.1, games: 3328 },
    UTILITY: { keystone: "Electrocute", items: ["Hextech Rocketbelt","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["W","E","Q"], winRate: 50.4, games: 5466 },
  },
  Syndra: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Blackfire Torch","Hextech Rocketbelt"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 49.7, games: 9047 },
  },
  TahmKench: {
    UTILITY: { keystone: "Grasp of the Undying", items: ["Heartsteel","Celestial Opposition"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 52.4, games: 2829 },
  },
  Taliyah: {
    BOTTOM: { keystone: "Stormraider's Surge", items: ["Blackfire Torch","Rylai's Crystal Scepter"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 52.4, games: 1802 },
    JUNGLE: { keystone: "Dark Harvest", items: ["Blackfire Torch","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 51.8, games: 16671 },
    MIDDLE: { keystone: "Stormraider's Surge", items: ["Blackfire Torch","Rylai's Crystal Scepter"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 51.4, games: 4914 },
  },
  Talon: {
    JUNGLE: { keystone: "First Strike", items: ["Umbral Glaive","Voltaic Cyclosword"], boots: "Ionian Boots of Lucidity", skillOrder: ["W","Q","E"], winRate: 50.4, games: 3547 },
    MIDDLE: { keystone: "Conqueror", items: ["Hubris","Black Cleaver"], boots: "Mercury's Treads", skillOrder: ["W","Q","E"], winRate: 54.1, games: 2952 },
  },
  Teemo: {
    TOP: { keystone: "Press the Attack", items: ["Statikk Shiv","Liandry's Torment"], boots: "Boots of Swiftness", skillOrder: ["E","Q","W"], winRate: 52.4, games: 8290 },
  },
  Thresh: {
    UTILITY: { keystone: "Aftershock", items: ["Locket of the Iron Solari","Celestial Opposition"], boots: "Boots of Swiftness", skillOrder: ["Q","E","W"], winRate: 51.9, games: 24848 },
  },
  Tristana: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Yun Tal Wildarrows","Navori Flickerblade"], boots: "Berserker's Greaves", skillOrder: ["E","Q","W"], winRate: 52.6, games: 6425 },
  },
  Tryndamere: {
    TOP: { keystone: "Hail of Blades", items: ["Ravenous Hydra","Phantom Dancer"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 53.8, games: 3855 },
  },
  TwistedFate: {
    MIDDLE: { keystone: "Arcane Comet", items: ["Rod of Ages","Lich Bane"], boots: "Boots of Swiftness", skillOrder: ["Q","W","E"], winRate: 51.5, games: 31613 },
  },
  Twitch: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["The Collector","Fiendhunter Bolts"], boots: "Berserker's Greaves", skillOrder: ["E","Q","W"], winRate: 53, games: 5004 },
  },
  Urgot: {
    TOP: { keystone: "Press the Attack", items: ["Black Cleaver","Sterak's Gage"], boots: "Plated Steelcaps", skillOrder: ["W","E","Q"], winRate: 52.3, games: 2474 },
  },
  Varus: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Statikk Shiv","Guinsoo's Rageblade"], boots: "Gluttonous Greaves", skillOrder: ["Q","W","E"], winRate: 51.6, games: 5645 },
  },
  Vayne: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Blade of The Ruined King","Guinsoo's Rageblade"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 47.9, games: 2110 },
    TOP: { keystone: "Lethal Tempo", items: ["Experimental Hexplate","Essence Reaver"], boots: "Berserker's Greaves", skillOrder: ["Q","W","E"], winRate: 48.3, games: 2882 },
  },
  Veigar: {
    MIDDLE: { keystone: "First Strike", items: ["Rod of Ages","Archangel's Staff"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 54.5, games: 655 },
  },
  Velkoz: {
    UTILITY: { keystone: "Arcane Comet", items: ["Luden's Echo","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 51.1, games: 3708 },
  },
  Vex: {
    MIDDLE: { keystone: "Electrocute", items: ["Luden's Echo","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 52.5, games: 8025 },
  },
  Vi: {
    JUNGLE: { keystone: "Conqueror", items: ["Trinity Force","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 52.3, games: 27295 },
  },
  Viego: {
    JUNGLE: { keystone: "Conqueror", items: ["Kraken Slayer","The Collector"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 49.6, games: 19798 },
  },
  Viktor: {
    BOTTOM: { keystone: "Deathfire Touch", items: ["Blackfire Torch","Lich Bane"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 52.3, games: 3787 },
    MIDDLE: { keystone: "Deathfire Touch", items: ["Blackfire Torch","Lich Bane"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 49.6, games: 30379 },
  },
  Vladimir: {
    MIDDLE: { keystone: "Stormraider's Surge", items: ["Stormsurge","Rabadon's Deathcap"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 52.2, games: 3719 },
    TOP: { keystone: "Stormraider's Surge", items: ["Stormsurge","Rabadon's Deathcap"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 52, games: 959 },
  },
  Volibear: {
    TOP: { keystone: "Stormraider's Surge", items: ["Statikk Shiv","Zeke's Convergence"], boots: "Plated Steelcaps", skillOrder: ["W","Q","E"], winRate: 56.1, games: 3135 },
  },
  Warwick: {
    JUNGLE: { keystone: "Lethal Tempo", items: ["Stridebreaker","Blade of The Ruined King"], boots: "Plated Steelcaps", skillOrder: ["W","Q","E"], winRate: 53.1, games: 2734 },
    TOP: { keystone: "Lethal Tempo", items: ["Kraken Slayer","Experimental Hexplate"], boots: "Plated Steelcaps", skillOrder: ["Q","W","E"], winRate: 55.1, games: 3011 },
  },
  Xayah: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Yun Tal Wildarrows","Navori Flickerblade"], boots: "Berserker's Greaves", skillOrder: ["E","W","Q"], winRate: 51.9, games: 19239 },
  },
  Xerath: {
    BOTTOM: { keystone: "Arcane Comet", items: ["Blackfire Torch","Horizon Focus"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 53.5, games: 1771 },
    MIDDLE: { keystone: "Arcane Comet", items: ["Luden's Echo","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 52, games: 8498 },
    UTILITY: { keystone: "Arcane Comet", items: ["Luden's Echo","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["Q","W","E"], winRate: 49.2, games: 9602 },
  },
  XinZhao: {
    JUNGLE: { keystone: "Conqueror", items: ["Titanic Hydra","Black Cleaver"], boots: "Plated Steelcaps", skillOrder: ["W","E","Q"], winRate: 52.8, games: 13241 },
  },
  Yasuo: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Immortal Shieldbow","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 52.6, games: 2291 },
    MIDDLE: { keystone: "Lethal Tempo", items: ["Immortal Shieldbow","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 51.4, games: 11405 },
    TOP: { keystone: "Lethal Tempo", items: ["Blade of The Ruined King","Immortal Shieldbow"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 48.4, games: 5282 },
  },
  Yone: {
    MIDDLE: { keystone: "Lethal Tempo", items: ["Immortal Shieldbow","Infinity Edge"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 53.4, games: 13284 },
    TOP: { keystone: "Lethal Tempo", items: ["Blade of The Ruined King","Immortal Shieldbow"], boots: "Berserker's Greaves", skillOrder: ["Q","E","W"], winRate: 50, games: 26834 },
  },
  Yorick: {
    TOP: { keystone: "Grasp of the Undying", items: ["Trinity Force","Spear of Shojin"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 51.2, games: 2279 },
  },
  Yunara: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Kraken Slayer","Runaan's Hurricane"], boots: "Gluttonous Greaves", skillOrder: ["Q","W","E"], winRate: 51.4, games: 34164 },
  },
  Yuumi: {
    UTILITY: { keystone: "Summon Aery", items: ["Mikael's Blessing","Dream Maker"], boots: null, skillOrder: ["Q","E","W"], winRate: 50.5, games: 6471 },
  },
  Zaahen: {
    JUNGLE: { keystone: "Conqueror", items: ["Trinity Force","Stridebreaker"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.9, games: 5922 },
    TOP: { keystone: "Conqueror", items: ["Trinity Force","Stridebreaker"], boots: "Plated Steelcaps", skillOrder: ["Q","E","W"], winRate: 53.4, games: 5290 },
  },
  Zac: {
    JUNGLE: { keystone: "Conqueror", items: ["Hextech Rocketbelt","Sunfire Aegis"], boots: "Ionian Boots of Lucidity", skillOrder: ["E","W","Q"], winRate: 52.5, games: 5917 },
  },
  Zed: {
    JUNGLE: { keystone: "First Strike", items: ["Voltaic Cyclosword","Bastionbreaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 47.8, games: 8183 },
    MIDDLE: { keystone: "First Strike", items: ["Voltaic Cyclosword","Bastionbreaker"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 53, games: 13589 },
  },
  Zeri: {
    BOTTOM: { keystone: "Lethal Tempo", items: ["Yun Tal Wildarrows","Runaan's Hurricane"], boots: "Gluttonous Greaves", skillOrder: ["Q","E","W"], winRate: 51.9, games: 10722 },
  },
  Ziggs: {
    BOTTOM: { keystone: "Arcane Comet", items: ["Luden's Echo","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 50.5, games: 4945 },
  },
  Zilean: {
    UTILITY: { keystone: "Summon Aery", items: ["Shurelya's Battlesong","Solstice Sleigh"], boots: "Ionian Boots of Lucidity", skillOrder: ["Q","E","W"], winRate: 52.9, games: 3614 },
  },
  Zoe: {
    MIDDLE: { keystone: "Electrocute", items: ["Luden's Echo","Lich Bane"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 53.1, games: 11432 },
    UTILITY: { keystone: "Electrocute", items: ["Luden's Echo","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 48.6, games: 1254 },
  },
  Zyra: {
    JUNGLE: { keystone: "Electrocute", items: ["Liandry's Torment","Shadowflame"], boots: "Sorcerer's Shoes", skillOrder: ["Q","E","W"], winRate: 54, games: 9899 },
    UTILITY: { keystone: "Arcane Comet", items: ["Liandry's Torment","Zaz'Zak's Realmspike"], boots: "Sorcerer's Shoes", skillOrder: ["E","Q","W"], winRate: 52.7, games: 3293 },
  },
};
