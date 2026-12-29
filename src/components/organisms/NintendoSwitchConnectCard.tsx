import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingNintendoData, GamingVillagerItem } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const headerRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const handleRowStyle = css({ display: "inline-flex", alignItems: "center", gap: "2" });
const acnhBoxStyle = css({ display: "flex", flexDirection: "column", gap: "2" });

const COPY = {
  title: { fr: "switch_connect.dat", en: "switch_connect.dat" },
  subtitle: {
    fr: "Nintendo Switch · Code Ami & Île ACNH",
    en: "Nintendo Switch · Friend Code & ACNH Island",
  },
  friendCodeLabel: { fr: "Code Ami Switch", en: "Switch Friend Code" },
  copyFriendAria: { fr: "Copier le Code Ami Nintendo Switch", en: "Copy Nintendo Switch Friend Code" },
  copyDreamAria: { fr: "Copier le Code Onirique ACNH", en: "Copy ACNH Dream Address" },
  copyCreatorAria: { fr: "Copier le Code Créateur ACNH", en: "Copy ACNH Creator ID" },
  dreamLabel: { fr: "Code Onirique", en: "Dream Address" },
  creatorLabel: { fr: "Code Créateur", en: "Creator ID" },
  islandPrefix: { fr: "Île ACNH :", en: "ACNH Island:" },
  villagersLabel: { fr: "Habitants de l'île", en: "Island Villagers" },
  copiedFriend: { fr: "Code Ami Switch copié", en: "Switch Friend Code copied" },
  copiedDream: { fr: "Code Onirique ACNH copié", en: "ACNH Dream Address copied" },
  copiedCreator: { fr: "Code Créateur ACNH copié", en: "ACNH Creator ID copied" },
} as const satisfies Record<string, LocalizedString>;

type CopyCodeKind = "friend" | "dream" | "creator";

function renderJoyCon(side: "left" | "right") {
  const isLeft = side === "left";
  const stick = <span className="pig-switch-stick" />;
  const buttons = (
    <div className="pig-switch-dpad">
      <span className="pig-switch-btnDot pig-switch-btnDot--top" />
      <span className="pig-switch-btnDot pig-switch-btnDot--left" />
      <span className="pig-switch-btnDot pig-switch-btnDot--right" />
      <span className="pig-switch-btnDot pig-switch-btnDot--bottom" />
    </div>
  );
  return (
    <div className={`pig-switch-joycon pig-switch-joycon--${side}`} aria-hidden="true">
      <span className="pig-switch-symbol">{isLeft ? "−" : "+"}</span>
      {isLeft ? stick : buttons}
      {isLeft ? buttons : stick}
      <span className={isLeft ? "pig-switch-capture" : "pig-switch-home"} />
    </div>
  );
}

function renderCodeButton(args: {
  readonly ariaLabel: string;
  readonly displayText: string;
  readonly onClick: () => void;
}) {
  return (
    <ActionTooltip text={args.ariaLabel}>
      {(tooltipId) => (
        <button
          type="button"
          className="pig-switch-codeBtn pig-action-pill--copy"
          data-action="copy"
          aria-label={args.ariaLabel}
          aria-describedby={tooltipId}
          onClick={args.onClick}
        >
          <span>{args.displayText}</span>
          <Icon name="content_copy" size="sm" filled />
        </button>
      )}
    </ActionTooltip>
  );
}

function renderAcnhCodes(
  data: GamingNintendoData,
  locale: Locale,
  onCopy: (kind: CopyCodeKind, value: string) => void,
) {
  return (
    <div className={acnhBoxStyle}>
      <p className={`${typography({ role: "label" })} pig-switch-screen__muted`}>
        {`${t(COPY.islandPrefix, locale)} ${data.islandName} · ${t(data.nativeFruit, locale)}`}
      </p>
      {renderCodeButton({
        ariaLabel: t(COPY.copyDreamAria, locale),
        displayText: `${t(COPY.dreamLabel, locale)}: ${data.dreamAddress}`,
        onClick: () => onCopy("dream", data.dreamAddress),
      })}
      {data.creatorId !== undefined &&
        renderCodeButton({
          ariaLabel: t(COPY.copyCreatorAria, locale),
          displayText: `${t(COPY.creatorLabel, locale)}: ${data.creatorId}`,
          onClick: () => onCopy("creator", data.creatorId ?? ""),
        })}
    </div>
  );
}

function renderSwitchScreen(args: {
  readonly data: GamingNintendoData;
  readonly locale: Locale;
  readonly onCopy: (kind: CopyCodeKind, value: string) => void;
}) {
  const { data, locale, onCopy } = args;

  return (
    <div className="pig-switch-bezel">
      <div className="pig-switch-screen">
        <div className={headerRowStyle}>
          <span className={handleRowStyle}>
            <BrandIcon brandKey="nintendoSwitch" decorative size="sm" />
            <strong className={typography({ role: "title" })}>{data.handle}</strong>
          </span>
          <span className={`${typography({ role: "label" })} pig-switch-screen__muted`}>
            {t(COPY.friendCodeLabel, locale)}
          </span>
        </div>

        {renderCodeButton({
          ariaLabel: t(COPY.copyFriendAria, locale),
          displayText: data.friendCode,
          onClick: () => onCopy("friend", data.friendCode),
        })}

        {renderAcnhCodes(data, locale, onCopy)}
      </div>
    </div>
  );
}

function renderVillagersGrid(
  villagers: readonly GamingVillagerItem[] | undefined,
  islandName: string,
  locale: Locale,
) {
  if (villagers === undefined || villagers.length === 0) {
    return null;
  }
  const heading = `${t(COPY.villagersLabel, locale)} · ${islandName}`;
  return (
    <section className="pig-villagers-section" aria-label={heading}>
      <p className={`${typography({ role: "label" })} pig-villagers-heading`}>{heading}</p>
      <ul className="pig-villagers-grid">
        {villagers.map((villager) => (
          <li key={villager.id} className="pig-villager-tile" title={villager.name}>
            <img
              src={villager.iconPath}
              alt={villager.name}
              className="pig-villager-avatar"
              loading="lazy"
              decoding="async"
              width={48}
              height={48}
            />
            <span className="pig-villager-name">{villager.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const COPIED_BY_KIND: Readonly<Record<CopyCodeKind, LocalizedString>> = {
  friend: COPY.copiedFriend,
  dream: COPY.copiedDream,
  creator: COPY.copiedCreator,
};

export function NintendoSwitchConnectCard({
  data,
  initialLocale = "fr",
}: {
  readonly data: GamingNintendoData;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  const handleCopy = (kind: CopyCodeKind, value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${t(COPIED_BY_KIND[kind], locale)} (${value})`,
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="stadia_controller"
      tone="primary"
    >
      <div className={stackStyle}>
        <div className="pig-switch-console">
          {renderJoyCon("left")}
          {renderSwitchScreen({ data, locale, onCopy: handleCopy })}
          {renderJoyCon("right")}
        </div>
        {renderVillagersGrid(data.villagers, data.islandName, locale)}
        <p className={typography({ role: "body" })}>{t(data.statusNote, locale)}</p>
      </div>
    </WindowCard>
  );
}
