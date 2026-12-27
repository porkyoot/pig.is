import { type BlueskyImage, formatRelativeTime } from "../../domain/blueskyFeed";
import {
  buildHashtagUrl,
  type MicroblogFeedItem,
  normalizeTag,
  resolvePostBody,
} from "../../domain/microblog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { MicroblogSyndicationRow } from "./MicroblogSyndicationRow";

const COPY = {
  fallbackAlt: { fr: "Photo publiée par Étoile", en: "Photo posted by Étoile" },
  zoomPhotoPrefix: { fr: "Agrandir la photo :", en: "Zoom photo:" },
  copyLinkAria: { fr: "Copier le permalien de ce post", en: "Copy permalink for this post" },
  copiedToast: { fr: "Permalien copié !", en: "Permalink copied!" },
  openPostAria: { fr: "Ouvrir la page du post", en: "Open post page" },
  hashtagPrefix: { fr: "Voir le hashtag", en: "View hashtag" },
} as const satisfies Record<string, LocalizedString>;

function renderImageGrid(args: {
  readonly images: readonly BlueskyImage[];
  readonly locale: Locale;
  readonly onZoom: (image: BlueskyImage) => void;
}) {
  if (args.images.length === 0) return null;
  const capped = args.images.slice(0, 4);
  const fallbackAlt = t(COPY.fallbackAlt, args.locale);
  const zoomPrefix = t(COPY.zoomPhotoPrefix, args.locale);

  return (
    <div className="hub-feed__mediaGrid" data-count={String(capped.length)}>
      {capped.map((img) => {
        const alt = img.alt.length > 0 ? img.alt : fallbackAlt;
        return (
          <button
            key={img.fullsize}
            type="button"
            className="hub-feed__mediaFrame hub-feed__mediaBtn"
            aria-label={`${zoomPrefix} ${alt}`}
            onClick={() => args.onZoom(img)}
          >
            <img
              src={img.thumb}
              alt={alt}
              width={img.width ?? 640}
              height={img.height ?? 400}
              className="hub-feed__mediaImg"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </button>
        );
      })}
    </div>
  );
}

function renderTagsRow(tags: readonly string[], locale: Locale) {
  if (tags.length === 0) return null;
  const prefix = t(COPY.hashtagPrefix, locale);
  return (
    <div className="hub-feed__tags">
      {tags.map((rawTag) => {
        const clean = normalizeTag(rawTag);
        const label = `#${clean}`;
        return (
          <a
            key={clean}
            href={buildHashtagUrl(clean)}
            target="_blank"
            rel="noopener noreferrer"
            className="hub-feed__tagLink"
            aria-label={`${prefix} ${label}`}
          >
            {label}
          </a>
        );
      })}
    </div>
  );
}

function renderCardFooter(item: MicroblogFeedItem, locale: Locale) {
  const copyAria = t(COPY.copyLinkAria, locale);
  const openAria = t(COPY.openPostAria, locale);
  const handleCopy = () => {
    void copyTextToClipboard(item.canonicalUrl).then((ok) => {
      if (ok) {
        showSnackbar({ text: t(COPY.copiedToast, locale), iconName: "content_copy", tone: "success" });
      }
    });
  };

  return (
    <div className="hub-feed__footer">
      <MicroblogSyndicationRow syndication={item.syndication} locale={locale} />
      <div className="hub-feed__actions">
        <IconButton
          actionKind="copy"
          ariaLabel={copyAria}
          tooltip={copyAria}
          tooltipAlign="end"
          onClick={handleCopy}
        />
        {item.source === "posse" && (
          <IconButton
            actionKind="open"
            ariaLabel={openAria}
            tooltip={openAria}
            tooltipAlign="end"
            href={item.permalink}
          />
        )}
      </div>
    </div>
  );
}

export function MicroblogPostCard({
  item,
  now,
  locale,
  onZoomImage,
}: {
  readonly item: MicroblogFeedItem;
  readonly now: Date | null;
  readonly locale: Locale;
  readonly onZoomImage: (image: BlueskyImage) => void;
}) {
  const relativeDate = now !== null ? formatRelativeTime(item.createdAt, now, locale) : "";
  const body = resolvePostBody(item, locale);
  const anchorId = item.slug !== undefined ? `post-${item.slug}` : undefined;

  return (
    <li id={anchorId} className="hub-feed__card">
      <div className="hub-feed__meta">
        <span className="hub-feed__author">
          {item.source === "posse" ? (
            <Icon name="rss_feed" size="xs" />
          ) : (
            <BrandIcon brandKey="bluesky" useBrandColor decorative size="xs" />
          )}
          <span>{item.authorName}</span>
        </span>
        {relativeDate.length > 0 && <time dateTime={item.createdAt}>{relativeDate}</time>}
      </div>
      {body.length > 0 && <p className="hub-feed__text">{body}</p>}
      {renderTagsRow(item.tags, locale)}
      {renderImageGrid({ images: item.images, locale, onZoom: onZoomImage })}
      {item.stats !== undefined && (
        <div className="hub-feed__stats" aria-hidden="true">
          <span className="hub-feed__stat">
            <Icon name="favorite" size="xs" />
            <span>{item.stats.likes}</span>
          </span>
          <span className="hub-feed__stat">
            <Icon name="repeat" size="xs" />
            <span>{item.stats.reposts}</span>
          </span>
          <span className="hub-feed__stat">
            <Icon name="chat_bubble" size="xs" />
            <span>{item.stats.replies}</span>
          </span>
        </div>
      )}
      {renderCardFooter(item, locale)}
    </li>
  );
}
