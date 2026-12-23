import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import {
  BLUESKY_ACTOR,
  BLUESKY_PROFILE_URL,
  type BlueskyPost,
  FALLBACK_BLUESKY_POSTS,
  formatRelativeTime,
} from "../../domain/blueskyFeed";
import type { Locale } from "../../i18n/translator";
import { fetchBlueskyPosts } from "../../runtime/blueskyClient";
import { $locale, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const WINDOW_TITLE: LocalizedString = {
  fr: "microblog.exe",
  en: "microblog.exe",
};

const SUBTITLE_COPY: LocalizedString = {
  fr: "Flux Bluesky en direct",
  en: "Live Bluesky feed",
};

const OPEN_PROFILE_ARIA: LocalizedString = {
  fr: "Ouvrir le profil Bluesky de @porkyoot.bsky.social",
  en: "Open @porkyoot.bsky.social Bluesky profile",
};

const LIST_ARIA: LocalizedString = {
  fr: "Derniers messages Bluesky d'Étoile",
  en: "Étoile's latest Bluesky posts",
};

function renderPostCard(post: BlueskyPost, now: Date | null, locale: Locale) {
  const relativeDate = now !== null ? formatRelativeTime(post.createdAt, now, locale) : "";

  return (
    <li key={post.id}>
      <a href={post.url} target="_blank" rel="noopener noreferrer" className="hub-feed__link">
        <div className="hub-feed__meta">
          <span className="hub-feed__author">
            <BrandIcon brandKey="bluesky" useBrandColor size="xs" />
            <span>{post.authorName}</span>
          </span>
          {relativeDate.length > 0 && <time dateTime={post.createdAt}>{relativeDate}</time>}
        </div>
        <p className="hub-feed__text">{post.text}</p>
        <div className="hub-feed__stats" aria-hidden="true">
          <span className="hub-feed__stat">
            <Icon name="favorite" size="xs" />
            <span>{post.likeCount}</span>
          </span>
          <span className="hub-feed__stat">
            <Icon name="repeat" size="xs" />
            <span>{post.repostCount}</span>
          </span>
          <span className="hub-feed__stat">
            <Icon name="chat_bubble" size="xs" />
            <span>{post.replyCount}</span>
          </span>
        </div>
      </a>
    </li>
  );
}

function renderProfileBadge(locale: Locale) {
  return (
    <a
      href={BLUESKY_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="hub-feed__profileLink"
      aria-label={t(OPEN_PROFILE_ARIA, locale)}
    >
      <BrandIcon brandKey="bluesky" useBrandColor size="xs" />
      <span>{`@${BLUESKY_ACTOR}`}</span>
    </a>
  );
}

export function BlueskyMicroblogFeed({
  initialPosts = FALLBACK_BLUESKY_POSTS,
  initialLocale,
}: {
  readonly initialPosts?: readonly BlueskyPost[];
  readonly initialLocale?: Locale;
}) {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);
  const [posts, setPosts] = useState<readonly BlueskyPost[]>(initialPosts);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
    setNow(new Date());

    const controller = new AbortController();
    void fetchBlueskyPosts(controller.signal).then((fresh) => {
      if (fresh !== null && fresh.length > 0) {
        setPosts(fresh);
        setNow(new Date());
      }
    });
    return () => controller.abort();
  }, []);

  const locale: Locale = hydrated ? storeLocale : (initialLocale ?? storeLocale);

  return (
    <WindowCard
      title={t(WINDOW_TITLE, locale)}
      subtitle={t(SUBTITLE_COPY, locale)}
      iconName="forum"
      tone="tertiary"
      trailing={renderProfileBadge(locale)}
    >
      <ul className="hub-feed__list" aria-label={t(LIST_ARIA, locale)}>
        {posts.map((post) => renderPostCard(post, now, locale))}
      </ul>
    </WindowCard>
  );
}
