"use client";

// Live XML downloader: fetch this match's Live XML every N seconds and save it to a local file.
// In Chrome and Edge, Start asks once where to save (File System Access API) and each fetch
// overwrites that file, so an import tool can watch one path. Other browsers can't write to a
// chosen file, so each fetch is a normal download. The server allows one request per 5 seconds
// per client and match (proxy.ts), so the interval can't go below that.
import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const MIN_SECONDS = 5;

type Writable = { write: (data: Blob) => Promise<void>; close: () => Promise<void> };
type FileHandle = { name: string; createWritable: () => Promise<Writable> };
type SavePicker = (options: {
  suggestedName: string;
  types: Array<{ description: string; accept: Record<string, string[]> }>;
}) => Promise<FileHandle>;

type Status =
  | { kind: "idle" }
  | { kind: "saved"; at: Date; bytes: number }
  | { kind: "error"; at: Date; message: string };

const button =
  "inline-flex h-[30px] w-fit items-center justify-center gap-1.5 rounded-[3px] px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-45";

function describe(response: Response): string {
  if (response.status === 503) return "Data service not connected";
  if (response.status === 429) return "Too soon: the server allows one request every 5 seconds";
  if (response.status === 404) return "No Live XML for this match yet";
  return `Request failed (${response.status})`;
}

function time(at: Date): string {
  return at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function LiveXmlDownloader({ matchId, fileName }: { matchId: number; fileName: string }) {
  const url = `/api/v1/matches/${matchId}/live-xml`;
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const [saves, setSaves] = useState(0);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const handle = useRef<FileHandle | null>(null);

  const valid = Number.isFinite(seconds) && seconds >= MIN_SECONDS;

  useEffect(() => {
    if (!running) return;
    async function fetchOnce(): Promise<void> {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) {
          setStatus({ kind: "error", at: new Date(), message: describe(response) });
          return;
        }
        const blob = await response.blob();
        if (handle.current) {
          const writable = await handle.current.createWritable();
          await writable.write(blob);
          await writable.close();
        } else {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = fileName;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
        }
        setSaves((count) => count + 1);
        setStatus({ kind: "saved", at: new Date(), bytes: blob.size });
      } catch (error) {
        setStatus({
          kind: "error",
          at: new Date(),
          message: error instanceof Error ? error.message : "Network error",
        });
      }
    }
    void fetchOnce();
    const timer = window.setInterval(() => void fetchOnce(), seconds * 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds, url, fileName]);

  async function start() {
    const picker = (window as unknown as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
    if (picker) {
      try {
        handle.current = await picker.call(window, {
          suggestedName: fileName,
          types: [{ description: "Live XML", accept: { "application/xml": [".xml"] } }],
        });
        setTarget(handle.current.name);
      } catch {
        return; // Cancelled the save dialog: don't start.
      }
    } else {
      handle.current = null;
      setTarget(null);
    }
    setSaves(0);
    setStatus({ kind: "idle" });
    setRunning(true);
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-mute">
          Download every (seconds)
          <input
            type="number"
            min={MIN_SECONDS}
            step={1}
            value={Number.isFinite(seconds) ? seconds : ""}
            disabled={running}
            onChange={(event) => setSeconds(event.target.valueAsNumber)}
            className="h-[30px] w-[110px] rounded-[3px] border border-line bg-panel px-2 text-[13px] text-ink tabular-nums disabled:opacity-60"
          />
        </label>
        <button
          type="button"
          onClick={() => void start()}
          disabled={running || !valid}
          className={cn(button, "bg-club text-white hover:bg-club/90")}
        >
          Start
        </button>
        <button
          type="button"
          onClick={() => setRunning(false)}
          disabled={!running}
          className={cn(button, "border border-line bg-panel text-ink hover:bg-subtle")}
        >
          Stop
        </button>
        <a
          href={`${url}?download=1`}
          className={cn(
            button,
            "ml-auto border border-line bg-panel px-3 text-ink hover:bg-subtle",
          )}
        >
          <Download aria-hidden="true" className="size-3.5" /> Download once
        </a>
      </div>
      {!valid && (
        <p className="text-xs text-loss">The interval must be at least {MIN_SECONDS} seconds.</p>
      )}

      <div className="relative h-1.5 overflow-hidden rounded-full bg-line2" aria-hidden="true">
        {running && <span className="live-sweep absolute inset-0" />}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" aria-live="polite">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="relative flex size-2">
            {running && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-club opacity-60 motion-reduce:hidden" />
            )}
            <span
              className={cn(
                "relative inline-flex size-2 rounded-full",
                running ? "bg-club" : "bg-faint",
              )}
            />
          </span>
          {running ? `Running · every ${seconds} s` : "Stopped"}
        </span>
        {running && (
          <span className="text-mute">
            {target ? `Overwriting ${target}` : "Saving a new download each time"}
          </span>
        )}
        {saves > 0 && <span className="text-mute">{saves} saved</span>}
        {status.kind === "saved" && (
          <span className="text-win">
            Last saved {time(status.at)} ({(status.bytes / 1024).toFixed(1)} KB)
          </span>
        )}
        {status.kind === "error" && (
          <span className="text-loss">
            {time(status.at)}: {status.message}
            {running ? "; trying again next interval" : ""}
          </span>
        )}
      </div>
      <p className="text-[11px] text-faint">
        Chrome and Edge ask once where to save and keep that one file up to date. Other browsers
        save a new download each time. Keep this tab open while it runs.
      </p>
    </div>
  );
}
