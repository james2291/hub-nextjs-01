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
  /** Past matches in which every selected player in the unit started (any starting shirt). */
  startsTogether: number;
  /** Minutes the unit shared on the pitch across those matches (the shortest stint each time). */
  minutesTogether: number;
  matches: number;
  /** 0–100: share of the recent matches the unit started together. */
  score: number;
};

/** `selection` maps shirt → player name. Lineups are the recent matches, newest first. */
export function cohesion(selection: Record<number, string>, lineups: Lineup[]): UnitCohesion[] {
  return UNITS.map((unit) => {
    const names = unit.shirts.map((shirt) => selection[shirt] ?? null);
    const picked = names.filter((name): name is string => name !== null);
    let startsTogether = 0;
    let minutesTogether = 0;
    if (picked.length === unit.shirts.length) {
      for (const lineup of lineups) {
        const starters = new Map<string, number>();
        for (let shirt = 1; shirt <= 15; shirt += 1) {
          const entry = lineup[shirt];
          if (entry) starters.set(entry.name, entry.mins);
        }
        if (picked.every((name) => starters.has(name))) {
          startsTogether += 1;
          minutesTogether += Math.min(...picked.map((name) => starters.get(name) ?? 0));
        }
      }
    }
    return {
      unit,
      names,
      startsTogether,
      minutesTogether,
      matches: lineups.length,
      score: lineups.length ? Math.round((startsTogether / lineups.length) * 100) : 0,
    };
  });
}
