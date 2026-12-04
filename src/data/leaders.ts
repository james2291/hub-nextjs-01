// TEMPORARY HOLD: DEMO DATA. Player season stats for the competition Top 20s until the player
// stats feed exists. Clubs come from the real feeds; the player pool and every number here are
// Hub demo data (seeded, so the same season always shows the same leaders). Delete this file when
// the Top 20s read the player stats endpoint.
import { seeded } from "@/lib/seeded";

export type Unit =
  "prop" | "hooker" | "lock" | "back-row" | "scrum-half" | "fly-half" | "centre" | "back-three";

export type LeaderPlayer = {
  name: string;
  club: string;
  unit: Unit;
  /** Hub player page, where one exists. */
  id?: string | undefined;
};

const P = (club: string, unit: Unit, names: string[], ids: Record<string, string> = {}) =>
  names.map((name) => ({ name, club, unit, id: ids[name] }));

// Squads as of the 2025/26 season, a dozen or so per club across every unit.
const POOL: LeaderPlayer[] = [
  ...P("northampton-saints", "prop", ["Emmanuel Iyogun", "Trevor Davison"]),
  ...P("northampton-saints", "hooker", ["Curtis Langdon"]),
  ...P("northampton-saints", "lock", ["Alex Coles", "Temo Mayanavanua"]),
  ...P("northampton-saints", "back-row", ["Henry Pollock", "Josh Kemeny", "Tom Pearson"]),
  ...P("northampton-saints", "scrum-half", ["Alex Mitchell"]),
  ...P("northampton-saints", "fly-half", ["Fin Smith"], { "Fin Smith": "fin-smith" }),
  ...P("northampton-saints", "centre", ["Fraser Dingwall", "Rory Hutchinson"]),
  ...P("northampton-saints", "back-three", [
    "Tommy Freeman",
    "George Hendy",
    "Ollie Sleightholme",
    "George Furbank",
  ]),

  ...P("bath-rugby", "prop", ["Thomas du Toit", "Beno Obano"]),
  ...P("bath-rugby", "hooker", ["Tom Dunn"]),
  ...P("bath-rugby", "lock", ["Charlie Ewels", "Quinn Roux"]),
  ...P("bath-rugby", "back-row", ["Ted Hill", "Guy Pepper", "Alfie Barbeary"]),
  ...P("bath-rugby", "scrum-half", ["Ben Spencer"]),
  ...P("bath-rugby", "fly-half", ["Finn Russell"]),
  ...P("bath-rugby", "centre", ["Ollie Lawrence", "Cameron Redpath"], {
    "Ollie Lawrence": "ollie-lawrence",
  }),
  ...P("bath-rugby", "back-three", ["Will Muir", "Joe Cokanasiga", "Tom de Glanville"]),

  ...P("exeter-chiefs", "prop", ["Scott Sio", "Ehren Painter"]),
  ...P("exeter-chiefs", "hooker", ["Jack Yeandle"]),
  ...P("exeter-chiefs", "lock", ["Rus Tuima", "Dafydd Jenkins"]),
  ...P("exeter-chiefs", "back-row", ["Greg Fisilau", "Ethan Roots", "Ross Vintcent"]),
  ...P("exeter-chiefs", "scrum-half", ["Tom Cairns"]),
  ...P("exeter-chiefs", "fly-half", ["Harvey Skinner"]),
  ...P("exeter-chiefs", "centre", ["Henry Slade", "Will Rigg"]),
  ...P("exeter-chiefs", "back-three", ["Immanuel Feyi-Waboso", "Olly Woodburn", "Josh Hodge"]),

  ...P("leicester-tigers", "prop", ["Nicky Smith", "Joe Heyes"]),
  ...P("leicester-tigers", "hooker", ["Julian Montoya"]),
  ...P("leicester-tigers", "lock", ["Ollie Chessum", "Harry Wells"]),
  ...P("leicester-tigers", "back-row", ["Tommy Reffell", "Hanro Liebenberg", "Olly Cracknell"]),
  ...P("leicester-tigers", "scrum-half", ["Jack van Poortvliet"]),
  ...P("leicester-tigers", "fly-half", ["Handré Pollard"]),
  ...P("leicester-tigers", "centre", ["Solomone Kata", "Dan Kelly"]),
  ...P("leicester-tigers", "back-three", [
    "Freddie Steward",
    "Ollie Hassell-Collins",
    "Adam Radwan",
  ]),

  ...P("saracens", "prop", ["Eroni Mawi", "Marco Riccioni"]),
  ...P("saracens", "hooker", ["Jamie George"]),
  ...P("saracens", "lock", ["Maro Itoje", "Hugh Tizard"]),
  ...P("saracens", "back-row", ["Ben Earl", "Theo McFarland", "Tom Willis"], {
    "Ben Earl": "ben-earl",
  }),
  ...P("saracens", "scrum-half", ["Ivan van Zyl"]),
  ...P("saracens", "fly-half", ["Fergus Burke"]),
  ...P("saracens", "centre", ["Nick Tompkins", "Lucio Cinti"]),
  ...P("saracens", "back-three", ["Elliot Daly", "Rotimi Segun", "Tobias Elliott"]),

  ...P("bristol-bears", "prop", ["Ellis Genge", "Kyle Sinckler"]),
  ...P("bristol-bears", "hooker", ["Gabriel Oghre"]),
  ...P("bristol-bears", "lock", ["Joe Batley", "Pedro Rubiolo"]),
  ...P("bristol-bears", "back-row", ["Fitz Harding", "Steven Luatua", "Ben Bamber"]),
  ...P("bristol-bears", "scrum-half", ["Harry Randall"]),
  ...P("bristol-bears", "fly-half", ["AJ MacGinty"]),
  ...P("bristol-bears", "centre", ["Benhard Janse van Rensburg", "James Williams"]),
  ...P("bristol-bears", "back-three", ["Louis Rees-Zammit", "Gabriel Ibitoye", "Harvey Cuckson"]),

  ...P("sale-sharks", "prop", ["Bevan Rodd", "Asher Opoku-Fordjour"]),
  ...P("sale-sharks", "hooker", ["Luke Cowan-Dickie"]),
  ...P("sale-sharks", "lock", ["Jonny Hill", "Ernst van Rhyn"]),
  ...P("sale-sharks", "back-row", ["Tom Curry", "Ben Curry", "Jean-Luc du Preez"]),
  ...P("sale-sharks", "scrum-half", ["Gus Warr"]),
  ...P("sale-sharks", "fly-half", ["George Ford"]),
  ...P("sale-sharks", "centre", ["Rob du Preez", "Luke James"]),
  ...P("sale-sharks", "back-three", ["Tom O'Flaherty", "Joe Carpenter", "Arron Reed"]),

  ...P("gloucester-rugby", "prop", ["Val Rapava-Ruskin", "Fraser Balmain"]),
  ...P("gloucester-rugby", "hooker", ["Seb Blake"]),
  ...P("gloucester-rugby", "lock", ["Freddie Thomas", "Arthur Clark"]),
  ...P("gloucester-rugby", "back-row", ["Ruan Ackermann", "Albert Tuisue", "Jack Clement"]),
  ...P("gloucester-rugby", "scrum-half", ["Caolan Englefield"]),
  ...P("gloucester-rugby", "fly-half", ["Santiago Carreras"]),
  ...P("gloucester-rugby", "centre", ["Seb Atkinson", "Chris Harris"]),
  ...P("gloucester-rugby", "back-three", ["Ollie Thorley", "Josh Hathaway", "Jacob Morris"]),

  ...P("harlequins", "prop", ["Fin Baxter", "Will Collier"]),
  ...P("harlequins", "hooker", ["Jack Walker"]),
  ...P("harlequins", "lock", ["Stephan Lewies", "Joe Launchbury"]),
  ...P("harlequins", "back-row", ["Chandler Cunningham-South", "Will Evans", "Alex Dombrandt"], {
    "Will Evans": "will-evans",
    "Alex Dombrandt": "alex-dombrandt",
  }),
  ...P("harlequins", "scrum-half", ["Will Porter"]),
  ...P("harlequins", "fly-half", ["Marcus Smith"], { "Marcus Smith": "marcus-smith" }),
  ...P("harlequins", "centre", ["Andre Esterhuizen", "Luke Northmore"]),
  ...P("harlequins", "back-three", ["Cadan Murley", "Nick David", "Tyrone Green"], {
    "Tyrone Green": "tyrone-green",
  }),

  ...P("newcastle-red-bulls", "prop", ["Murray McCallum", "Mike Brown"]),
  ...P("newcastle-red-bulls", "hooker", ["Jamie Blamire"]),
  ...P("newcastle-red-bulls", "lock", ["Sam Stuart", "Cameron Henderson"]),
  ...P("newcastle-red-bulls", "back-row", ["Tom Christie", "Guy Graham", "Callum Chick"]),
  ...P("newcastle-red-bulls", "scrum-half", ["Sam Stuart-Jones"]),
  ...P("newcastle-red-bulls", "fly-half", ["Brett Connon"]),
  ...P("newcastle-red-bulls", "centre", ["Ben Stevenson", "Fraser Strachan"]),
  ...P("newcastle-red-bulls", "back-three", ["Christian Wade", "Elliott Obatoyinbo", "Ben Loader"]),
];

export const LEADER_STATS = [
  { key: "tries", label: "Tries scored" },
  { key: "carries", label: "Carries" },
  { key: "carryMetres", label: "Carry metres" },
  { key: "passes", label: "Passes" },
  { key: "offloads", label: "Offloads" },
  { key: "tryAssists", label: "Try assists" },
  { key: "defendersBeaten", label: "Defenders beaten" },
  { key: "cleanBreaks", label: "Clean breaks" },
  { key: "tackles", label: "Tackle attempts" },
  { key: "turnovers", label: "Turnovers won" },
  { key: "lineoutsWon", label: "Lineouts won (own throw)" },
  { key: "lineoutSteals", label: "Lineout steals" },
  { key: "kicksInPlay", label: "Kicks in play" },
  { key: "kickMetres", label: "Kick metres" },
  { key: "retainedKicks", label: "Retained kicks" },
  { key: "fiftyTwentyTwo", label: "50:22 kicks" },
] as const;
export type LeaderStat = (typeof LEADER_STATS)[number]["key"];

// Rate per 80 minutes by unit, roughly in line with top-flight averages.
const RATES: Record<Unit, Partial<Record<LeaderStat, number>>> = {
  prop: {
    carries: 7,
    carryMetres: 14,
    passes: 2,
    offloads: 0.2,
    tackles: 9,
    turnovers: 0.3,
    defendersBeaten: 0.5,
    tries: 0.08,
  },
  hooker: {
    carries: 6,
    carryMetres: 15,
    passes: 2.5,
    offloads: 0.2,
    tackles: 10,
    turnovers: 0.6,
    defendersBeaten: 0.6,
    tries: 0.25,
    lineoutsWon: 0.2,
  },
  lock: {
    carries: 7,
    carryMetres: 18,
    passes: 3,
    offloads: 0.3,
    tackles: 12,
    turnovers: 0.4,
    defendersBeaten: 0.6,
    tries: 0.08,
    lineoutsWon: 3,
    lineoutSteals: 0.25,
  },
  "back-row": {
    carries: 11,
    carryMetres: 38,
    passes: 4,
    offloads: 0.6,
    tackles: 12,
    turnovers: 0.7,
    defendersBeaten: 1.6,
    cleanBreaks: 0.3,
    tries: 0.2,
    tryAssists: 0.05,
    lineoutsWon: 1.2,
    lineoutSteals: 0.08,
  },
  "scrum-half": {
    carries: 3,
    carryMetres: 14,
    passes: 40,
    offloads: 0.1,
    tackles: 5,
    turnovers: 0.2,
    defendersBeaten: 0.8,
    cleanBreaks: 0.2,
    tries: 0.2,
    tryAssists: 0.2,
    kicksInPlay: 5,
    kickMetres: 140,
    retainedKicks: 0.9,
    fiftyTwentyTwo: 0.03,
  },
  "fly-half": {
    carries: 5,
    carryMetres: 25,
    passes: 14,
    offloads: 0.3,
    tackles: 6,
    turnovers: 0.15,
    defendersBeaten: 1.2,
    cleanBreaks: 0.35,
    tries: 0.15,
    tryAssists: 0.3,
    kicksInPlay: 4,
    kickMetres: 120,
    retainedKicks: 0.5,
    fiftyTwentyTwo: 0.06,
  },
  centre: {
    carries: 9,
    carryMetres: 40,
    passes: 6,
    offloads: 0.5,
    tackles: 8,
    turnovers: 0.35,
    defendersBeaten: 1.8,
    cleanBreaks: 0.5,
    tries: 0.25,
    tryAssists: 0.15,
    kicksInPlay: 0.3,
    kickMetres: 8,
  },
  "back-three": {
    carries: 9,
    carryMetres: 55,
    passes: 4,
    offloads: 0.6,
    tackles: 4,
    turnovers: 0.15,
    defendersBeaten: 2.2,
    cleanBreaks: 0.8,
    tries: 0.4,
    tryAssists: 0.15,
    kicksInPlay: 1.5,
    kickMetres: 45,
    retainedKicks: 0.1,
    fiftyTwentyTwo: 0.02,
  },
};

export type LeaderRow = LeaderPlayer & {
  minutes: number;
  apps: number;
  stats: Record<LeaderStat, number>;
};

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

/** Season stats for every demo player in the given clubs (the competition's clubs). */
export function leaderRows(clubs: string[], matchesPerClub: number, season: string): LeaderRow[] {
  const inCompetition = new Set(clubs);
  return POOL.filter((player) => inCompetition.has(player.club)).map((player) => {
    const random = seeded(hash(`${season}:${player.club}:${player.name}`));
    const apps = Math.max(3, Math.round(matchesPerClub * (0.45 + random() * 0.55)));
    const minutes = Math.round(apps * (45 + random() * 35));
    const form = 0.6 + random() * 0.9; // how productive this player is relative to the unit
    const stats = Object.fromEntries(
      LEADER_STATS.map(({ key }) => {
        const rate = RATES[player.unit][key] ?? 0;
        const noise = 0.7 + random() * 0.6;
        return [key, Math.round((rate * form * noise * minutes) / 80)];
      }),
    ) as Record<LeaderStat, number>;
    return { ...player, apps, minutes, stats };
  });
}

/** Minimum minutes for the per-80 table, so a cameo doesn't top it. */
export const PER_80_MIN_MINUTES = 240;

export type Ranked = { player: LeaderRow; value: number; rank: number };

/** The top `limit` for one stat, highest first (ties by name). Zeros are left out. */
export function topPlayers(
  rows: LeaderRow[],
  stat: LeaderStat,
  mode: "total" | "per80",
  limit = 20,
): Ranked[] {
  const valued = rows
    .filter((row) => mode === "total" || row.minutes >= PER_80_MIN_MINUTES)
    .map((row) => ({
      player: row,
      value:
        mode === "total"
          ? row.stats[stat]
          : Math.round((row.stats[stat] / row.minutes) * 80 * 100) / 100,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value || a.player.name.localeCompare(b.player.name))
    .slice(0, limit);
  return valued.map((item, index) => ({ ...item, rank: index + 1 }));
}
