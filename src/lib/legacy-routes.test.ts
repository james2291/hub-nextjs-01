import { describe, expect, it } from "vitest";

import { legacyRedirect } from "@/lib/legacy-routes";

describe("legacyRedirect", () => {
  it("maps legacy entity tabs", () => {
    expect(legacyRedirect("/teams/harlequins/players")).toBe("/teams/harlequins/squad");
    expect(legacyRedirect("/competitions/gallagher-prem/live-xml")).toBe(
      "/competitions/gallagher-prem/fixtures",
    );
    expect(legacyRedirect("/referees/christophe-ridley/match-room")).toBe(
      "/referees/christophe-ridley",
    );
  });

  it("sends the old competition Feeds tab to the Fixture Card", () => {
    expect(legacyRedirect("/competitions/gallagher-prem/feeds")).toBe(
      "/competitions/gallagher-prem/fixtures",
    );
  });

  it("sends old video and clips tabs to the Video tab", () => {
    expect(legacyRedirect("/teams/harlequins/video-centre")).toBe("/teams/harlequins/video");
    expect(legacyRedirect("/players/marcus-smith/clips")).toBe("/players/marcus-smith/video");
    expect(legacyRedirect("/referees/christophe-ridley/video-centre")).toBe(
      "/referees/christophe-ridley/video",
    );
  });

  it("maps legacy match tabs", () => {
    expect(legacyRedirect("/matches/289001/lineups")).toBe("/matches/289001");
    expect(legacyRedirect("/matches/289001/player-data")).toBe("/matches/289001/match-centre");
  });

  it("leaves current and unknown URLs alone", () => {
    expect(legacyRedirect("/teams/harlequins/squad")).toBeNull();
    expect(legacyRedirect("/teams/harlequins")).toBeNull();
    expect(legacyRedirect("/teams/harlequins/players/extra")).toBeNull();
    expect(legacyRedirect("/opposition/bath/players")).toBeNull();
    expect(legacyRedirect("/teams/harlequins/constructor")).toBeNull();
  });
});
