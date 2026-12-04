// Competition Stats: Top 20s (player leaders per stat), with Team stats and Player stats views to
// come. Server component; the Top 20s are DEMO DATA (src/data/leaders.ts) until the player stats
// feed. Club rankings and season totals are on the Table tab (club-rankings.tsx).
import { PageBody } from "@/components/oval/app-shell";
import { CompetitionStatsViews } from "@/components/oval/competition/stats-views";
import type { TopStat } from "@/components/oval/competition/top-players";
import { DataNote } from "@/components/oval/primitives";
import { LEADER_STATS, PER_80_MIN_MINUTES, leaderRows, topPlayers } from "@/data/leaders";
import { getCompetition, getStandings } from "@/server/feeds";

export function CompetitionStats({ slug }: { slug: string }) {
  const competition = getCompetition(slug);
  const standings = getStandings(slug);
  if (!competition) return null;
  if (!standings) {
    return (
      <PageBody>
        <DataNote>Player Top 20s need a standings feed for {competition.name}.</DataNote>
      </PageBody>
    );
  }
  const clubs = new Map(standings.rows.map((row) => [row.club.slug, row.club]));
  const rows = leaderRows(
    [...clubs.keys()],
    Math.max(...standings.rows.map((row) => row.played)),
    `${competition.id}`,
  );
  const top: TopStat[] = LEADER_STATS.map(({ key, label }) => {
    const entries = (mode: "total" | "per80") =>
      topPlayers(rows, key, mode).flatMap(({ player, value, rank }) => {
        const club = clubs.get(player.club);
        return club
          ? [
              {
                rank,
                name: player.name,
                id: player.id,
                value,
                club: {
                  name: club.name,
                  code: club.code,
                  colour: club.colour,
                  onColour: club.onColour,
                },
              },
            ]
          : [];
      });
    return { key, label, total: entries("total"), per80: entries("per80") };
  });

  return (
    <PageBody>
      <CompetitionStatsViews top={top} minMinutes={PER_80_MIN_MINUTES} />
    </PageBody>
  );
}
