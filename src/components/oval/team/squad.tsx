"use client";

// Team Squad: three views. Cohesion Selector picks the matchday 23 on the pitch and shows each
// positional unit's cohesion (matches started together across every played match); Past lineups shows
// shirts 1–23 for the last 5 or 10 matches; Roster lists the Hub's players. Fixtures are real;
// team sheets and players are demo data until the feeds have them. Player availability is out of
// scope and not shown.
import NextLink from "next/link";
import { useState } from "react";

import { ComingSoonButton } from "@/components/oval/coming-soon";
import { DataNote } from "@/components/oval/primitives";
import { CohesionSelector } from "@/components/oval/team/cohesion-selector";
import { PastLineups } from "@/components/oval/team/past-lineups";
import type { Lineup, LineupMatch, SquadMember } from "@/data/squads";
import { STARTING } from "@/lib/positions";
import { cn } from "@/lib/utils";

export type SquadPlayer = {
  id: string;
  name: string;
  position: string;
  apps: number;
  mins: number;
  headline: { value: string; label: string } | null;
};

/** Default shirt for a demo player, from their position. */
function shirtFor(position: string): number | null {
  const match = STARTING.find((slot) => slot.label.toLowerCase() === position.toLowerCase());
  if (match) return match.number;
  if (/flanker/i.test(position)) return 7;
  if (/fullback/i.test(position)) return 15;
  return null;
}

const VIEWS = [
  ["cohesion", "Cohesion Selector"],
  ["lineups", "Past lineups"],
  ["roster", "Roster"],
] as const;
type View = (typeof VIEWS)[number][0];

export function TeamSquad({
  clubName,
  fixtureLabel,
  sheetDue,
  players,
  pool,
  recent,
  lineups,
}: {
  clubName: string;
  fixtureLabel: string | null;
  sheetDue: string | null;
  players: SquadPlayer[];
  pool: SquadMember[];
  recent: Array<{ match: LineupMatch; lineup: Lineup }>;
  /** Every played match's team sheet, newest first, for cohesion. */
  lineups: Lineup[];
}) {
  const [view, setView] = useState<View>("cohesion");
  // Start from the last team sheet; without one, place the Hub's players by position.
  const [sheet, setSheet] = useState<Record<number, string>>(() => {
    const latest = recent[0]?.lineup;
    const initial: Record<number, string> = {};
    if (latest) {
      for (const [shirt, entry] of Object.entries(latest)) initial[Number(shirt)] = entry.name;
      return initial;
    }
    for (const player of players) {
      const shirt = shirtFor(player.position);
      if (shirt && !initial[shirt]) initial[shirt] = player.name;
    }
    return initial;
  });
  const [selected, setSelected] = useState(10);
  const picked = Object.keys(sheet).length;
  const assign = (shirt: number, name: string) =>
    setSheet((current) => {
      const next = Object.fromEntries(
        Object.entries(current).filter(([, value]) => value !== name),
      ) as Record<number, string>;
      if (name) next[shirt] = name;
      else delete next[shirt];
      return next;
    });

  return (
    <div className="flex min-w-0 flex-col gap-4 px-4 pb-8 pt-4 md:px-6">
      <DataNote label="DEMO DATA">
        Team sheets aren&apos;t in the feeds yet. Fixtures and results are real; players, picks,
        past lineups and minutes are Hub demo data. Picks stay in this browser tab.
      </DataNote>
      <div className="flex flex-wrap items-center gap-4">
        <div
          role="tablist"
          aria-label="Squad view"
          className="flex flex-wrap rounded-[3px] border border-line bg-panel p-1"
        >
          {VIEWS.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={cn(
                "h-[30px] rounded-[3px] px-3.5",
                view === key ? "bg-ink font-medium text-white" : "text-ink hover:bg-subtle",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{fixtureLabel ?? "No upcoming fixture"}</div>
          <div className="text-xs text-mute">
            {sheetDue ? `Team sheet due ${sheetDue} · ` : ""}
            <span className="text-amber">{picked} of 23 picked</span> · staff only
          </div>
        </div>
        <ComingSoonButton variant="default" needs="team sheets" className="ml-auto">
          Publish team
        </ComingSoonButton>
      </div>

      {view === "cohesion" ? (
        <CohesionSelector
          pool={pool}
          lineups={lineups}
          sheet={sheet}
          selected={selected}
          onSelect={setSelected}
          onAssign={assign}
        />
      ) : view === "lineups" ? (
        <PastLineups recent={recent} />
      ) : (
        <section className="rounded border border-line bg-panel">
          <div className="grid h-[30px] grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_60px_80px_minmax(0,1fr)_60px] items-center gap-2.5 border-b border-line2 px-4 text-[11px] font-medium text-mute">
            <span>Player</span>
            <span>Position</span>
            <span className="text-right">Apps</span>
            <span className="text-right">Minutes</span>
            <span>Headline</span>
            <span className="text-right">Shirt</span>
          </div>
          {players.map((player) => {
            const shirt = Object.entries(sheet).find(([, name]) => name === player.name)?.[0];
            return (
              <div
                key={player.id}
                className="grid h-[35px] grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_60px_80px_minmax(0,1fr)_60px] items-center gap-2.5 border-b border-line2 px-4 last:border-b-0"
              >
                <NextLink href={`/players/${player.id}`} className="truncate hover:underline">
                  {player.name}
                </NextLink>
                <span className="text-mute">{player.position}</span>
                <span className="text-right tabular-nums">{player.apps}</span>
                <span className="text-right tabular-nums">
                  {player.mins.toLocaleString("en-GB")}
                </span>
                <span className="truncate">
                  {player.headline
                    ? `${player.headline.value} ${player.headline.label.toLowerCase()}`
                    : ""}
                </span>
                <span className="text-right tabular-nums">{shirt ?? "–"}</span>
              </div>
            );
          })}
          {players.length === 0 && (
            <p className="px-4 py-6 text-mute">No players with connected data for {clubName}.</p>
          )}
        </section>
      )}
    </div>
  );
}
