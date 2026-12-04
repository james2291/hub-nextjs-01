"use client";

// TEMPORARY HOLD: seeded per player and action until the Hub API sends x/y event coordinates.
// Season heatmap on an upright pitch: the field of play in ten 10 m bands, own try line at the
// bottom, attacking up. Toggle the action (carry, tackle, kick, pass); each band is shaded by its
// share of that action and carries a bar with the percentage. ILLUSTRATIVE: the shape follows
// the player's position and the action.
import { useState } from "react";

import { seeded } from "@/lib/seeded";
import { cn } from "@/lib/utils";

export const ACTIONS = ["Carry", "Tackle", "Kick", "Pass"] as const;
export type Action = (typeof ACTIONS)[number];

const PLURAL: Record<Action, string> = {
  Carry: "carries",
  Tackle: "tackles",
  Kick: "kicks",
  Pass: "passes",
};

const ZONES = 10;

type Shape = { centre: number; spread: number };

/** Where a position's actions peak, in metres from the own try line, and how spread they are. */
function shape(position: string, action: Action): Shape {
  const p = position.toLowerCase();
  const back = /full ?back|wing|centre|fly|scrum|half/.test(p);
  const fullback = /full ?back/.test(p);
  const kicker = /fly|full ?back|scrum/.test(p);
  switch (action) {
    case "Carry":
      return fullback ? { centre: 42, spread: 24 } : { centre: back ? 60 : 64, spread: 17 };
    case "Tackle":
      return { centre: back ? 38 : 44, spread: 18 };
    case "Kick":
      return kicker ? { centre: fullback ? 24 : 32, spread: 14 } : { centre: 45, spread: 22 };
    case "Pass":
      return { centre: back ? 52 : 58, spread: back ? 20 : 15 };
  }
}

/** Season count of an action, roughly by position. */
function seasonCount(position: string, action: Action, random: () => number): number {
  const p = position.toLowerCase();
  const back = /full ?back|wing|centre|fly|scrum|half/.test(p);
  const base: Record<Action, number> = {
    Carry: back ? 110 : 150,
    Tackle: back ? 120 : 190,
    Kick: /fly|full ?back|scrum/.test(p) ? 140 : back ? 25 : 4,
    Pass: /scrum/.test(p) ? 900 : /fly/.test(p) ? 420 : back ? 160 : 70,
  };
  return Math.round(base[action] * (0.8 + random() * 0.4));
}

function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

/** Share (%) of an action in each 10 m band, own try line first; sums to 100. */
export function zoneShares(slug: string, position: string, action: Action = "Carry"): number[] {
  const random = seeded(hash(`${slug}:${action}`));
  const { centre, spread } = shape(position, action);
  const weights = Array.from({ length: ZONES }, (_, index) => {
    const mid = index * 10 + 5;
    return Math.exp(-(((mid - centre) / spread) ** 2) / 2) * (0.75 + random() * 0.5) + 0.02;
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const shares = weights.map((weight) => Math.round((weight / total) * 100));
  const drift = 100 - shares.reduce((sum, share) => sum + share, 0);
  const top = shares.indexOf(Math.max(...shares));
  shares[top] = (shares[top] ?? 0) + drift;
  return shares;
}

// Lines in metres from the own try line.
const LINES = [
  { at: 22, label: "22" },
  { at: 50, label: "Half" },
  { at: 78, label: "22" },
];

export function ZoneMap({
  slug,
  position,
  name,
}: {
  slug: string;
  position: string;
  name: string;
}) {
  const [action, setAction] = useState<Action>("Carry");
  const shares = zoneShares(slug, position, action);
  const count = seasonCount(position, action, seeded(hash(`${slug}:${action}:count`)));
  const max = Math.max(...shares, 1);
  const peak = shares.indexOf(max);
  const summary = shares
    .map((share, index) => `${index * 10}–${index * 10 + 10} m ${share}%`)
    .join(", ");
  // Draw the opposition end at the top.
  const rows = shares.map((share, index) => ({ share, index })).reverse();

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-[360px]">
        <div className="mb-1 flex justify-between text-[11px] text-mute">
          <span>Opposition try line</span>
          <span>Attacking ↑</span>
        </div>
        <div
          role="img"
          aria-label={`${name}: share of ${PLURAL[action]} by 10 metre zone from the own try line: ${summary}. Illustrative.`}
          className="relative aspect-[70/100] w-full overflow-hidden rounded-[2px] bg-pitch"
        >
          <div aria-hidden="true" className="absolute inset-0 grid grid-rows-10">
            {rows.map(({ share, index }) => {
              const heat = share / max;
              return (
                <div
                  key={index}
                  className="relative flex items-center border-b border-white/15 px-[12%] last:border-b-0"
                  style={{ background: `rgba(200, 16, 46, ${(heat * 0.55).toFixed(2)})` }}
                >
                  <span
                    className="block h-[45%] rounded-r-[2px] bg-white/85"
                    style={{ width: `${Math.max(1.5, heat * 72)}%` }}
                  />
                  <span className="ml-1.5 font-mono text-[11px] font-medium text-white tabular-nums">
                    {share}%
                  </span>
                </div>
              );
            })}
          </div>
          {LINES.map((line) => (
            <div key={line.at} aria-hidden="true">
              <div
                className="absolute inset-x-0 h-px bg-white/50"
                style={{ top: `${100 - line.at}%` }}
              />
              <span
                className="absolute right-1.5 -translate-y-full font-mono text-[10px] text-white/80"
                style={{ top: `${100 - line.at}%` }}
              >
                {line.label}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-1 text-[11px] text-mute">Own try line</div>
      </div>

      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label="Action" className="flex flex-wrap gap-1">
          {ACTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={action === item}
              onClick={() => setAction(item)}
              className={cn(
                "h-[30px] min-h-0 rounded-[3px] border px-3 text-[13px]",
                action === item
                  ? "border-ink bg-ink font-medium text-white"
                  : "border-line bg-panel hover:bg-subtle",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-subtle px-3 py-2">
            <div className="text-base font-semibold tabular-nums">{count}</div>
            <div className="text-[11px] text-mute">
              <span className="capitalize">{PLURAL[action]}</span> this season
            </div>
          </div>
          <div className="bg-subtle px-3 py-2">
            <div className="text-base font-semibold tabular-nums">
              {peak * 10}–{peak * 10 + 10} m
            </div>
            <div className="text-[11px] text-mute">Busiest zone ({max}%)</div>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 text-xs text-mute">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-3.5 bg-club/60" /> Darker zone, more {PLURAL[action]}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-3.5 rounded-r-[1px] border border-line bg-white" /> Bar: share of
            the season&apos;s {PLURAL[action]} in that 10 m band
          </span>
          <span>Metres from {name}&apos;s own try line, attacking up.</span>
        </div>
      </div>
    </div>
  );
}
