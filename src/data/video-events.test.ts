import { describe, expect, it } from "vitest";

import { demoVideoEvents, videoGroups } from "@/data/video-events";
import { getFixtures } from "@/server/feeds";

const fixtures = getFixtures({ club: "harlequins" })
  .filter((fixture) => fixture.scored)
  .slice(0, 5);

describe("demoVideoEvents", () => {
  it("is stable and only uses the subject's groups and matches", () => {
    const events = demoVideoEvents("team", "harlequins", fixtures, "harlequins");
    expect(demoVideoEvents("team", "harlequins", fixtures, "harlequins")).toEqual(events);
    expect(events.length).toBeGreaterThan(0);
    const groups = new Set(videoGroups("team"));
    const matches = new Set(fixtures.map((fixture) => fixture.id));
    expect(events.every((event) => groups.has(event.group) && matches.has(event.matchId))).toBe(
      true,
    );
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length);
  });

  it("writes match labels from the club's side", () => {
    const events = demoVideoEvents("team", "harlequins", fixtures, "harlequins");
    expect(events.every((event) => /^(v|at) /.test(event.match))).toBe(true);
  });

  it("orders newest match first, then by match clock", () => {
    const events = demoVideoEvents("referee", "christophe-ridley", fixtures);
    for (let i = 1; i < events.length; i += 1) {
      const [a, b] = [events[i - 1]!, events[i]!];
      expect(a.date > b.date || (a.date === b.date && a.clock <= b.clock)).toBe(true);
    }
  });
});
