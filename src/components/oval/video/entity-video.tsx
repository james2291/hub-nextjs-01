"use client";

// Video tab for teams, players and referees: Event Centre (search coded events across the
// subject's matches, watch them and add them to playlists) and Playlists (the user's own clip
// lists). Events are DEMO DATA (src/data/video-events.ts) until /api/v1/events is reshaped;
// playlists live in this browser (src/lib/playlists.ts) until /api/v1/playlists is backed; the
// player is illustrative until the video service is connected.
import { ChevronLeft, ChevronRight, ListPlus, Play, Trash2 } from "lucide-react";
import NextLink from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DataNote } from "@/components/oval/primitives";
import type { VideoEvent } from "@/data/video-events";
import { ukDayMonth } from "@/lib/rugby";
import { usePlaylists, type PlaylistClip } from "@/lib/playlists";
import { useUrlState } from "@/lib/url-state";
import { cn } from "@/lib/utils";

const VIEWS = [
  { key: "events", label: "Event Centre" },
  { key: "playlists", label: "Playlists" },
] as const;
type View = (typeof VIEWS)[number]["key"];

const WINDOWS = [
  ["5", "Last 5 matches"],
  ["10", "Last 10 matches"],
  ["all", "Whole season"],
] as const;
type Window = (typeof WINDOWS)[number][0];

const PAGE = 60;
const NEW = "__new__";

const control =
  "h-[30px] rounded-[3px] border border-line bg-panel px-2 text-[13px] text-ink disabled:opacity-50";
const button =
  "inline-flex h-[30px] items-center justify-center gap-1.5 rounded-[3px] border border-line bg-panel px-3 text-[13px] font-medium text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45";

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function total(clips: VideoEvent[]): string {
  const seconds = clips.reduce((sum, clip) => sum + clip.duration, 0);
  return seconds >= 3600
    ? `${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min`
    : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

function ClipPlayer({
  clips,
  index,
  onIndex,
  emptyText,
}: {
  clips: VideoEvent[];
  index: number;
  onIndex: (index: number) => void;
  emptyText: string;
}) {
  const clip = clips[index];
  return (
    <section className="min-w-0 overflow-hidden rounded border border-line bg-panel">
      <div className="relative grid aspect-video place-items-center bg-ink text-white">
        <span className="absolute left-3 top-2.5 font-mono text-[10px] tracking-wide text-white/60">
          ILLUSTRATIVE
        </span>
        {clip ? (
          <div className="flex flex-col items-center gap-2 px-6 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-white/15">
              <Play aria-hidden="true" className="size-5 fill-white" />
            </span>
            <span className="text-[15px] font-semibold">
              {clip.label} · {clip.outcome}
            </span>
            <span className="text-xs text-white/70">
              {clip.match} · {ukDayMonth(clip.date)} · {clock(clip.clock)} · {clip.duration} s
            </span>
          </div>
        ) : (
          <span className="px-6 text-center text-sm text-white/70">{emptyText}</span>
        )}
        <span className="absolute bottom-2.5 right-3 text-[11px] text-white/60">
          Playback needs the video service
        </span>
      </div>
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          className={button}
          disabled={!clip || index === 0}
          onClick={() => onIndex(index - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" /> Previous
        </button>
        <span className="flex-1 text-center text-xs text-mute tabular-nums" aria-live="polite">
          {clip ? `Clip ${index + 1} of ${clips.length}` : "No clip"}
        </span>
        <button
          type="button"
          className={button}
          disabled={!clip || index >= clips.length - 1}
          onClick={() => onIndex(index + 1)}
        >
          Next <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      {clip && (
        <div className="border-t border-line2 px-3 py-2 text-xs text-mute">
          <NextLink href={`/matches/${clip.matchId}/video`} className="hover:underline">
            Open the full match video
          </NextLink>
        </div>
      )}
    </section>
  );
}

function EventCentre({
  subjectName,
  groups,
  events,
}: {
  subjectName: string;
  groups: string[];
  events: VideoEvent[];
}) {
  const { playlists, create, add } = usePlaylists();
  const [group, setGroup] = useUrlState<string>("group", "all", ["all", ...groups]);
  const [span, setSpan] = useUrlState<Window>(
    "matches",
    "5",
    WINDOWS.map(([key]) => key),
  );
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState(0);
  const [shown, setShown] = useState(PAGE);
  const [target, setTarget] = useState("");
  const [newName, setNewName] = useState("");

  const matchIds = useMemo(() => [...new Set(events.map((event) => event.matchId))], [events]);
  const results = useMemo(() => {
    const inWindow = new Set(span === "all" ? matchIds : matchIds.slice(0, Number(span)));
    const text = query.trim().toLowerCase();
    return events.filter(
      (event) =>
        inWindow.has(event.matchId) &&
        (group === "all" || event.group === group) &&
        (!text ||
          `${event.match} ${event.competition} ${event.label} ${event.outcome} ${ukDayMonth(event.date)}`
            .toLowerCase()
            .includes(text)),
    );
  }, [events, matchIds, span, group, query]);

  const playlistId = target || playlists[0]?.id || NEW;
  const picked = results.filter((event) => selected.has(event.id));
  const allPicked = results.length > 0 && picked.length === results.length;

  const toggle = (id: string) =>
    setSelected((now) => {
      const next = new Set(now);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const addToPlaylist = () => {
    if (picked.length === 0) return;
    const clips: PlaylistClip[] = picked.map((event) => ({ ...event, source: subjectName }));
    let id = playlistId;
    let name = playlists.find((item) => item.id === id)?.name;
    if (id === NEW) {
      name = newName.trim() || `${subjectName} clips`;
      id = create(name);
      setTarget(id);
      setNewName("");
    }
    const added = add(id, clips);
    toast.success(
      `Added ${added} clip${added === 1 ? "" : "s"} to ${name}` +
        (added < clips.length ? ` (${clips.length - added} already in it)` : ""),
    );
    setSelected(new Set());
  };

  const resetPaging = () => {
    setShown(PAGE);
    setCurrent(0);
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3 rounded border border-line bg-panel px-4 py-3">
        <label className="flex flex-col gap-1 text-xs text-mute">
          Event group
          <select
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              resetPaging();
            }}
            className={control}
          >
            <option value="all">All events</option>
            {groups.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-mute">
          Matches
          <select
            value={span}
            onChange={(event) => {
              setSpan(event.target.value as Window);
              resetPaging();
            }}
            className={control}
          >
            {WINDOWS.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-xs text-mute">
          Search
          <input
            type="search"
            value={query}
            placeholder="Opponent, event or outcome"
            onChange={(event) => {
              setQuery(event.target.value);
              resetPaging();
            }}
            className={control}
          />
        </label>
      </div>

      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_440px]">
        <section className="min-w-0 rounded border border-line bg-panel">
          <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-4 py-2.5">
            <label className="flex items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={allPicked}
                disabled={results.length === 0}
                onChange={() =>
                  setSelected(allPicked ? new Set() : new Set(results.map((event) => event.id)))
                }
                className="size-4 accent-[var(--club)]"
              />
              Select all
            </label>
            <span className="text-xs text-mute" aria-live="polite">
              {results.length} clips · {total(results)}
              {picked.length > 0 ? ` · ${picked.length} selected` : ""}
            </span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <select
                aria-label="Playlist to add to"
                value={playlistId}
                onChange={(event) => setTarget(event.target.value)}
                className={control}
              >
                {playlists.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.clips.length})
                  </option>
                ))}
                <option value={NEW}>New playlist…</option>
              </select>
              {playlistId === NEW && (
                <input
                  aria-label="New playlist name"
                  value={newName}
                  placeholder={`${subjectName} clips`}
                  onChange={(event) => setNewName(event.target.value)}
                  className={cn(control, "w-[170px]")}
                />
              )}
              <button
                type="button"
                className={cn(button, "border-club bg-club text-white hover:bg-club/90")}
                disabled={picked.length === 0}
                onClick={addToPlaylist}
              >
                <ListPlus aria-hidden="true" className="size-4" /> Add to playlist
              </button>
            </div>
          </div>
          {results.length === 0 ? (
            <p className="px-4 py-6 text-mute">No clips match these filters.</p>
          ) : (
            <ul>
              {results.slice(0, shown).map((event, index) => (
                <li
                  key={event.id}
                  className={cn(
                    "grid min-h-[44px] grid-cols-[20px_30px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line2 px-4 py-1.5 last:border-b-0",
                    index === current && "bg-club-tint",
                  )}
                >
                  <input
                    type="checkbox"
                    aria-label={`Select ${event.label}, ${event.match}, ${clock(event.clock)}`}
                    checked={selected.has(event.id)}
                    onChange={() => toggle(event.id)}
                    className="size-4 accent-[var(--club)]"
                  />
                  <button
                    type="button"
                    aria-label={`Play ${event.label}, ${event.match}, ${clock(event.clock)}`}
                    aria-pressed={index === current}
                    onClick={() => setCurrent(index)}
                    className="grid size-7 place-items-center rounded-full bg-ink text-white hover:bg-ink/80"
                  >
                    <Play aria-hidden="true" className="size-3 fill-white" />
                  </button>
                  <span className="min-w-0">
                    <span className="block truncate">
                      <span className="font-medium">{event.label}</span>
                      <span className="text-mute"> · {event.outcome}</span>
                    </span>
                    <span className="block truncate text-xs text-mute">
                      {event.match} · {ukDayMonth(event.date)} · {event.competition}
                    </span>
                  </span>
                  <span className="text-right text-xs text-mute tabular-nums">
                    {clock(event.clock)}
                    <span className="block text-faint">{event.duration} s</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {results.length > shown && (
            <button
              type="button"
              onClick={() => setShown((value) => value + PAGE)}
              className="h-9 w-full border-t border-line2 text-[13px] font-medium text-club hover:bg-subtle"
            >
              Show more ({results.length - shown} left)
            </button>
          )}
        </section>
        <div className="xl:sticky xl:top-4">
          <ClipPlayer
            clips={results}
            index={Math.min(current, Math.max(0, results.length - 1))}
            onIndex={setCurrent}
            emptyText="Pick a clip to watch."
          />
        </div>
      </div>
    </div>
  );
}

function Playlists() {
  const { playlists, create, remove, removeClip } = usePlaylists();
  const [active, setActive] = useState("");
  const [name, setName] = useState("");
  const [current, setCurrent] = useState(0);
  const playlist = playlists.find((item) => item.id === active) ?? playlists[0];

  return (
    <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_400px]">
      <section className="min-w-0 rounded border border-line bg-panel">
        <h2 className="border-b border-line2 px-4 py-2.5 text-[13px] font-semibold">
          My playlists
        </h2>
        {playlists.length === 0 ? (
          <p className="px-4 py-3 text-xs text-mute">None yet.</p>
        ) : (
          <ul>
            {playlists.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === playlist?.id}
                  onClick={() => {
                    setActive(item.id);
                    setCurrent(0);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 border-b border-line2 px-4 py-2 text-left hover:bg-subtle",
                    item.id === playlist?.id && "bg-club-tint font-medium",
                  )}
                >
                  <span className="truncate">{item.name}</span>
                  <span className="text-xs text-mute tabular-nums">{item.clips.length}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex gap-2 px-4 py-3"
          onSubmit={(event) => {
            event.preventDefault();
            const id = create(name);
            setActive(id);
            setName("");
          }}
        >
          <input
            aria-label="New playlist name"
            value={name}
            placeholder="New playlist"
            onChange={(event) => setName(event.target.value)}
            className={cn(control, "min-w-0 flex-1")}
          />
          <button type="submit" className={button}>
            Create
          </button>
        </form>
      </section>

      <section className="min-w-0 rounded border border-line bg-panel">
        {playlist ? (
          <>
            <div className="flex flex-wrap items-center gap-3 border-b border-line2 px-4 py-2.5">
              <h2 className="text-[13px] font-semibold">{playlist.name}</h2>
              <span className="text-xs text-mute">
                {playlist.clips.length} clips · {total(playlist.clips)}
              </span>
              <button
                type="button"
                className={cn(button, "ml-auto")}
                onClick={() => {
                  remove(playlist.id);
                  setActive("");
                  toast.success(`Deleted ${playlist.name}`);
                }}
              >
                <Trash2 aria-hidden="true" className="size-3.5" /> Delete playlist
              </button>
            </div>
            {playlist.clips.length === 0 ? (
              <p className="px-4 py-6 text-mute">
                Empty. In the Event Centre, tick clips and choose Add to playlist.
              </p>
            ) : (
              <ol>
                {playlist.clips.map((clip, index) => (
                  <li
                    key={clip.id}
                    className={cn(
                      "grid min-h-[44px] grid-cols-[22px_30px_minmax(0,1fr)_auto_30px] items-center gap-3 border-b border-line2 px-4 py-1.5 last:border-b-0",
                      index === current && "bg-club-tint",
                    )}
                  >
                    <span className="text-xs text-mute tabular-nums">{index + 1}</span>
                    <button
                      type="button"
                      aria-label={`Play ${clip.label}, ${clip.match}`}
                      aria-pressed={index === current}
                      onClick={() => setCurrent(index)}
                      className="grid size-7 place-items-center rounded-full bg-ink text-white hover:bg-ink/80"
                    >
                      <Play aria-hidden="true" className="size-3 fill-white" />
                    </button>
                    <span className="min-w-0">
                      <span className="block truncate">
                        <span className="font-medium">{clip.label}</span>
                        <span className="text-mute"> · {clip.outcome}</span>
                      </span>
                      <span className="block truncate text-xs text-mute">
                        {clip.source} · {clip.match} · {ukDayMonth(clip.date)}
                      </span>
                    </span>
                    <span className="text-right text-xs text-mute tabular-nums">
                      {clip.duration} s
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${clip.label}, ${clip.match} from ${playlist.name}`}
                      onClick={() => removeClip(playlist.id, clip.id)}
                      className="grid size-7 place-items-center rounded-[3px] text-mute hover:bg-subtle hover:text-ink"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : (
          <p className="px-4 py-6 text-mute">
            No playlists yet. Create one here, or in the Event Centre tick clips and choose Add to
            playlist.
          </p>
        )}
      </section>

      <div className="lg:col-span-2 xl:sticky xl:top-4 xl:col-span-1">
        <ClipPlayer
          clips={playlist?.clips ?? []}
          index={Math.min(current, Math.max(0, (playlist?.clips.length ?? 1) - 1))}
          onIndex={setCurrent}
          emptyText="Pick a playlist clip to watch."
        />
      </div>
    </div>
  );
}

export function EntityVideo({
  subjectName,
  groups,
  events,
}: {
  subjectName: string;
  groups: string[];
  events: VideoEvent[];
}) {
  const [view, setView] = useUrlState<View>(
    "view",
    "events",
    VIEWS.map((item) => item.key),
  );
  const { playlists } = usePlaylists();
  return (
    <div className="flex min-w-0 flex-col gap-4 px-4 pb-8 pt-5 md:px-6">
      <DataNote label="DEMO DATA">
        Matches are real; the coded events and clips are Hub demo data until the events feed is
        connected. Playlists are kept in this browser.
      </DataNote>
      <div
        role="tablist"
        aria-label="Video view"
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
            {item.key === "playlists" && playlists.length > 0 ? ` (${playlists.length})` : ""}
          </button>
        ))}
      </div>
      {view === "events" ? (
        <EventCentre subjectName={subjectName} groups={groups} events={events} />
      ) : (
        <Playlists />
      )}
    </div>
  );
}
