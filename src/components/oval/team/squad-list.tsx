"use client";

// Team Squad → Squad view: the club's players with position, age, appearances and minutes, filtered
// by positional group and age band. Shirt is the player's number on the current Cohesion Selector
// sheet. Demo data until the squad feed exists.
import NextLink from "next/link";
import { useState } from "react";

import { POSITION_GROUPS, type PositionGroup } from "@/lib/positions";

export type SquadPlayer = {
  id: string | null;
  name: string;
  position: string;
  group: PositionGroup;
  age: number;
  apps: number;
  mins: number;
};

const AGES = [
  ["all", "All ages", () => true],
  ["u23", "Under 23", (age: number) => age < 23],
  ["23-26", "23–26", (age: number) => age >= 23 && age <= 26],
  ["27-30", "27–30", (age: number) => age >= 27 && age <= 30],
  ["31+", "31 and over", (age: number) => age >= 31],
] as const;
type AgeBand = (typeof AGES)[number][0];

const COLUMNS =
  "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_44px_44px_64px_44px] sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_60px_60px_80px_60px]";

export function SquadList({
  clubName,
  players,
  sheet,
}: {
  clubName: string;
  players: SquadPlayer[];
  sheet: Record<number, string>;
}) {
  const [group, setGroup] = useState<PositionGroup | "all">("all");
  const [ages, setAges] = useState<AgeBand>("all");
  const inBand = AGES.find(([key]) => key === ages)?.[2] ?? (() => true);
  const shown = players
    .filter((player) => (group === "all" || player.group === group) && inBand(player.age))
    .sort(
      (a, b) =>
        POSITION_GROUPS.indexOf(a.group) - POSITION_GROUPS.indexOf(b.group) ||
        a.name.localeCompare(b.name),
    );
  const average = shown.length
    ? (shown.reduce((sum, player) => sum + player.age, 0) / shown.length).toFixed(1)
    : null;

  return (
    <section className="min-w-0 rounded border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-4 py-2.5">
        <label className="flex items-center gap-2 text-xs text-mute">
          Position
          <select
            value={group}
            onChange={(event) => setGroup(event.target.value as PositionGroup | "all")}
            className="h-[30px] rounded-[3px] border border-line bg-panel px-2 text-[13px] text-ink"
          >
            <option value="all">All positions</option>
            {POSITION_GROUPS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-mute">
          Age
          <select
            value={ages}
            onChange={(event) => setAges(event.target.value as AgeBand)}
            className="h-[30px] rounded-[3px] border border-line bg-panel px-2 text-[13px] text-ink"
          >
            {AGES.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <span className="ml-auto text-xs text-mute" aria-live="polite">
          {shown.length} of {players.length} players
          {average ? ` · average age ${average}` : ""}
        </span>
      </div>
      <div className="relative overflow-x-auto">
        <div role="table" aria-label={`${clubName} squad`} className="min-w-[420px]">
          <div
            role="row"
            className={`grid h-[30px] ${COLUMNS} items-center gap-2.5 border-b border-line2 px-4 text-[11px] font-medium text-mute`}
          >
            <span role="columnheader">Player</span>
            <span role="columnheader">Position</span>
            <span role="columnheader" className="text-right">
              Age
            </span>
            <span role="columnheader" className="text-right">
              Apps
            </span>
            <span role="columnheader" className="text-right">
              Minutes
            </span>
            <span role="columnheader" className="text-right">
              Shirt
            </span>
          </div>
          {shown.map((player) => {
            const shirt = Object.entries(sheet).find(([, name]) => name === player.name)?.[0];
            return (
              <div
                key={player.name}
                role="row"
                className={`grid h-[35px] ${COLUMNS} items-center gap-2.5 border-b border-line2 px-4 last:border-b-0`}
              >
                <span role="cell" className="flex min-w-0">
                  {player.id ? (
                    <NextLink href={`/players/${player.id}`} className="truncate hover:underline">
                      {player.name}
                    </NextLink>
                  ) : (
                    <span className="truncate">{player.name}</span>
                  )}
                </span>
                <span role="cell" className="truncate text-mute">
                  {player.position}
                </span>
                <span role="cell" className="text-right tabular-nums">
                  {player.age}
                </span>
                <span role="cell" className="text-right tabular-nums">
                  {player.apps}
                </span>
                <span role="cell" className="text-right tabular-nums">
                  {player.mins.toLocaleString("en-GB")}
                </span>
                <span role="cell" className="text-right tabular-nums">
                  {shirt ?? "–"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {shown.length === 0 && (
        <p className="px-4 py-6 text-mute">
          {players.length === 0
            ? `No players with connected data for ${clubName}.`
            : "No players match these filters."}
        </p>
      )}
    </section>
  );
}
