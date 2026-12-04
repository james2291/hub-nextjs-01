"use client";

// Competition Stats → Player Top 20s: one card per stat with the leader, ranks 2–10 and "View all"
// for 11–20, as Total or Per 80 minutes. The server ranks both modes; this only switches between
// them. DEMO DATA until the player stats feed exists (src/data/leaders.ts).
import NextLink from "next/link";
import { useState } from "react";

import { Crest } from "@/components/oval/primitives";
import { cn } from "@/lib/utils";

export type TopClub = { name: string; code: string; colour: string; onColour: string };
export type TopEntry = {
  rank: number;
  name: string;
  id?: string | undefined;
  club: TopClub;
  value: number;
};
export type TopStat = { key: string; label: string; total: TopEntry[]; per80: TopEntry[] };

const MODES = [
  ["total", "Total"],
  ["per80", "Per 80 mins"],
] as const;
type Mode = (typeof MODES)[number][0];

function format(value: number, mode: Mode): string {
  return mode === "total" ? value.toLocaleString("en-GB") : value.toFixed(2);
}

function PlayerName({ entry, className }: { entry: TopEntry; className?: string }) {
  return entry.id ? (
    <NextLink href={`/players/${entry.id}`} className={cn("truncate hover:underline", className)}>
      {entry.name}
    </NextLink>
  ) : (
    <span className={cn("truncate", className)}>{entry.name}</span>
  );
}

function StatCard({ stat, mode }: { stat: TopStat; mode: Mode }) {
  const [all, setAll] = useState(false);
  const entries = stat[mode];
  const [leader, ...rest] = entries;
  const shown = all ? rest : rest.slice(0, 9);
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-panel">
      <h3 className="bg-club px-4 py-2 text-[13px] font-semibold text-white">{stat.label}</h3>
      {leader ? (
        <div className="flex items-center gap-3 border-b border-line bg-club-tint px-4 py-3">
          <div className="min-w-0 flex-1">
            <PlayerName entry={leader} className="block font-medium" />
            <div className="text-[26px] font-semibold leading-tight tabular-nums">
              {format(leader.value, mode)}
            </div>
          </div>
          <Crest {...leader.club} size={36} />
          <span className="sr-only">{leader.club.name}</span>
        </div>
      ) : (
        <p className="px-4 py-6 text-mute">No player has one yet.</p>
      )}
      <ol className="flex-1">
        {shown.map((entry) => (
          <li
            key={entry.name}
            className="grid h-[33px] grid-cols-[22px_26px_minmax(0,1fr)_auto] items-center gap-2 border-b border-line2 px-4 last:border-b-0"
          >
            <span className="text-mute tabular-nums">{entry.rank}</span>
            <Crest {...entry.club} size={26} />
            <span className="flex min-w-0">
              <PlayerName entry={entry} />
              <span className="sr-only">, {entry.club.name}</span>
            </span>
            <span className="text-right font-medium tabular-nums">{format(entry.value, mode)}</span>
          </li>
        ))}
      </ol>
      {rest.length > 9 && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
          className="h-9 border-t border-line2 text-[13px] font-medium text-club hover:bg-subtle"
        >
          {all ? "Show top 10" : `View all ${entries.length}`}
          <span className="sr-only"> for {stat.label.toLowerCase()}</span>
        </button>
      )}
    </section>
  );
}

export function TopPlayers({ stats, minMinutes }: { stats: TopStat[]; minMinutes: number }) {
  const [mode, setMode] = useState<Mode>("total");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[15px] font-semibold">Player Top 20s</h2>
        <div
          role="radiogroup"
          aria-label="Count"
          className="flex rounded-[3px] border border-line bg-panel p-1"
        >
          {MODES.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={mode === key}
              onClick={() => setMode(key)}
              className={cn(
                "h-[28px] rounded-[3px] px-3.5",
                mode === key ? "bg-ink font-medium text-white" : "text-ink hover:bg-subtle",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-mute">
          {mode === "per80"
            ? `Per 80 minutes played; players with at least ${minMinutes} minutes.`
            : "Season totals."}
        </span>
      </div>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={`${stat.key}-${mode}`} stat={stat} mode={mode} />
        ))}
      </div>
    </div>
  );
}
