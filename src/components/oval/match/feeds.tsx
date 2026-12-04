// Match → Feeds (analyst): this fixture's raw files, Live XML, event XML/CSV and video, plus its
// exports. Files download from the Hub's v2 upstream routes (/api/v1/matches/{id}/live-xml and
// /download/{kind}); without OVAL_API_GATEWAY_URL they answer 503. The exports list is demo data
// until the exports API exists. Moved here from Competition → Feeds on 4 Dec 2026. Server component.
import { Download, Play } from "lucide-react";
import NextLink from "next/link";

import { PageBody } from "@/components/oval/app-shell";
import { DataNote, Section } from "@/components/oval/primitives";
import { ukDayMonth, ukTime, type Fixture } from "@/lib/rugby";
import { cn } from "@/lib/utils";

const button =
  "inline-flex h-[30px] w-fit items-center gap-1.5 rounded-[3px] border border-line bg-panel px-3 text-[13px] font-medium text-ink hover:bg-subtle";

/** TEMPORARY HOLD: example exports for this match until the exports API exists. */
function demoExports(fixture: Fixture) {
  const name = `${fixture.home.club.shortName} v ${fixture.away.club.shortName}`;
  const day = ukDayMonth(fixture.dateTime);
  return [
    {
      file: `${name} · Analysis pack`,
      type: "ZIP",
      size: "428 MB",
      status: "Ready",
      started: `${day} · 21:08`,
    },
    {
      file: `${name} · All carries`,
      type: "MP4",
      size: "1.2 GB",
      status: "Ready",
      started: `${day} · 20:42`,
    },
    {
      file: `${name} · Player event data`,
      type: "CSV",
      size: "2 MB",
      status: "Processing",
      started: `${day} · 20:39`,
    },
    {
      file: `${name} · Lineouts`,
      type: "MP4",
      size: "642 MB",
      status: "Failed",
      started: `${day} · 20:31`,
    },
  ] as const;
}

export function MatchFeeds({ fixture, played }: { fixture: Fixture; played: boolean }) {
  const base = `/api/v1/matches/${fixture.id}`;
  const files = [
    {
      label: "Live XML",
      detail: played
        ? "The live event feed as it stood at full time."
        : `Available from kick-off (${ukTime(fixture.dateTime)} UK); refresh at most every 5 seconds.`,
      format: "XML",
      href: `${base}/live-xml?download=1`,
      ready: true,
    },
    {
      label: "Event XML",
      detail: "Every coded event with times and coordinates.",
      format: "XML",
      href: `${base}/download/xml?download=1`,
      ready: played,
    },
    {
      label: "Event CSV",
      detail: "The same events as a spreadsheet.",
      format: "CSV",
      href: `${base}/download/csv?download=1`,
      ready: played,
    },
  ];

  return (
    <PageBody>
      <div className="rounded bg-subtle px-4 py-3 text-[13px] text-ink2">
        Feeds is for analysts: this match&apos;s Live XML and raw event files, the video, and its
        exports. Files come from the data service; if it isn&apos;t connected the download says so.
      </div>
      <Section
        minWidth={560}
        title="Match files"
        meta={`${fixture.round} · ${ukDayMonth(fixture.dateTime)}`}
      >
        {files.map((file) => (
          <div
            key={file.label}
            className="grid min-h-[52px] grid-cols-[minmax(0,1fr)_56px_auto] items-center gap-3 border-b border-line2 px-4 py-2 last:border-b-0"
          >
            <span className="min-w-0">
              <span className="block font-medium">{file.label}</span>
              <span className="block text-xs text-mute">{file.detail}</span>
            </span>
            <span className="font-mono text-[11px] text-mute">{file.format}</span>
            {file.ready ? (
              <a href={file.href} className={button}>
                <Download aria-hidden="true" className="size-3.5" /> Download
                <span className="sr-only"> {file.label}</span>
              </a>
            ) : (
              <span className="text-xs text-mute">After full time</span>
            )}
          </div>
        ))}
        <div className="grid min-h-[52px] grid-cols-[minmax(0,1fr)_56px_auto] items-center gap-3 px-4 py-2">
          <span className="min-w-0">
            <span className="block font-medium">Full match video</span>
            <span className="block text-xs text-mute">Watch or clip in the Video tab.</span>
          </span>
          <span className="font-mono text-[11px] text-mute">MP4</span>
          <NextLink href={`/matches/${fixture.id}/video`} className={button}>
            <Play aria-hidden="true" className="size-3.5" /> Video
          </NextLink>
        </div>
      </Section>

      <DataNote label="DEMO DATA">
        The exports list is example data until the exports API is built.
      </DataNote>
      <Section minWidth={560} title="Exports" meta="This match">
        <div className="px-4 pb-3">
          <div className="grid h-[30px] grid-cols-[minmax(0,2fr)_minmax(0,0.6fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.9fr)] items-center gap-2.5 border-b border-line2 text-[11px] font-medium text-mute">
            <span>File</span>
            <span>Type</span>
            <span>Size</span>
            <span>Status</span>
            <span>Started</span>
          </div>
          {played ? (
            demoExports(fixture).map((item) => (
              <div
                key={item.file}
                className="grid h-[33px] grid-cols-[minmax(0,2fr)_minmax(0,0.6fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.9fr)] items-center gap-2.5 border-b border-line2 last:border-b-0"
              >
                <span className="truncate">{item.file}</span>
                <span className="font-mono text-[11px] text-mute">{item.type}</span>
                <span className="text-ink2">{item.size}</span>
                <span
                  className={cn(
                    "text-[11px]",
                    item.status === "Ready"
                      ? "text-win"
                      : item.status === "Failed"
                        ? "text-loss"
                        : "text-amber",
                  )}
                >
                  {item.status}
                </span>
                <span className="text-ink2">{item.started}</span>
              </div>
            ))
          ) : (
            <p className="py-4 text-mute">No exports yet: the match hasn&apos;t been played.</p>
          )}
        </div>
      </Section>
    </PageBody>
  );
}
