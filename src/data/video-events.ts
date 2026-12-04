// TEMPORARY HOLD: DEMO DATA. Coded events with video timecodes for the Video tab's Event Centre,
// until GET /api/v1/events is reshaped (docs/openapi.yaml). The matches are real (fixtures feed);
// which events happened, when, and their outcomes are seeded per match and subject, so the same
// page always shows the same clips. Delete this file when the Event Centre reads /api/v1/events.
import { seeded } from "@/lib/seeded";
import type { Fixture } from "@/lib/rugby";

export type VideoSubjectKind = "team" | "player" | "referee";

export type VideoEvent = {
  id: string;
  matchId: number;
  match: string;
  date: string;
  competition: string;
  /** Match clock at the start of the clip, in seconds. */
  clock: number;
  group: string;
  label: string;
  outcome: string;
  /** Clip length in seconds. */
  duration: number;
};

type Group = { name: string; perMatch: number; labels: string[]; outcomes: string[] };

const GROUPS: Record<VideoSubjectKind, Group[]> = {
  team: [
    { name: "Tries", perMatch: 2.5, labels: ["Try"], outcomes: ["Converted", "Missed conversion"] },
    {
      name: "Line breaks",
      perMatch: 3,
      labels: ["Line break"],
      outcomes: ["Try", "Tackled", "Penalty won"],
    },
    {
      name: "Lineouts",
      perMatch: 6,
      labels: ["Lineout, own throw", "Lineout, opposition throw"],
      outcomes: ["Won clean", "Won tapped", "Lost", "Not straight"],
    },
    {
      name: "Scrums",
      perMatch: 5,
      labels: ["Scrum, own feed", "Scrum, opposition feed"],
      outcomes: ["Won", "Penalty won", "Penalty conceded", "Reset"],
    },
    {
      name: "Kicks",
      perMatch: 8,
      labels: ["Box kick", "Contestable kick", "Kick to touch", "Grubber"],
      outcomes: ["Regathered", "Lost", "Found touch", "50:22"],
    },
    {
      name: "Turnovers",
      perMatch: 4,
      labels: ["Jackal", "Interception", "Maul held up"],
      outcomes: ["Won", "Penalty won"],
    },
    {
      name: "Penalties",
      perMatch: 5,
      labels: ["Penalty conceded", "Penalty won"],
      outcomes: ["Offside", "Not releasing", "High tackle", "Hands in ruck", "Scrum"],
    },
    {
      name: "Restarts",
      perMatch: 3,
      labels: ["Restart, own", "Restart, receiving"],
      outcomes: ["Regathered", "Secured", "Lost"],
    },
  ],
  player: [
    {
      name: "Carries",
      perMatch: 7,
      labels: ["Carry"],
      outcomes: ["Gain line made", "Held up", "Offload", "Tackled behind gain line"],
    },
    {
      name: "Tackles",
      perMatch: 8,
      labels: ["Tackle"],
      outcomes: ["Dominant", "Made", "Missed", "Assist"],
    },
    {
      name: "Passes",
      perMatch: 6,
      labels: ["Pass", "Offload"],
      outcomes: ["Complete", "Try assist", "Forward pass", "Intercepted"],
    },
    {
      name: "Kicks",
      perMatch: 2,
      labels: ["Box kick", "Kick to touch", "Cross-field kick"],
      outcomes: ["Regathered", "Found touch", "Lost"],
    },
    {
      name: "Breakdown",
      perMatch: 5,
      labels: ["Ruck arrival", "Jackal"],
      outcomes: ["Cleaned out", "Turnover won", "Penalty won"],
    },
    {
      name: "Line breaks",
      perMatch: 0.8,
      labels: ["Line break"],
      outcomes: ["Try", "Tackled", "Offload"],
    },
    { name: "Tries", perMatch: 0.3, labels: ["Try"], outcomes: ["Converted", "Missed conversion"] },
    {
      name: "Penalties",
      perMatch: 0.8,
      labels: ["Penalty conceded"],
      outcomes: ["Offside", "Not rolling away", "High tackle"],
    },
  ],
  referee: [
    {
      name: "Penalties",
      perMatch: 20,
      labels: ["Penalty awarded"],
      outcomes: [
        "Offside",
        "Not releasing",
        "Hands in ruck",
        "High tackle",
        "Not rolling away",
        "Collapsing",
      ],
    },
    {
      name: "Free kicks",
      perMatch: 2,
      labels: ["Free kick"],
      outcomes: ["Early engagement", "Not straight", "Numbers in lineout"],
    },
    {
      name: "Cards",
      perMatch: 0.8,
      labels: ["Yellow card", "Red card (20 min)"],
      outcomes: ["Foul play", "Repeated infringement", "Cynical"],
    },
    {
      name: "Scrums",
      perMatch: 12,
      labels: ["Scrum"],
      outcomes: ["Completed", "Reset", "Penalty", "Free kick"],
    },
    {
      name: "TMO reviews",
      perMatch: 1.5,
      labels: ["TMO review"],
      outcomes: ["Try awarded", "Try not awarded", "Foul play: card", "No action"],
    },
    {
      name: "Advantage",
      perMatch: 6,
      labels: ["Advantage played"],
      outcomes: ["Over", "Called back"],
    },
  ],
};

export function videoGroups(kind: VideoSubjectKind): string[] {
  return GROUPS[kind].map((group) => group.name);
}

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

/**
 * Demo events for a subject over its played matches. `perspective` is the club the match label is
 * written from (team and player pages); referees see "Home v Away".
 */
export function demoVideoEvents(
  kind: VideoSubjectKind,
  subject: string,
  fixtures: Fixture[],
  perspective?: string,
): VideoEvent[] {
  const events: VideoEvent[] = [];
  for (const fixture of fixtures) {
    const random = seeded(hash(`${kind}:${subject}:${fixture.id}`));
    let match = `${fixture.home.club.shortName} v ${fixture.away.club.shortName}`;
    if (perspective) {
      const home = fixture.home.club.slug === perspective;
      const opponent = home ? fixture.away.club.shortName : fixture.home.club.shortName;
      match = `${home ? "v" : "at"} ${opponent}`;
    }
    for (const group of GROUPS[kind]) {
      const count = Math.floor(group.perMatch * (0.5 + random()) + random());
      for (let i = 0; i < count; i += 1) {
        const label = group.labels[Math.floor(random() * group.labels.length)] ?? group.name;
        const outcome = group.outcomes[Math.floor(random() * group.outcomes.length)] ?? "";
        events.push({
          id: `${fixture.id}-${kind}-${subject}-${group.name}-${i}`.replace(/\s+/g, "-"),
          matchId: fixture.id,
          match,
          date: fixture.dateTime,
          competition: fixture.competition.name,
          clock: Math.floor(random() * 80 * 60),
          group: group.name,
          label,
          outcome,
          duration: 8 + Math.floor(random() * 22),
        });
      }
    }
  }
  return events.sort((a, b) => b.date.localeCompare(a.date) || a.clock - b.clock);
}
