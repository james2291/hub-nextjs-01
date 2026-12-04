"use client";

// TEMPORARY HOLD: playlists kept in this browser (localStorage) until the playlists API is backed
// (docs/openapi.yaml /api/v1/playlists: per user). Clips are stored as snapshots, so a playlist can
// hold clips from any team, player or referee page. Replace with React Query over /api/v1/playlists;
// the Playlist shape matches what the page needs.
import { useSyncExternalStore } from "react";

import type { VideoEvent } from "@/data/video-events";

export type PlaylistClip = VideoEvent & { source: string };
export type Playlist = { id: string; name: string; clips: PlaylistClip[] };

const KEY = "oval-hub:playlists";
const EMPTY: Playlist[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Playlist[] } = { raw: null, value: EMPTY };

function read(): Playlist[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cache.value;
  }
  if (raw === cache.raw) return cache.value;
  let value: Playlist[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) value = parsed as Playlist[];
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: Playlist[]) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Storage blocked (private mode): keep this tab's copy in memory.
  }
  cache = { raw, value: next };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePlaylists() {
  const playlists = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    playlists,
    create(name: string): string {
      const id = `pl-${Date.now().toString(36)}`;
      write([...read(), { id, name: name.trim() || "Untitled playlist", clips: [] }]);
      return id;
    },
    rename(id: string, name: string) {
      write(read().map((item) => (item.id === id ? { ...item, name } : item)));
    },
    remove(id: string) {
      write(read().filter((item) => item.id !== id));
    },
    /** Adds clips, ignoring ones already in the playlist. Returns how many were added. */
    add(id: string, clips: PlaylistClip[]): number {
      let added = 0;
      write(
        read().map((item) => {
          if (item.id !== id) return item;
          const have = new Set(item.clips.map((clip) => clip.id));
          const fresh = clips.filter((clip) => !have.has(clip.id));
          added = fresh.length;
          return { ...item, clips: [...item.clips, ...fresh] };
        }),
      );
      return added;
    },
    removeClip(id: string, clipId: string) {
      write(
        read().map((item) =>
          item.id === id
            ? { ...item, clips: item.clips.filter((clip) => clip.id !== clipId) }
            : item,
        ),
      );
    },
  };
}
