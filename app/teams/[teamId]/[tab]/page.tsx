import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { entityTabLabel, isEntityTab } from "@/components/oval/entity-navigation";
import { EntityFixtureCard } from "@/components/oval/entity-fixture-card";
import { EntityVideoPage } from "@/components/oval/video/entity-video-page";
import { TeamSquadPage } from "@/components/oval/team/squad-page";
import { TeamStats } from "@/components/oval/team/stats";
import { teamHeader } from "@/server/entities";

type Params = Promise<{ teamId: string; tab: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { teamId, tab } = await params;
  const label = entityTabLabel("team", tab);
  const title = `${label} · ${teamHeader(teamId)?.title ?? "Team"} | Oval Hub`;
  return { title, openGraph: { title, type: "website" }, twitter: { card: "summary_large_image" } };
}

export default async function TeamTabPage({ params }: { params: Params }) {
  const { teamId, tab } = await params;
  // Legacy tab slugs are redirected in proxy.ts (src/lib/legacy-routes.ts).
  if (!isEntityTab("team", tab)) notFound();
  if (tab === "fixtures") return <EntityFixtureCard kind="team" id={teamId} />;
  if (tab === "video") return <EntityVideoPage kind="team" id={teamId} />;
  if (tab === "squad") return <TeamSquadPage slug={teamId} />;
  return <TeamStats slug={teamId} />;
}
