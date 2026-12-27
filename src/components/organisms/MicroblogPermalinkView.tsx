import { useState } from "react";
import type { BlueskyImage } from "../../domain/blueskyFeed";
import type { MicroblogFeedItem } from "../../domain/microblog";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { IconButton } from "../atoms/IconButton";
import { MicroblogImageDialog } from "../molecules/MicroblogImageDialog";
import { MicroblogPostCard } from "../molecules/MicroblogPostCard";
import { WindowCard } from "./WindowCard";

const COPY = {
  subtitle: {
    fr: "Note POSSE publiée sur pig.is",
    en: "POSSE note published on pig.is",
  },
  backAria: {
    fr: "Retour au hub pig.is",
    en: "Back to pig.is hub",
  },
  rssAria: {
    fr: "Ouvrir le flux RSS (/rss.xml)",
    en: "Open RSS feed (/rss.xml)",
  },
  listAria: {
    fr: "Publication POSSE",
    en: "POSSE post",
  },
} as const satisfies Record<string, LocalizedString>;

export function MicroblogPermalinkView({
  item,
  initialLocale = "fr",
}: {
  readonly item: MicroblogFeedItem;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [zoomedImage, setZoomedImage] = useState<BlueskyImage | null>(null);
  const fileName = item.slug !== undefined ? `${item.slug}.md` : "post.md";
  const backAria = t(COPY.backAria, locale);
  const rssAria = t(COPY.rssAria, locale);

  return (
    <div className="pig-post-permalink">
      <WindowCard
        title={fileName}
        subtitle={item.title ?? t(COPY.subtitle, locale)}
        iconName="article"
        tone="tertiary"
        trailing={
          <div className="hub-feed__trailingRow">
            <IconButton
              actionKind="open"
              iconName="home"
              ariaLabel={backAria}
              tooltip={backAria}
              tooltipPlacement="bottom"
              href="/"
            />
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
        }
      >
        <ul className="hub-feed__list" aria-label={t(COPY.listAria, locale)}>
          <MicroblogPostCard item={item} now={null} locale={locale} onZoomImage={setZoomedImage} />
        </ul>
        <MicroblogImageDialog image={zoomedImage} locale={locale} onClose={() => setZoomedImage(null)} />
      </WindowCard>
    </div>
  );
}
