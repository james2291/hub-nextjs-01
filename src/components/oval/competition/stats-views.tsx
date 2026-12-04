"use client";

// Competition Stats views: Top 20s (built), Team stats and Player stats (placeholders until the
// match stats feed exists). The view is kept in the URL (?view=).
import { DataNote } from "@/components/oval/primitives";
import { TopPlayers, type TopStat } from "@/components/oval/competition/top-players";
import { useUrlState } from "@/lib/url-state";
import { cn } from "@/lib/utils";

const VIEWS = [
  { key: "top-20s", label: "Top 20s" },
  { key: "team", label: "Team stats" },
  { key: "player", label: "Player stats" },
] as const;
type View = (typeof VIEWS)[number]["key"];

const PLACEHOLDERS: Record<Exclude<View, "top-20s">, { title: string; body: string }> = {
  team: {
    title: "Team stats",
    body: "Every club's attack, defence, set piece and kicking numbers for the season, sortable, as totals or per match. Coming with the match stats feed.",
  },
  player: {
    title: "Player stats",
    body: "Every player's numbers for the season with filters for club, position and minutes, as totals or per 80. Coming with the player stats feed.",
  },
};

export function CompetitionStatsViews({ top, minMinutes }: { top: TopStat[]; minMinutes: number }) {
  const [view, setView] = useUrlState<View>(
    "view",
    "top-20s",
    VIEWS.map((item) => item.key),
  );
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        role="tablist"
        aria-label="Stats view"
        className="flex w-fit flex-wrap rounded-[3px] border border-line bg-panel p-1"
      >
        {VIEWS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={view === item.key}
            onClick={() => setView(item.key)}
            className={cn(
              "h-[30px] rounded-[3px] px-3.5",
              view === item.key ? "bg-ink font-medium text-white" : "text-ink hover:bg-subtle",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {view === "top-20s" ? (
        <>
          <DataNote label="DEMO DATA">
            Clubs are real; players and their numbers are Hub demo data until the player stats feed
            exists.
          </DataNote>
          <TopPlayers stats={top} minMinutes={minMinutes} />
        </>
      ) : (
        <section className="rounded border border-dashed border-line bg-panel px-6 py-10 text-center">
          <h2 className="text-[15px] font-semibold">{PLACEHOLDERS[view].title}</h2>
          <p className="mx-auto mt-1.5 max-w-[560px] text-mute">{PLACEHOLDERS[view].body}</p>
          <span className="mt-3 inline-block rounded-[3px] bg-subtle px-2 py-0.5 font-mono text-[11px] text-mute">
            COMING SOON
          </span>
        </section>
      )}
    </div>
  );
}
