import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import {
  BLUESKY_ACTOR,
  BLUESKY_PROFILE_URL,
  type BlueskyImage,
  type BlueskyPost,
  FALLBACK_BLUESKY_POSTS,
  formatRelativeTime,
} from "../../domain/blueskyFeed";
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
import { WindowCard } from "./WindowCard";

const WINDOW_TITLE: LocalizedString = {
  fr: "microblog.txt",
  en: "microblog.txt",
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

const IMAGE_FALLBACK_ALT: LocalizedString = {
  fr: "Photo publiée par Étoile sur Bluesky",
  en: "Photo posted by Étoile on Bluesky",
};

function renderPostImages(images: readonly BlueskyImage[] | undefined, locale: Locale) {
  if (images === undefined || images.length === 0) {
    return null;
  }
  const capped = images.slice(0, 4);
  const fallbackAlt = t(IMAGE_FALLBACK_ALT, locale);

  return (
    <span className="hub-feed__mediaGrid" data-count={String(capped.length)}>
      {capped.map((img) => (
        <span key={img.fullsize} className="hub-feed__mediaFrame">
          <img
            src={img.thumb}
            alt={img.alt.length > 0 ? img.alt : fallbackAlt}
            width={img.width ?? 640}
            height={img.height ?? 400}
            className="hub-feed__mediaImg"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </span>
      ))}
    </span>
  );
}

function renderPostCard(post: BlueskyPost, now: Date | null, locale: Locale) {
  const relativeDate = now !== null ? formatRelativeTime(post.createdAt, now, locale) : "";

  return (
    <li key={post.id}>
      <a href={post.url} target="_blank" rel="noopener noreferrer" className="hub-feed__link">
        <div className="hub-feed__meta">
          <span className="hub-feed__author">
            <BrandIcon brandKey="bluesky" useBrandColor decorative size="xs" />
            <span>{post.authorName}</span>
          </span>
          {relativeDate.length > 0 && <time dateTime={post.createdAt}>{relativeDate}</time>}
        </div>
        {post.text.length > 0 && <p className="hub-feed__text">{post.text}</p>}
        {renderPostImages(post.images, locale)}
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
  const openAria = t(OPEN_PROFILE_ARIA, locale);
  return (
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

    if (!areFallbackBlueskyPosts(initialPosts)) {
      writeCachedBlueskyPosts(initialPosts);
      return undefined;
    }

    const cached = readCachedBlueskyPosts();
    if (cached !== null) {
      setPosts(cached);
      return undefined;
    }

    const controller = new AbortController();
    void fetchBlueskyPosts(controller.signal).then((fresh) => {
      if (fresh !== null && fresh.length > 0) {
        setPosts(fresh);
        setNow(new Date());
      }
    });
    return () => controller.abort();
  }, [initialPosts]);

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
