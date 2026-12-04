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
    expect(halfBacks).toMatchObject({ startsTogether: 2, minutesTogether: 140, score: 67 });
  });

  it("scores an incomplete unit as zero", () => {
    const halfBacks = cohesion({ 9: "A" }, lineups).find((item) => item.unit.name === "Half-backs");
    expect(halfBacks).toMatchObject({ startsTogether: 0, names: ["A", null] });
  });

  it("ignores replacements", () => {
    const bench = [lineup({ 9: ["A", 80], 21: ["B", 20] })];
    const halfBacks = cohesion({ 9: "A", 10: "B" }, bench).find(
      (item) => item.unit.name === "Half-backs",
    );
    expect(halfBacks?.startsTogether).toBe(0);
  });
});
