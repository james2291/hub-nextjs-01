"use client";

// Past lineups: shirts 1–23 down the side, the last 5 or 10 matches across, each cell the player
// who wore the shirt with a bar for minutes played. Fixtures are real; team sheets are demo.
import { Shirt } from "lucide-react";
import NextLink from "next/link";
import { useState } from "react";

import type { Lineup, LineupMatch } from "@/data/squads";
import { ukDayMonth } from "@/lib/rugby";
import { cn } from "@/lib/utils";

const GROUPS = {
  all: { label: "All 23", shirts: Array.from({ length: 23 }, (_, index) => index + 1) },
  forwards: { label: "Forwards", shirts: [1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 19, 20] },
  backs: { label: "Backs", shirts: [9, 10, 11, 12, 13, 14, 15, 21, 22, 23] },
  starters: { label: "Starting XV", shirts: Array.from({ length: 15 }, (_, index) => index + 1) },
  bench: { label: "Replacements", shirts: [16, 17, 18, 19, 20, 21, 22, 23] },
} as const;
type Group = keyof typeof GROUPS;

export function PastLineups({ recent }: { recent: Array<{ match: LineupMatch; lineup: Lineup }> }) {
  const [count, setCount] = useState<5 | 10>(5);
  const [group, setGroup] = useState<Group>("all");
  const shown = recent.slice(0, count);
  const columns = `72px repeat(${shown.length}, minmax(190px, 1fr))`;

  if (recent.length === 0) {
    return (
      <section className="rounded border border-line bg-panel px-4 py-6 text-mute">
        Past lineups need team sheets, which aren&apos;t in the feeds for this club yet.
      </section>
    );
  }

  return (
    <section className="min-w-0 max-w-full rounded border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-4 py-2.5">
        <h2 className="text-[13px] font-semibold">Past lineups</h2>
        <div role="radiogroup" aria-label="Matches" className="ml-auto flex gap-1">
          {([5, 10] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={count === value}
              onClick={() => setCount(value)}
              className={cn(
                "h-[28px] min-h-0 rounded-[3px] border px-2.5 text-xs",
                count === value
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-panel hover:bg-subtle",
              )}
            >
              Last {value}
            </button>
          ))}
        </div>
        <select
          aria-label="Shirts"
          value={group}
          onChange={(event) => setGroup(event.target.value as Group)}
          className="h-[28px] rounded-[3px] border border-line bg-panel px-2 text-xs"
        >
          {Object.entries(GROUPS).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
      </div>
      {/* relative: keeps the absolutely positioned sr-only labels inside the scroll box. */}
      <div className="relative overflow-x-auto">
        <div role="table" aria-label="Past lineups" style={{ minWidth: 72 + shown.length * 190 }}>
          <div
            role="row"
            className="grid border-b border-line bg-sunken"
            style={{ gridTemplateColumns: columns }}
          >
            <span
              role="columnheader"
              className="sticky left-0 z-10 flex items-end bg-sunken px-3 pb-2 text-[11px] font-medium text-mute"
            >
              Shirt
            </span>
            {shown.map(({ match }) => (
              <NextLink
                key={match.id}
                role="columnheader"
                href={`/matches/${match.id}`}
                className="flex items-start gap-2 border-l border-line2 px-3 py-2 hover:bg-subtle"
              >
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-[3px] text-[9px] font-bold"
                  style={{ background: match.opponent.colour, color: match.opponent.onColour }}
                >
                  {match.opponent.code}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold uppercase">
                    {match.home ? "v" : "at"} {match.opponent.shortName}
                  </span>
                  <span className="block truncate text-[10px] uppercase text-mute">
                    {match.venue}
                  </span>
                  <span className="block text-[10px] uppercase text-mute">
                    {ukDayMonth(match.dateTime)} · {match.score}
                  </span>
                </span>
                {match.result && (
                  <span
                    aria-label={
                      match.result === "W" ? "Won" : match.result === "L" ? "Lost" : "Drawn"
                    }
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white",
                      match.result === "W"
                        ? "bg-win"
                        : match.result === "L"
                          ? "bg-loss"
                          : "bg-mute",
                    )}
                  >
                    {match.result}
                  </span>
                )}
              </NextLink>
            ))}
          </div>
          {GROUPS[group].shirts.map((shirt) => (
            <div
              key={shirt}
              role="row"
              className={cn(
                "grid border-b border-line2 last:border-b-0",
                shirt === 16 && group === "all" && "border-t-2 border-t-line",
              )}
              style={{ gridTemplateColumns: columns }}
            >
              <span
                role="rowheader"
                className="sticky left-0 z-10 grid place-items-center bg-panel py-1"
              >
                <span
                  className="relative grid size-8 place-items-center"
                  aria-label={`Shirt ${shirt}`}
                >
                  <Shirt aria-hidden="true" className="absolute size-8 stroke-[1.25] text-ink" />
                  <span aria-hidden="true" className="relative mt-1 text-[9px] font-semibold">
                    {shirt}
                  </span>
                </span>
              </span>
              {shown.map(({ match, lineup }) => {
                const entry = lineup[shirt];
                const mins = entry?.mins ?? 0;
                return (
                  <span
                    key={match.id}
                    role="cell"
                    className="flex items-center gap-2 border-l border-line2 px-3 py-1.5"
                  >
                    {entry ? (
                      <>
                        <span className="relative h-6 min-w-0 flex-1">
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 rounded-[2px] bg-win/15"
                            style={{ width: `${(mins / 80) * 100}%` }}
                          />
                          {entry.id ? (
                            <NextLink
                              href={`/players/${entry.id}`}
                              className="relative flex h-full items-center truncate px-1.5 text-[13px] hover:underline"
                            >
                              {entry.name}
                            </NextLink>
                          ) : (
                            <span
                              className={cn(
                                "relative flex h-full items-center truncate px-1.5 text-[13px]",
                                mins === 0 && "text-mute",
                              )}
                            >
                              {entry.name}
                            </span>
                          )}
                        </span>
                        <span
                          className={cn(
                            "w-6 text-right font-semibold tabular-nums",
                            mins === 80 ? "text-win" : mins === 0 && "text-faint",
                          )}
                        >
                          {mins === 0 ? "–" : mins}
                          <span className="sr-only"> minutes</span>
                        </span>
                      </>
                    ) : (
                      <span className="text-faint">–</span>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 border-t border-line2 px-4 py-2.5 text-xs text-mute">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-[1px] bg-win/15" /> Minutes played, out of 80
        </span>
        <span>– on the bench, not used</span>
        <span className="ml-auto">Newest first · click a match to open it</span>
      </div>
    </section>
  );
}
