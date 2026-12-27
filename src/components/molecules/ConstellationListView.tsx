import {
  type ConstellationEntry,
  groupConstellationByHub,
  resolveSatelliteAction,
} from "../../domain/constellationGraph";
import type { Locale } from "../../i18n/translator";
import { resolveBrandCssId } from "../../lib/brandIcons";
import { getHubMdiIcon } from "../../lib/hubMdiIcons";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import type { HubTone } from "../../tokens/constellationPalette";
import { Icon } from "../atoms/Icon";
import { SocialHaloButton, type SocialHaloGradient } from "../atoms/SocialHaloButton";

const HUB_GRADIENTS: Readonly<Record<HubTone, SocialHaloGradient>> = {
  streaming: "candy",
  perso: "aurora",
  gaming: "mint",
  creative: "sunset",
};

const TECH_BRIDGE_LABEL: LocalizedString = {
  fr: "Voir Tech & Labo (/tech/)",
  en: "Explore Tech & Lab (/tech/)",
};
const OPENING_PREFIX: LocalizedString = { fr: "Ouverture :", en: "Opening:" };

function renderSatelliteButton(args: {
  readonly entry: ConstellationEntry;
  readonly gradient: SocialHaloGradient;
  readonly locale: Locale;
  readonly onCopyText: (text: string, label: string) => void;
}) {
  const { entry, gradient, locale, onCopyText } = args;
  const label = t(entry.label, locale);
  const brandId = entry.brandKey !== undefined ? resolveBrandCssId(entry.brandKey) : undefined;
  const action = resolveSatelliteAction(entry);

  if (action.kind === "copy") {
    return (
      <SocialHaloButton
        key={entry.id}
        label={`${label} (${action.text})`}
        iconName="content_copy"
        gradient={gradient}
        {...(brandId !== undefined ? { brandId } : {})}
        onClick={() => onCopyText(action.text, label)}
      />
    );
  }

  return (
    <SocialHaloButton
      key={entry.id}
      label={label}
      iconName="open_in_new"
      gradient={gradient}
      {...(brandId !== undefined ? { brandId } : {})}
      {...(action.kind === "external" || action.kind === "internal" ? { href: action.url } : {})}
      {...(action.kind === "external"
        ? {
            onClick: () =>
              showSnackbar({
                text: `${t(OPENING_PREFIX, locale)} ${label}`,
                iconName: "open_in_new",
                tone: "info",
              }),
          }
        : {})}
    />
  );
}

export function ConstellationListView({
  entries,
  locale,
  onCopyText,
}: {
  readonly entries: readonly ConstellationEntry[];
  readonly locale: Locale;
  readonly onCopyText: (text: string, label: string) => void;
}) {
  const groups = groupConstellationByHub(entries);

  return (
    <div className="hub-constellation__listGroups">
      {groups.map(({ hub, satellites }) => {
        const tone = hub.hubTone ?? hub.group;
        const gradient = HUB_GRADIENTS[tone];
        const techBridge = satellites.find((sat) => sat.secondaryUrl !== undefined);

        return (
          <section key={hub.id} className="hub-constellation__group" aria-label={t(hub.label, locale)}>
            <h3 className="hub-constellation__groupTitle">
              <span className="hub-constellation__groupDot" data-tone={tone} aria-hidden="true" />
              <Icon name={getHubMdiIcon(tone).iconName} size="sm" filled />
              <span>{t(hub.label, locale)}</span>
            </h3>
            <div className="hub-constellation__haloGrid">
              {satellites.map((entry) => renderSatelliteButton({ entry, gradient, locale, onCopyText }))}
            </div>
            {techBridge?.secondaryUrl !== undefined && (
              <div className="hub-constellation__bridgeBar">
                <a href={techBridge.secondaryUrl} className="hub-feed__profileLink">
                  <Icon name="terminal" size="sm" filled />
                  <span>{t(TECH_BRIDGE_LABEL, locale)}</span>
                </a>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
