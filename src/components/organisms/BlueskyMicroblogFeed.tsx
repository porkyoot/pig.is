import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import type { BlueskyImage } from "../../domain/blueskyFeed";
import type { MicroblogFeedItem } from "../../domain/microblog";
import type { Locale } from "../../i18n/translator";
import { $locale, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { IconButton } from "../atoms/IconButton";
import { MicroblogImageDialog } from "../molecules/MicroblogImageDialog";
import { MicroblogPostCard } from "../molecules/MicroblogPostCard";
import { WindowCard } from "./WindowCard";

const COPY = {
  windowTitle: { fr: "microblog.md", en: "microblog.md" },
  subtitle: { fr: "Notes POSSE · pig.is", en: "POSSE notes · pig.is" },
  rssAria: { fr: "Ouvrir le flux RSS du microblog (/rss.xml)", en: "Open microblog RSS feed (/rss.xml)" },
  listAria: {
    fr: "Dernières notes POSSE d'Étoile",
    en: "Étoile's latest POSSE notes",
  },
  emptyState: {
    fr: "Aucune note publiée pour le moment.",
    en: "No notes published yet.",
  },
} as const satisfies Record<string, LocalizedString>;

function renderRssAction(locale: Locale) {
  const rssAria = t(COPY.rssAria, locale);
  return (
    <div className="hub-feed__trailingRow">
      <IconButton
        actionKind="open"
        iconName="rss_feed"
        ariaLabel={rssAria}
        tooltip={rssAria}
        tooltipPlacement="bottom"
        tooltipAlign="end"
        href="/rss.xml"
      />
    </div>
  );
}

export function BlueskyMicroblogFeed({
  initialFeedItems = [],
  initialLocale,
}: {
  readonly initialFeedItems?: readonly MicroblogFeedItem[];
  readonly initialLocale?: Locale;
}) {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [zoomedImage, setZoomedImage] = useState<BlueskyImage | null>(null);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
    setNow(new Date());
  }, []);

  const locale: Locale = hydrated ? storeLocale : (initialLocale ?? storeLocale);

  return (
    <WindowCard
      title={t(COPY.windowTitle, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="forum"
      tone="tertiary"
      trailing={renderRssAction(locale)}
    >
      {initialFeedItems.length === 0 ? (
        <p className="hub-feed__text">{t(COPY.emptyState, locale)}</p>
      ) : (
        <ul className="hub-feed__list" aria-label={t(COPY.listAria, locale)}>
          {initialFeedItems.map((item) => (
            <MicroblogPostCard
              key={item.id}
              item={item}
              now={now}
              locale={locale}
              onZoomImage={setZoomedImage}
            />
          ))}
        </ul>
      )}
      <MicroblogImageDialog image={zoomedImage} locale={locale} onClose={() => setZoomedImage(null)} />
    </WindowCard>
  );
}
