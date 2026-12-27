import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { buildYoutubeNoCookieEmbedUrl, type TechEnrichedYoutube } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const metaRowStyle = css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2" });
const channelStyle = css({ display: "inline-flex", alignItems: "center", gap: "1" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "youtube_radar.txt", en: "youtube_radar.txt" },
  subtitle: { fr: "Chaînes Science & IA favorites", en: "Favorite Science & AI Channels" },
  playLabel: { fr: "Lire (sans cookies)", en: "Play (no-cookie)" },
  playAriaPrefix: {
    fr: "Charger le lecteur YouTube sans cookies pour",
    en: "Load no-cookie YouTube player for",
  },
  watchExternal: { fr: "Ouvrir sur YouTube", en: "Watch on YouTube" },
} as const satisfies Record<string, LocalizedString>;

function renderVideoSurface(args: {
  readonly video: TechEnrichedYoutube;
  readonly active: boolean;
  readonly locale: Locale;
  readonly onActivate: () => void;
}) {
  const { video, active, locale, onActivate } = args;
  if (active) {
    return (
      <div className="pig-tech-thumbWrap">
        <iframe
          className="pig-tech-ytFrame"
          src={buildYoutubeNoCookieEmbedUrl(video.videoId)}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }
  return (
    <div className="pig-tech-thumbWrap">
      <img
        src={video.thumbnailUrl}
        alt={video.title}
        className="pig-tech-thumbImg"
        loading="lazy"
        decoding="async"
      />
      <button
        type="button"
        className="pig-tech-ytPlayBtn"
        aria-label={`${t(COPY.playAriaPrefix, locale)} ${video.title}`}
        onClick={onActivate}
      >
        <span className="pig-tech-ytPlayPill">
          <BrandIcon brandKey="youtube" useBrandColor decorative size="sm" />
          <Icon name="play_arrow" size="sm" filled />
          <span>{t(COPY.playLabel, locale)}</span>
        </span>
      </button>
    </div>
  );
}

function renderYoutubeCard(args: {
  readonly video: TechEnrichedYoutube;
  readonly active: boolean;
  readonly locale: Locale;
  readonly onActivate: () => void;
}) {
  const { video, active, locale, onActivate } = args;
  return (
    <article key={video.id} className="pig-tech-ytCard">
      {renderVideoSurface({ video, active, locale, onActivate })}
      <div className={metaRowStyle}>
        <span className={channelStyle}>
          <BrandIcon brandKey="youtube" useBrandColor decorative size="xs" />
          <strong className={typography({ role: "label" })}>{video.channel}</strong>
        </span>
        <Chip label={video.tag} iconName="science" tone="accent" />
      </div>
      <h3 className={typography({ role: "title" })}>{video.title}</h3>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(video.note, locale)}</p>
      <div className="pig-card-footer-actions">
        <IconButton
          actionKind="open"
          ariaLabel={`${t(COPY.watchExternal, locale)} — ${video.title}`}
          tooltip={t(COPY.watchExternal, locale)}
          tooltipAlign="end"
          href={video.url}
          target="_blank"
        />
      </div>
    </article>
  );
}

export function YoutubeRadarCard({
  videos,
  initialLocale = "fr",
}: {
  readonly videos: readonly TechEnrichedYoutube[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [playingIds, setPlayingIds] = useState<readonly string[]>([]);

  const activateVideo = (id: string) => {
    setPlayingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="radar"
      tone="accent"
    >
      <div className="pig-tech-mediaGrid">
        {videos.map((video) =>
          renderYoutubeCard({
            video,
            active: playingIds.includes(video.id),
            locale,
            onActivate: () => activateVideo(video.id),
          }),
        )}
      </div>
    </WindowCard>
  );
}
