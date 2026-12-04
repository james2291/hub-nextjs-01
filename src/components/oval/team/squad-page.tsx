// Server wrapper for the Squad tab: the club's next fixture and its played fixtures (hub clock,
// real feeds), demo team sheets for those fixtures, and the demo roster. Cohesion counts every
// played match; Past lineups shows the latest ten.
import { TeamSquad, type SquadPlayer } from "@/components/oval/team/squad";
import { players } from "@/data/hub";
import {
  generateLineup,
  hasDemoSquad,
  lineupMatch,
  squadPool,
  type Lineup,
  type LineupMatch,
} from "@/data/squads";
import { hubNow, isPlayed } from "@/lib/now";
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
  const roster: SquadPlayer[] = players
    .filter((player) => player.teamId === slug)
    .map((player) => ({
      id: player.id,
      name: player.name,
      position: player.position,
      apps: player.apps,
      mins: player.mins,
      headline: player.stats[0]
        ? { value: player.stats[0].value, label: player.stats[0].label }
        : null,
    }));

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
  const pool = hasDemoSquad(slug)
    ? squadPool(slug)
    : roster.map((player) => ({ name: player.name, id: player.id }));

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
