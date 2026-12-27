import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import {
  BLUESKY_ACTOR,
  BLUESKY_PROFILE_URL,
  type BlueskyImage,
  type BlueskyPost,
  FALLBACK_BLUESKY_POSTS,
} from "../../domain/blueskyFeed";
import { type MicroblogFeedItem, toBlueskyFeedItem } from "../../domain/microblog";
import type { Locale } from "../../i18n/translator";
import {
  areFallbackBlueskyPosts,
  fetchBlueskyPosts,
  readCachedBlueskyPosts,
  writeCachedBlueskyPosts,
} from "../../runtime/blueskyClient";
import { $locale, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { MicroblogImageDialog } from "../molecules/MicroblogImageDialog";
import { MicroblogPostCard } from "../molecules/MicroblogPostCard";
import { WindowCard } from "./WindowCard";

const COPY = {
  windowTitle: { fr: "microblog.md", en: "microblog.md" },
  subtitle: { fr: "Notes POSSE & flux Bluesky", en: "POSSE notes & Bluesky feed" },
  rssAria: { fr: "Ouvrir le flux RSS du microblog (/rss.xml)", en: "Open microblog RSS feed (/rss.xml)" },
  openProfileAria: {
    fr: "Ouvrir le profil Bluesky de @porkyoot.bsky.social",
    en: "Open @porkyoot.bsky.social Bluesky profile",
  },
  listAria: {
    fr: "Derniers posts POSSE et Bluesky d'Étoile",
    en: "Étoile's latest POSSE and Bluesky posts",
  },
} as const satisfies Record<string, LocalizedString>;

function renderTrailingActions(locale: Locale) {
  const rssAria = t(COPY.rssAria, locale);
  const openAria = t(COPY.openProfileAria, locale);

  return (
    <div className="hub-feed__trailingRow">
      <ActionTooltip text={openAria} placement="bottom" align="end">
        {(tooltipId) => (
          <a
            href={BLUESKY_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hub-feed__profileLink"
            data-action="open"
            aria-label={openAria}
            aria-describedby={tooltipId}
          >
            <BrandIcon brandKey="bluesky" useBrandColor decorative size="xs" />
            <span>{`@${BLUESKY_ACTOR}`}</span>
            <Icon name="open_in_new" size="xs" />
          </a>
        )}
      </ActionTooltip>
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

function useMicroblogFeed(
  initialFeedItems: readonly MicroblogFeedItem[] | undefined,
  initialPosts: readonly BlueskyPost[],
) {
  const [hydrated, setHydrated] = useState(false);
  const [items, setItems] = useState<readonly MicroblogFeedItem[]>(() =>
    initialFeedItems !== undefined && initialFeedItems.length > 0
      ? initialFeedItems
      : initialPosts.map(toBlueskyFeedItem),
  );
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
    setNow(new Date());
    if (initialFeedItems !== undefined && initialFeedItems.length > 0) return undefined;
    if (!areFallbackBlueskyPosts(initialPosts)) {
      writeCachedBlueskyPosts(initialPosts);
      return undefined;
    }
    const cached = readCachedBlueskyPosts();
    if (cached !== null) {
      setItems(cached.map(toBlueskyFeedItem));
      return undefined;
    }
    const controller = new AbortController();
    void fetchBlueskyPosts(controller.signal).then((fresh) => {
      if (fresh !== null && fresh.length > 0) {
        setItems(fresh.map(toBlueskyFeedItem));
        setNow(new Date());
      }
    });
    return () => controller.abort();
  }, [initialFeedItems, initialPosts]);

  return { hydrated, items, now };
}

export function BlueskyMicroblogFeed({
  initialFeedItems,
  initialPosts = FALLBACK_BLUESKY_POSTS,
  initialLocale,
}: {
  readonly initialFeedItems?: readonly MicroblogFeedItem[];
  readonly initialPosts?: readonly BlueskyPost[];
  readonly initialLocale?: Locale;
}) {
  const storeLocale = useStore($locale);
  const { hydrated, items, now } = useMicroblogFeed(initialFeedItems, initialPosts);
  const [zoomedImage, setZoomedImage] = useState<BlueskyImage | null>(null);
  const locale: Locale = hydrated ? storeLocale : (initialLocale ?? storeLocale);

  return (
    <WindowCard
      title={t(COPY.windowTitle, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="forum"
      tone="tertiary"
      trailing={renderTrailingActions(locale)}
    >
      <ul className="hub-feed__list" aria-label={t(COPY.listAria, locale)}>
        {items.map((item) => (
          <MicroblogPostCard
            key={item.id}
            item={item}
            now={now}
            locale={locale}
            onZoomImage={setZoomedImage}
          />
        ))}
      </ul>
      <MicroblogImageDialog image={zoomedImage} locale={locale} onClose={() => setZoomedImage(null)} />
    </WindowCard>
  );
}
