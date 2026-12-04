"use client";

// Cohesion Selector: pick the matchday 23 on the pitch (left); on the right, each positional unit
// of the selection with the total matches the whole unit has started together, the average per
// pair of its players, and the minutes they shared, over every played match. Demo team sheets
// until the feed exists.
import { cohesion } from "@/lib/cohesion";
import type { Lineup, SquadMember } from "@/data/squads";
import { BENCH, STARTING } from "@/lib/positions";
import { cn } from "@/lib/utils";

export function CohesionSelector({
  pool,
  lineups,
  sheet,
  selected,
  onSelect,
  onAssign,
}: {
  pool: SquadMember[];
  lineups: Lineup[];
  sheet: Record<number, string>;
  selected: number;
  onSelect: (shirt: number) => void;
  onAssign: (shirt: number, name: string) => void;
}) {
  const units = cohesion(sheet, lineups);
  const slot = [...STARTING, ...BENCH].find((item) => item.number === selected);
  const options = (shirt: number) =>
    pool.filter(
      (member) => sheet[shirt] === member.name || !Object.values(sheet).includes(member.name),
    );

  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_440px]">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="rounded border border-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold">Selected XV</h2>
            <div className="flex gap-4 text-xs text-mute">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-full border-2 border-ink" />
                Picked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-full border-2 border-dashed border-mute" />
                To pick
              </span>
            </div>
          </div>
          <div className="relative aspect-[750/660] w-full overflow-hidden rounded-[2px] bg-pitch">
            {[10, 30, 50, 70, 90].map((band) => (
              <div
                key={band}
                className="absolute inset-x-0 h-[10%] bg-pitch2"
                style={{ top: `${band}%` }}
              />
            ))}
            {[6, 26, 54, 94].map((line) => (
              <div
                key={line}
                className="absolute inset-x-0 h-px bg-white/30"
                style={{ top: `${line}%` }}
              />
            ))}
            <span className="absolute left-3.5 top-2.5 text-[11px] text-white">Attacking ↑</span>
            {STARTING.map((item) => {
              const name = sheet[item.number];
              const active = selected === item.number;
              return (
                <button
                  key={item.number}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(item.number)}
                  className="absolute flex min-h-0 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-full text-[13px] font-semibold sm:size-[46px] sm:text-[15px]",
                      name
                        ? "bg-white text-club"
                        : "border-2 border-dashed border-white/70 text-white",
                      active && "outline outline-[3px] outline-offset-1 outline-club",
                    )}
                  >
                    {item.number}
                  </span>{" "}
                  <span className="max-w-[120px] truncate whitespace-nowrap rounded-[2px] bg-ink/85 px-2 py-0.5 text-[11px] text-white max-sm:hidden">
                    {name ?? item.label}
                  </span>
                  <span className="sr-only">
                    {name ? `, ${item.label.toLowerCase()}` : ", open"}
                  </span>
                </button>
              );
            })}
          </div>
          {slot && (
            <label className="mt-3 flex flex-wrap items-center gap-2.5 rounded-[3px] bg-subtle px-3 py-2">
              <span className="font-semibold tabular-nums">{slot.number}</span>
              <span className="text-mute">{slot.label}</span>
              <select
                value={sheet[slot.number] ?? ""}
                onChange={(event) => onAssign(slot.number, event.target.value)}
                className="h-[30px] w-full rounded-[3px] border border-line bg-panel px-2 sm:ml-auto sm:w-[220px]"
              >
                <option value="">Open</option>
                {options(slot.number).map((member) => (
                  <option key={member.name} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>

        <section className="rounded border border-line bg-panel">
          <div className="flex h-10 items-center justify-between px-4">
            <h2 className="text-[13px] font-semibold">Replacements</h2>
            <span className="text-xs text-mute">
              {BENCH.filter((item) => sheet[item.number]).length} of 8
            </span>
          </div>
          {BENCH.map((item) => (
            <div
              key={item.number}
              className={cn(
                "mx-4 grid h-[44px] grid-cols-[28px_minmax(0,1fr)_minmax(0,180px)] items-center gap-3 border-t border-line2",
              )}
            >
              <span className="font-medium text-mute tabular-nums">{item.number}</span>
              <span className="truncate text-mute">{item.label}</span>
              <select
                aria-label={`${item.number} ${item.label}`}
                value={sheet[item.number] ?? ""}
                onChange={(event) => onAssign(item.number, event.target.value)}
                className="h-7 min-h-0 rounded-[3px] border border-line bg-panel px-1.5 text-[13px]"
              >
                <option value="">Open</option>
                {options(item.number).map((member) => (
                  <option key={member.name} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </section>
      </div>

      <section className="min-w-0 rounded border border-line bg-panel">
        <div className="flex min-h-10 items-center justify-between gap-3 border-b border-line2 px-4 py-2">
          <h2 className="text-[13px] font-semibold">Cohesion by positional group</h2>
          <span className="text-xs text-mute">{lineups.length} played matches</span>
        </div>
        {lineups.length === 0 ? (
          <p className="px-4 py-6 text-mute">
            Cohesion needs past team sheets, which aren&apos;t in the feeds for this club yet.
          </p>
        ) : (
          units.map((item) => {
            const complete = item.names.every((name) => name !== null);
            const pct = (value: number) => `${item.matches ? (value / item.matches) * 100 : 0}%`;
            return (
              <div key={item.unit.name} className="border-b border-line2 px-4 py-3 last:border-b-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 font-semibold">
                    {item.unit.name}
                    <span className="ml-2 font-mono text-[11px] font-normal text-faint">
                      {item.unit.shirts.join(" · ")}
                    </span>
                  </span>
                  <span className="shrink-0 text-right tabular-nums">
                    {complete ? (
                      <>
                        <span className="font-semibold">{item.total}</span>
                        <span className="text-xs text-mute"> total · </span>
                        <span className="font-semibold">{item.pairAverage}</span>
                        <span className="text-xs text-mute"> avg</span>
                      </>
                    ) : (
                      <span className="text-faint">–</span>
                    )}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-mute">
                  {item.names.map((name) => name ?? "Open").join(", ")}
                </div>
                <div className="relative mt-2 h-2 bg-line2" aria-hidden="true">
                  {complete && (
                    <>
                      <span
                        className="absolute inset-y-0 left-0 bg-compare"
                        style={{ width: pct(item.total) }}
                      />
                      <span
                        className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-ink"
                        style={{ left: pct(item.pairAverage) }}
                      />
                    </>
                  )}
                </div>
                <div className="mt-1 text-[11px] text-mute">
                  {complete
                    ? `${item.total} of ${item.matches} matches started together · average ${item.pairAverage} per pair · ${item.minutesTogether.toLocaleString("en-GB")} min together`
                    : "Pick every shirt in the unit to see its cohesion"}
                </div>
              </div>
            );
          })
        )}
        <div className="flex flex-wrap gap-4 border-t border-line2 px-4 py-2.5 text-xs text-mute">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-3.5 bg-compare" /> Total: whole unit started together
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-ink" /> Average: matches started per pair of players
          </span>
        </div>
      </section>
    </div>
  );
}
