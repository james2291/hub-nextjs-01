// Match → Feeds (analyst): this fixture's files, grouped by type. Live XML has its own downloader
// (live-xml-downloader.tsx); then event and team XML, CSV reports and video angles. Files come from
// the Hub's v2 upstream routes (/api/v1/matches/{id}/live-xml and /download/{kind}); without
// OVAL_API_GATEWAY_URL they answer 503. Rows marked Coming soon have no feed yet. Server component.
import { Download, Play } from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";

import { PageBody } from "@/components/oval/app-shell";
import { ComingSoonButton } from "@/components/oval/coming-soon";
import { LiveXmlDownloader } from "@/components/oval/match/live-xml-downloader";
import { Section } from "@/components/oval/primitives";
import { ukTime, type Fixture } from "@/lib/rugby";

const button =
  "inline-flex h-[30px] w-fit items-center gap-1.5 rounded-[3px] border border-line bg-panel px-3 text-[13px] font-medium text-ink hover:bg-subtle";

type Row = {
  label: string;
  detail: string;
  format: string;
  /** A download URL, a page link, or what the row is waiting for. */
  action:
    | { kind: "download"; href: string; ready: boolean }
    | { kind: "link"; href: string; text: string }
    | { kind: "soon"; needs: string };
};

function FileRow({ row }: { row: Row }) {
  const { action } = row;
  let control: ReactNode;
  if (action.kind === "download") {
    control = action.ready ? (
      <a href={action.href} className={button}>
        <Download aria-hidden="true" className="size-3.5" /> Download
        <span className="sr-only"> {row.label}</span>
      </a>
    ) : (
      <span className="text-xs text-mute">After full time</span>
    );
  } else if (action.kind === "link") {
    control = (
      <NextLink href={action.href} className={button}>
        <Play aria-hidden="true" className="size-3.5" /> {action.text}
        <span className="sr-only"> {row.label}</span>
      </NextLink>
    );
  } else {
    control = (
      <ComingSoonButton needs={action.needs} size="sm">
        Coming soon<span className="sr-only">: {row.label}</span>
      </ComingSoonButton>
    );
  }
  return (
    <div className="grid min-h-[52px] grid-cols-[minmax(0,1fr)_48px_auto] items-center gap-3 border-b border-line2 px-4 py-2 last:border-b-0">
      <span className="min-w-0">
        <span className="block font-medium">{row.label}</span>
        <span className="block text-xs text-mute">{row.detail}</span>
      </span>
      <span className="font-mono text-[11px] text-mute">{row.format}</span>
      {control}
    </div>
  );
}

export function MatchFeeds({ fixture, played }: { fixture: Fixture; played: boolean }) {
  const base = `/api/v1/matches/${fixture.id}`;
  const download = (kind: string) => ({
    kind: "download" as const,
    href: `${base}/download/${kind}?download=1`,
    ready: played,
  });
  const video = `/matches/${fixture.id}/video`;

  const groups: Array<{ title: string; meta: string; rows: Row[] }> = [
    {
      title: "Event and team XML",
      meta: "Coded events",
      rows: [
        {
          label: "Event XML",
          detail: "Every coded event with times and coordinates.",
          format: "XML",
          action: download("xml"),
        },
        {
          label: "Team XML (SuperScout)",
          detail: "Both teams' events in the SuperScout format.",
          format: "XML",
          action: download("superscout"),
        },
        {
          label: "Event data",
          detail: "Events with players and outcomes, for scripts and tools.",
          format: "JSON",
          action: download("events"),
        },
      ],
    },
    {
      title: "CSV reports",
      meta: "Spreadsheets",
      rows: [
        {
          label: "Event CSV",
          detail: "Every coded event, one row each.",
          format: "CSV",
          action: download("csv"),
        },
        {
          label: "Team match report",
          detail: "Both teams' match stats side by side.",
          format: "CSV",
          action: { kind: "soon", needs: "the match stats feed" },
        },
        {
          label: "Player match report",
          detail: "Every player's stats and minutes for this match.",
          format: "CSV",
          action: { kind: "soon", needs: "the player stats feed" },
        },
      ],
    },
    {
      title: "Video angles",
      meta: "Full match",
      rows: [
        {
          label: "Broadcast",
          detail: "The TV feed. Watch or clip in the Video tab.",
          format: "MP4",
          action: { kind: "link", href: video, text: "Video" },
        },
        {
          label: "Wide",
          detail: "High tactical angle showing the whole width of the pitch.",
          format: "MP4",
          action: { kind: "soon", needs: "video angles from the video service" },
        },
        {
          label: "Tight",
          detail: "Close camera following the ball.",
          format: "MP4",
          action: { kind: "soon", needs: "video angles from the video service" },
        },
        {
          label: "End on",
          detail: "From behind the posts, for lineouts, scrums and defensive lines.",
          format: "MP4",
          action: { kind: "soon", needs: "video angles from the video service" },
        },
      ],
    },
  ];

  return (
    <PageBody>
      <div className="rounded bg-subtle px-4 py-3 text-[13px] text-ink2">
        Feeds is for analysts: this match&apos;s Live XML, event and team XML, CSV reports and video
        angles. Files come from the data service; if it isn&apos;t connected the download says so.
      </div>
      <Section
        title={
          <span className="flex items-center gap-2">
            Live XML <span className="font-mono text-[11px] font-normal text-mute">XML</span>
          </span>
        }
        meta={
          played
            ? "Final state of the live feed"
            : `Live from kick-off, ${ukTime(fixture.dateTime)} UK`
        }
      >
        <LiveXmlDownloader
          matchId={fixture.id}
          fileName={`${fixture.home.club.shortName}_v_${fixture.away.club.shortName}_${fixture.id}_live.xml`.replace(
            /\s+/g,
            "-",
          )}
        />
      </Section>
      {groups.map((group) => (
        <Section key={group.title} title={group.title} meta={group.meta}>
          {group.rows.map((row) => (
            <FileRow key={row.label} row={row} />
          ))}
        </Section>
      ))}
    </PageBody>
  );
}
