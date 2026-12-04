import { describe, expect, it } from "vitest";

import { leaderRows, PER_80_MIN_MINUTES, topPlayers } from "@/data/leaders";

const clubs = ["harlequins", "bath-rugby", "saracens", "sale-sharks"];

describe("topPlayers", () => {
  it("is deterministic and only includes the competition's clubs", () => {
    const rows = leaderRows(clubs, 18, "1011");
    expect(leaderRows(clubs, 18, "1011")).toEqual(rows);
    expect(rows.every((row) => clubs.includes(row.club))).toBe(true);
  });

  it("ranks highest first, at most 20, with no zeros", () => {
    const top = topPlayers(leaderRows(clubs, 18, "1011"), "carries", "total");
    expect(top.length).toBeLessThanOrEqual(20);
    expect(top.map((item) => item.rank)).toEqual(top.map((_, index) => index + 1));
    for (let i = 1; i < top.length; i += 1) {
      expect(top[i - 1]!.value).toBeGreaterThanOrEqual(top[i]!.value);
    }
    expect(top.every((item) => item.value > 0)).toBe(true);
  });

  it("per 80 leaves out players under the minutes threshold", () => {
    const rows = leaderRows(clubs, 18, "1011");
    const top = topPlayers(rows, "tackles", "per80");
    expect(top.every((item) => item.player.minutes >= PER_80_MIN_MINUTES)).toBe(true);
    const first = top[0]!;
    expect(first.value).toBeCloseTo((first.player.stats.tackles / first.player.minutes) * 80, 2);
  });
});
