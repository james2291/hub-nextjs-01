import { describe, expect, it } from "vitest";

import type { Lineup } from "@/data/squads";
import { cohesion } from "@/lib/cohesion";

const lineup = (names: Record<number, [string, number]>): Lineup =>
  Object.fromEntries(
    Object.entries(names).map(([shirt, [name, mins]]) => [Number(shirt), { name, mins }]),
  );

describe("cohesion", () => {
  const lineups = [
    lineup({ 9: ["A", 80], 10: ["B", 60] }),
    lineup({ 9: ["A", 70], 10: ["C", 80] }),
    lineup({ 9: ["B", 80], 10: ["A", 80] }),
  ];

  it("counts matches where every selected player started, in any shirt", () => {
    const halfBacks = cohesion({ 9: "A", 10: "B" }, lineups).find(
      (item) => item.unit.name === "Half-backs",
    );
    expect(halfBacks).toMatchObject({ total: 2, pairAverage: 2, minutesTogether: 140 });
  });

  it("scores an incomplete unit as zero", () => {
    const halfBacks = cohesion({ 9: "A" }, lineups).find((item) => item.unit.name === "Half-backs");
    expect(halfBacks).toMatchObject({ total: 0, names: ["A", null] });
  });

  it("averages matches started over every pair in the unit", () => {
    const front = [
      lineup({ 1: ["A", 80], 2: ["B", 80], 3: ["C", 80] }),
      lineup({ 1: ["A", 80], 2: ["B", 80], 3: ["D", 80] }),
      lineup({ 1: ["A", 80], 2: ["E", 80], 3: ["C", 80] }),
    ];
    // Pairs: A–B 2, A–C 2, B–C 1 → 1.7; all three together once.
    const unit = cohesion({ 1: "A", 2: "B", 3: "C" }, front).find(
      (item) => item.unit.name === "Front row",
    );
    expect(unit).toMatchObject({ total: 1, pairAverage: 1.7, matches: 3 });
  });

  it("ignores replacements", () => {
    const bench = [lineup({ 9: ["A", 80], 21: ["B", 20] })];
    const halfBacks = cohesion({ 9: "A", 10: "B" }, bench).find(
      (item) => item.unit.name === "Half-backs",
    );
    expect(halfBacks?.total).toBe(0);
  });
});
