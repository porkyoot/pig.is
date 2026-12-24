import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { RssFeedEntry, RssFeedSourceConfig } from "../../domain/rssParser";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3", flex: "1" });
const rowTopStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const summaryStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "tech_rss_feed.exe", en: "tech_rss_feed.exe" },
  subtitle: {
    fr: "Veille Science, Espace, IA & Domotique · Flux RSS/Atom agrégés",
    en: "Science, Space, AI & Smart Home Radar · Aggregated RSS/Atom Feeds",
  },
  allLabel: { fr: "Tous", en: "All" },
  filterAria: { fr: "Filtrer les flux RSS par source", en: "Filter RSS feed by source" },
  listAria: { fr: "Dernières publications RSS", en: "Latest RSS feed items" },
  empty: { fr: "Aucun article dans ce flux.", en: "No items in this feed." },
} as const satisfies Record<string, LocalizedString>;

function renderFeedItem(entry: RssFeedEntry) {
  return (
    <li key={entry.id} className="pig-tech-rssItem">
      <a href={entry.url} target="_blank" rel="noopener noreferrer" className="pig-tech-rssLink">
        {entry.imageUrl !== undefined && (
          <span className="pig-tech-rssThumbWrap">
            <img
              src={entry.imageUrl}
              alt={entry.title}
              className="pig-tech-rssThumb"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </span>
        )}
        <span className="pig-tech-rssBody">
          <span className={rowTopStyle}>
            <Badge
              label={entry.sourceName}
              tone={entry.tone}
              leading={<Icon name={entry.iconName} size="xs" filled />}
            />
            {entry.publishedAt.length > 0 && (
              <time dateTime={entry.publishedAt} className={typography({ role: "mono" })}>
                {entry.publishedAt}
              </time>
            )}
          </span>
          <strong className={typography({ role: "title" })}>{entry.title}</strong>
          {entry.summary.length > 0 && (
            <span className={`${typography({ role: "label" })} ${summaryStyle}`}>{entry.summary}</span>
          )}
        </span>
      </a>
    </li>
  );
}

function renderSourceChips(args: {
  readonly sources: readonly RssFeedSourceConfig[];
  readonly selectedSource: string;
  readonly locale: Locale;
  readonly onSelect: (id: string) => void;
}) {
  return (
    <section className="hub-profile__chipsRow" aria-label={t(COPY.filterAria, args.locale)}>
      <Chip
        label={t(COPY.allLabel, args.locale)}
        iconName="apps"
        tone="primary"
        selected={args.selectedSource === "all"}
        onClick={() => args.onSelect("all")}
      />
      {args.sources.map((src) => (
        <Chip
          key={src.id}
          label={src.name}
          iconName={src.iconName}
          tone={src.tone}
          selected={args.selectedSource === src.id}
          onClick={() => args.onSelect(src.id)}
        />
      ))}
    </section>
  );
}

export function TechRssFeedCard({
  sources,
  entries,
  initialLocale = "fr",
}: {
  readonly sources: readonly RssFeedSourceConfig[];
  readonly entries: readonly RssFeedEntry[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [selectedSource, setSelectedSource] = useState<string>("all");
  const visible =
    selectedSource === "all" ? entries : entries.filter((entry) => entry.sourceId === selectedSource);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="rss_feed"
      tone="primary"
    >
      <div className={stackStyle}>
        {renderSourceChips({ sources, selectedSource, locale, onSelect: setSelectedSource })}
        {visible.length === 0 ? (
          <p className={typography({ role: "body" })}>{t(COPY.empty, locale)}</p>
        ) : (
          <div className="pig-tech-rssStage">
            <ul className="pig-tech-rssList" aria-label={t(COPY.listAria, locale)}>
              {visible.map((entry) => renderFeedItem(entry))}
            </ul>
          </div>
        )}
      </div>
    </WindowCard>
  );
}
