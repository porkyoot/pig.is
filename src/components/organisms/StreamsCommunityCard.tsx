import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { type PlatformLink, pickLocalized } from "../../domain/siteContent";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { usePreferences } from "../../runtime/browserShell";
import { Badge } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { BrandIcon } from "../atoms/BrandIcon";
import { Button } from "../atoms/Button";
import { SocialHaloButton, type SocialHaloGradient } from "../atoms/SocialHaloButton";
import { WindowCard } from "./WindowCard";

const stackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
});

const sectionHeadingStyle = css({
  margin: "0",
  textStyle: "labelEmphasized",
  color: "onSurfaceVariant",
});

const haloRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "3",
});

const ON_AIR_GRADIENTS: readonly SocialHaloGradient[] = ["candy", "sunset", "aurora"];

function renderCommunitySection(
  title: string,
  links: readonly PlatformLink[],
  secondary: PlatformLink,
  args: { readonly locale: Locale; readonly stickersCompact: string },
) {
  const secName = pickLocalized(secondary.name, args.locale);
  return (
    <div>
      <h3 className={sectionHeadingStyle}>{title}</h3>
      <div className={haloRowStyle}>
        {links.map((link) => (
          <SocialHaloButton
            key={link.id}
            label={pickLocalized(link.name, args.locale)}
            brandId={link.iconId}
            iconName="forum"
            gradient="mint"
            href={link.targetUrl}
          />
        ))}
        <Button
          label={args.stickersCompact}
          ariaLabel={secName}
          variant="candy"
          href={secondary.targetUrl}
          target="_blank"
        >
          <BrandIcon brandId={secondary.iconId} brand={secName} fallbackIcon="celebration" />
        </Button>
      </div>
    </div>
  );
}

function renderSocialsSection(title: string, links: readonly PlatformLink[], locale: Locale) {
  return (
    <div>
      <h3 className={sectionHeadingStyle}>{title}</h3>
      <BentoDecorator flow="chips" gap="sm" ariaLabel={title}>
        {links.map((link) => {
          const label = pickLocalized(link.name, locale);
          return (
            <Button
              key={link.id}
              label={label}
              ariaLabel={label}
              variant="tonal"
              href={link.targetUrl}
              target="_blank"
            >
              <BrandIcon brandId={link.iconId} brand={label} fallbackIcon="public" />
            </Button>
          );
        })}
      </BentoDecorator>
    </div>
  );
}

export function StreamsCommunityCard({ locale = "en" }: { readonly locale?: Locale }) {
  const prefs = usePreferences(locale);
  const activeLocale = prefs.locale;
  const copy = getHubCopy(activeLocale);
  const { onAir, community, socials } = SITE_CONTENT.links;
  const onAirTitle = pickLocalized(onAir.title, activeLocale);

  return (
    <WindowCard
      title={onAirTitle}
      subtitle={copy.onAirSubtitle}
      iconName="podcasts"
      tone="primary"
      trailing={<Badge label={copy.vibeCozy} tone="tertiary" variant="glass" />}
    >
      <div className={stackStyle}>
        <BentoDecorator flow="chips" gap="sm" ariaLabel={onAirTitle}>
          {onAir.formatTags.map((tag) => (
            <Badge key={tag} label={tag} tone="secondary" variant="glass" />
          ))}
        </BentoDecorator>

        <div className={haloRowStyle}>
          {onAir.links.map((link, idx) => (
            <SocialHaloButton
              key={link.id}
              label={pickLocalized(link.name, activeLocale)}
              brandId={link.iconId}
              iconName="live_tv"
              gradient={ON_AIR_GRADIENTS[idx] ?? "candy"}
              href={link.targetUrl}
            />
          ))}
        </div>

        {renderCommunitySection(
          pickLocalized(community.title, activeLocale),
          community.links,
          community.secondaryAction,
          { locale: activeLocale, stickersCompact: copy.stickersCompact },
        )}
        {renderSocialsSection(pickLocalized(socials.title, activeLocale), socials.links, activeLocale)}
      </div>
    </WindowCard>
  );
}
