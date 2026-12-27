import { type MicroblogFeedItem, POSSE_PLATFORMS, type PossePlatform } from "../../domain/microblog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";

const COPY = {
  viewOnPrefix: {
    fr: "Voir ce post sur",
    en: "View this post on",
  },
  syncedToPrefix: {
    fr: "Partagé sur",
    en: "Syndicated to",
  },
} as const satisfies Record<string, LocalizedString>;

const PLATFORM_LABELS: Readonly<Record<PossePlatform, string>> = {
  bluesky: "Bluesky",
  discord: "Discord",
  telegram: "Telegram",
};

function renderPlatformBadge(args: {
  readonly platform: PossePlatform;
  readonly url: string | undefined;
  readonly viewPrefix: string;
  readonly syncedPrefix: string;
}) {
  const label = PLATFORM_LABELS[args.platform];
  if (args.url !== undefined && args.url.length > 0) {
    const aria = `${args.viewPrefix} ${label}`;
    return (
      <ActionTooltip key={args.platform} text={aria} placement="top">
        {(tooltipId) => (
          <a
            href={args.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hub-feed__syndLink"
            data-action="open"
            aria-label={aria}
            aria-describedby={tooltipId}
          >
            <BrandIcon brandKey={args.platform} decorative size="xs" />
            <Icon name="open_in_new" size="xs" />
          </a>
        )}
      </ActionTooltip>
    );
  }
  const syncedAria = `${args.syncedPrefix} ${label}`;
  return (
    <ActionTooltip key={args.platform} text={syncedAria} placement="top">
      {(tooltipId) => (
        <span role="img" className="hub-feed__syndBadge" aria-label={syncedAria} aria-describedby={tooltipId}>
          <BrandIcon brandKey={args.platform} useBrandColor decorative size="xs" />
        </span>
      )}
    </ActionTooltip>
  );
}

export function MicroblogSyndicationRow({
  syndication,
  locale,
}: {
  readonly syndication: MicroblogFeedItem["syndication"];
  readonly locale: Locale;
}) {
  if (syndication === undefined) return null;
  const viewPrefix = t(COPY.viewOnPrefix, locale);
  const syncedPrefix = t(COPY.syncedToPrefix, locale);

  return (
    <div className="hub-feed__syndication">
      {POSSE_PLATFORMS.map((platform) => {
        const info = syndication[platform];
        if (info === undefined) return null;
        return renderPlatformBadge({ platform, url: info.url, viewPrefix, syncedPrefix });
      })}
    </div>
  );
}
