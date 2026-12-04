import { describe, expect, it } from "vitest";

import { groupForPosition, groupForShirt, labelForShirt } from "@/lib/positions";

describe("position groups", () => {
  it("maps shirts to groups and labels", () => {
    expect(groupForShirt(3)).toBe("Props");
    expect(groupForShirt(16)).toBe("Hookers");
    expect(groupForShirt(8)).toBe("Back row");
    expect(groupForShirt(10)).toBe("Fly-halves");
    expect(groupForShirt(15)).toBe("Back three");
    expect(labelForShirt(7)).toBe("Openside flanker");
    expect(labelForShirt(21)).toBe("Scrum-half");
  });

  it("maps free-text positions to groups", () => {
    expect(groupForPosition("Openside flanker")).toBe("Back row");
    expect(groupForPosition("Number 8")).toBe("Back row");
    expect(groupForPosition("Inside centre")).toBe("Centres");
    expect(groupForPosition("Fullback")).toBe("Back three");
  });
});
