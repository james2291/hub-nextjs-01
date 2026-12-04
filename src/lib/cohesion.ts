// Cohesion of a selection: for each positional unit, how often the selected players have started
// together recently, and the minutes they shared. Built from past lineups (demo until team sheets
// exist), so the same function works on real team sheets later.
import type { Lineup } from "@/data/squads";

export type Unit = { name: string; shirts: number[] };

export const UNITS: Unit[] = [
  { name: "Front row", shirts: [1, 2, 3] },
  { name: "Second row", shirts: [4, 5] },
  { name: "Back row", shirts: [6, 7, 8] },
  { name: "Half-backs", shirts: [9, 10] },
  { name: "Midfield", shirts: [10, 12, 13] },
  { name: "Back three", shirts: [11, 14, 15] },
  { name: "Spine", shirts: [2, 8, 9, 10, 15] },
];

export type UnitCohesion = {
  unit: Unit;
  /** Selected names in shirt order; null where a shirt is open. */
  names: Array<string | null>;
  /** Matches in which every selected player in the unit started (any starting shirt). */
  total: number;
  /** Mean, over every pair of selected players in the unit, of the matches that pair started. */
  pairAverage: number;
  /** Minutes the whole unit shared on the pitch (the shortest stint in each of those matches). */
  minutesTogether: number;
  /** Matches considered. */
  matches: number;
};

function starterMinutes(lineup: Lineup): Map<string, number> {
  const starters = new Map<string, number>();
  for (let shirt = 1; shirt <= 15; shirt += 1) {
    const entry = lineup[shirt];
    if (entry) starters.set(entry.name, entry.mins);
  }
  return starters;
}

/** `selection` maps shirt → player name; `lineups` are the matches to count (e.g. the season). */
export function cohesion(selection: Record<number, string>, lineups: Lineup[]): UnitCohesion[] {
  const starts = lineups.map(starterMinutes);
  return UNITS.map((unit) => {
    const names = unit.shirts.map((shirt) => selection[shirt] ?? null);
    const picked = names.filter((name): name is string => name !== null);
    const complete = picked.length === unit.shirts.length;
    let total = 0;
    let minutesTogether = 0;
    let pairAverage = 0;
    if (complete) {
      for (const starters of starts) {
        if (picked.every((name) => starters.has(name))) {
          total += 1;
          minutesTogether += Math.min(...picked.map((name) => starters.get(name) ?? 0));
        }
      }
      const pairs: number[] = [];
      for (let i = 0; i < picked.length; i += 1) {
        for (let j = i + 1; j < picked.length; j += 1) {
          const [a, b] = [picked[i] ?? "", picked[j] ?? ""];
          pairs.push(starts.filter((starters) => starters.has(a) && starters.has(b)).length);
        }
      }
      pairAverage = pairs.length
        ? Math.round((pairs.reduce((sum, value) => sum + value, 0) / pairs.length) * 10) / 10
        : 0;
    }
    return { unit, names, total, pairAverage, minutesTogether, matches: lineups.length };
  });
}
