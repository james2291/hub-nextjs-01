// Server wrapper for the Video tab on teams, players and referees: picks the subject's played
// matches (real fixtures, hub clock) and its demo events, then renders the client EntityVideo.
// Players only get matches they were in the matchday 23 for (demo team sheets).
import { notFound } from "next/navigation";

import { EntityVideo } from "@/components/oval/video/entity-video";
import { getPlayer } from "@/data/hub";
import { demoMinutes } from "@/data/squads";
import { demoVideoEvents, videoGroups, type VideoSubjectKind } from "@/data/video-events";
import { hubNow, isPlayed } from "@/lib/now";
import type { Fixture } from "@/lib/rugby";
import { getClub, getFixtures, getReferee } from "@/server/feeds";

function subject(
  kind: VideoSubjectKind,
  id: string,
): { name: string; fixtures: Fixture[]; perspective?: string } | undefined {
  const now = hubNow();
  const played = (fixtures: Fixture[]) =>
    fixtures.filter((fixture) => fixture.scored && isPlayed(fixture.dateTime, now));
  if (kind === "team") {
    const club = getClub(id);
    return club
      ? { name: club.name, fixtures: played(getFixtures({ club: id })), perspective: id }
      : undefined;
  }
  if (kind === "referee") {
    const referee = getReferee(id);
    return referee
      ? { name: referee.name, fixtures: played(getFixtures({ referee: id })) }
      : undefined;
  }
  const player = getPlayer(id);
  if (!player) return undefined;
  return {
    name: player.name,
    fixtures: played(getFixtures({ club: player.teamId })).filter(
      (fixture) => (demoMinutes(player, fixture.id) ?? 0) > 0,
    ),
    perspective: player.teamId,
  };
}

export function EntityVideoPage({ kind, id }: { kind: VideoSubjectKind; id: string }) {
  const found = subject(kind, id);
  if (!found) notFound();
  return (
    <EntityVideo
      subjectName={found.name}
      groups={videoGroups(kind)}
      events={demoVideoEvents(kind, id, found.fixtures, found.perspective)}
    />
  );
}
