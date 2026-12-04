// Server wrapper for the Squad tab: the club's next fixture and its played fixtures (hub clock,
// real feeds), demo team sheets for those fixtures, and the demo roster. Cohesion counts every
// played match; Past lineups shows the latest ten.
import { TeamSquad, type SquadPlayer } from "@/components/oval/team/squad";
import { players } from "@/data/hub";
import {
  demoAge,
  generateLineup,
  hasDemoSquad,
  lineupMatch,
  primaryShirt,
  squadPool,
  type Lineup,
  type LineupMatch,
} from "@/data/squads";
import { hubNow, isPlayed } from "@/lib/now";
import { groupForPosition, groupForShirt, labelForShirt } from "@/lib/positions";
import { opponentOf, ukDate, type Fixture } from "@/lib/rugby";
import { getClub, getFixtures, getNextFixture } from "@/server/feeds";

/** Team sheets are due at 12:00 UK two days before kick-off. */
function sheetDue(fixture: Fixture): string {
  const due = new Date(new Date(fixture.dateTime).getTime() - 2 * 24 * 60 * 60 * 1000);
  return `${ukDate(due).replace(/ \d{4}$/, "")} 12:00`;
}

export function TeamSquadPage({ slug }: { slug: string }) {
  const club = getClub(slug);
  if (!club) return null;
  const now = hubNow();
  const next = getNextFixture(slug, now);
  const opponent = next ? opponentOf(next, slug) : null;
  const history: Array<{ match: LineupMatch; lineup: Lineup }> = [];
  if (hasDemoSquad(slug)) {
    const played = getFixtures({ club: slug })
      .filter((fixture) => fixture.scored && isPlayed(fixture.dateTime, now))
      .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
    for (const fixture of played) {
      const match = lineupMatch(fixture, slug);
      const lineup = generateLineup(fixture.id, slug);
      if (match && lineup) history.push({ match, lineup });
    }
  }
  const hubPlayers = players.filter((player) => player.teamId === slug);

  // Demo squad: the whole pool, with apps and minutes counted from the demo team sheets. Without a
  // demo squad, the Hub's players for the club.
  let roster: SquadPlayer[];
  if (hasDemoSquad(slug)) {
    roster = squadPool(slug).map((member) => {
      const hub = hubPlayers.find((player) => player.id === member.id);
      const shirt = primaryShirt(slug, member.name) ?? 23;
      const played = history.flatMap(({ lineup }) =>
        Object.values(lineup).filter((entry) => entry.name === member.name && entry.mins > 0),
      );
      return {
        id: member.id ?? null,
        name: member.name,
        position: labelForShirt(shirt),
        group: groupForShirt(shirt),
        age: hub?.age ?? demoAge(member.name),
        apps: played.length,
        mins: played.reduce((sum, entry) => sum + entry.mins, 0),
      };
    });
  } else {
    roster = hubPlayers.map((player) => ({
      id: player.id,
      name: player.name,
      position: player.position,
      group: groupForPosition(player.position),
      age: player.age,
      apps: player.apps,
      mins: player.mins,
    }));
  }
  const pool = hasDemoSquad(slug)
    ? squadPool(slug)
    : roster.map((player) => ({ name: player.name, ...(player.id ? { id: player.id } : {}) }));

  return (
    <TeamSquad
      clubName={club.name}
      fixtureLabel={next && opponent ? `${next.round} v ${opponent.name}` : null}
      sheetDue={next ? sheetDue(next) : null}
      players={roster}
      pool={pool}
      recent={history.slice(0, 10)}
      lineups={history.map((item) => item.lineup)}
    />
  );
}
