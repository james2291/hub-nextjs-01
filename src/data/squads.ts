// TEMPORARY HOLD: demo matchday squads until team sheets are in the feeds. The players are a
// plausible Harlequins pool; who played in which shirt, and for how long, is generated per
// fixture (seeded, so it is stable). The fixtures themselves (opponent, date, venue, result) are
// real. Replace generateLineups() with the team-sheet endpoint; the shapes can stay.
import { seeded } from "@/lib/seeded";
import { opponentOf, resultFor, sideOf, type Fixture, type ResultLetter } from "@/lib/rugby";

export type SquadMember = {
  name: string;
  /** Hub player page, when the Hub has one. */ id?: string;
};

/** Who usually wears each shirt (first) and who covers it, for the demo pool. */
const POOLS: Record<string, Record<number, SquadMember[]>> = {
  harlequins: {
    1: [{ name: "Fin Baxter" }, { name: "Simon Kerrod" }],
    2: [{ name: "Jack Walker" }, { name: "Sam Riley" }],
    3: [{ name: "Will Collier" }, { name: "Titi Lamositele" }],
    4: [{ name: "Stephan Lewies" }, { name: "Irné Herbst" }],
    5: [{ name: "Joe Launchbury" }, { name: "George Hammond" }],
    6: [{ name: "Chandler Cunningham-South" }, { name: "Jack Kenningham" }],
    7: [{ name: "Will Evans", id: "will-evans" }, { name: "James Chisholm" }],
    8: [{ name: "Alex Dombrandt", id: "alex-dombrandt" }, { name: "Jack Kenningham" }],
    9: [{ name: "Danny Care", id: "danny-care" }, { name: "Will Porter" }],
    10: [{ name: "Marcus Smith", id: "marcus-smith" }, { name: "Jarrod Evans" }],
    11: [{ name: "Cadan Murley" }, { name: "Louis Lynagh" }],
    12: [{ name: "Andre Esterhuizen" }, { name: "Lennox Anyanwu" }],
    13: [{ name: "Luke Northmore" }, { name: "Oscar Beard" }],
    14: [{ name: "Nick David" }, { name: "Louis Lynagh" }],
    15: [{ name: "Tyrone Green", id: "tyrone-green" }, { name: "Jarrod Evans" }],
    16: [{ name: "Sam Riley" }, { name: "Jack Musk" }],
    17: [{ name: "Simon Kerrod" }, { name: "Fin Baxter" }],
    18: [{ name: "Titi Lamositele" }, { name: "Will Collier" }],
    19: [{ name: "George Hammond" }, { name: "Irné Herbst" }],
    20: [{ name: "Jack Kenningham" }, { name: "James Chisholm" }],
    21: [{ name: "Will Porter" }, { name: "Lewis Gjaltema" }],
    22: [{ name: "Jarrod Evans" }, { name: "Lennox Anyanwu" }],
    23: [{ name: "Oscar Beard" }, { name: "Louis Lynagh" }],
  },
};

export function hasDemoSquad(clubSlug: string): boolean {
  return clubSlug in POOLS;
}

/** Everyone in the club's demo pool, once each, in shirt order of first appearance. */
export function squadPool(clubSlug: string): SquadMember[] {
  const seen = new Map<string, SquadMember>();
  for (const members of Object.values(POOLS[clubSlug] ?? {})) {
    for (const member of members) if (!seen.has(member.name)) seen.set(member.name, member);
  }
  return [...seen.values()];
}

/**
 * The shirt a player is first choice for (1–15), else the first shirt they cover, in shirt order.
 * Null when the player isn't in the pool.
 */
export function primaryShirt(clubSlug: string, name: string): number | null {
  const pool = POOLS[clubSlug] ?? {};
  const shirts = Object.keys(pool)
    .map(Number)
    .sort((a, b) => a - b);
  const starter = shirts.find((shirt) => shirt <= 15 && pool[shirt]?.[0]?.name === name);
  if (starter) return starter;
  return shirts.find((shirt) => pool[shirt]?.some((member) => member.name === name)) ?? null;
}

/** Demo age (20–34), stable per player. */
export function demoAge(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return 20 + Math.floor(seeded(hash)() * 15);
}

export type LineupMatch = {
  id: number;
  opponent: { name: string; shortName: string; code: string; colour: string; onColour: string };
  home: boolean;
  venue: string;
  dateTime: string;
  result: ResultLetter | null;
  score: string;
};

/** Shirt 1–23 → who wore it and for how many minutes (0 = on the bench, not used). */
export type Lineup = Record<number, SquadMember & { mins: number }>;

export function lineupMatch(fixture: Fixture, clubSlug: string): LineupMatch | null {
  const opponent = opponentOf(fixture, clubSlug);
  const side = sideOf(fixture, clubSlug);
  if (!opponent || !side) return null;
  const other = side === "home" ? "away" : "home";
  return {
    id: fixture.id,
    opponent: {
      name: opponent.name,
      shortName: opponent.shortName,
      code: opponent.code,
      colour: opponent.colour,
      onColour: opponent.onColour,
    },
    home: side === "home",
    venue: fixture.venue,
    dateTime: fixture.dateTime,
    result: resultFor(fixture, clubSlug),
    score: `${fixture[side].score ?? "–"}–${fixture[other].score ?? "–"}`,
  };
}

/** Demo team sheet for one fixture: mostly first choices, some rotation, plausible minutes. */
export function generateLineup(fixtureId: number, clubSlug: string): Lineup | null {
  const pool = POOLS[clubSlug];
  if (!pool) return null;
  const random = seeded(fixtureId * 7 + 13);
  const used = new Set<string>();
  const lineup: Lineup = {};
  for (let shirt = 1; shirt <= 23; shirt += 1) {
    const options = pool[shirt] ?? [];
    const ordered = random() < 0.78 ? options : [...options].reverse();
    const member =
      ordered.find((item) => !used.has(item.name)) ??
      squadPool(clubSlug).find((item) => !used.has(item.name));
    if (!member) continue;
    used.add(member.name);
    const starter = shirt <= 15;
    const mins = starter
      ? random() < 0.55
        ? 80
        : 50 + Math.floor(random() * 30)
      : random() < 0.15
        ? 0
        : 5 + Math.floor(random() * 30);
    lineup[shirt] = { ...member, mins };
  }
  return lineup;
}

/**
 * TEMPORARY HOLD: placeholder minutes until team sheets are in the feeds. From the demo team sheet
 * where the player is on it (Harlequins), otherwise seeded per player and match. Null = not in
 * the 23.
 */
export function demoMinutes(
  player: { id: string; name: string; teamId: string },
  fixtureId: number,
): number | null {
  const lineup = generateLineup(fixtureId, player.teamId);
  if (lineup) {
    const entry = Object.values(lineup).find((item) => item.name === player.name);
    return entry ? entry.mins : null;
  }
  let hash = fixtureId;
  for (const char of player.id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const random = seeded(hash);
  const roll = random();
  if (roll < 0.1) return null;
  if (roll < 0.6) return 80;
  if (roll < 0.85) return 50 + Math.floor(random() * 30);
  return 5 + Math.floor(random() * 30);
}
