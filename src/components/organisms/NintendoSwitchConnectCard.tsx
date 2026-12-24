import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingNintendoData } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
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
const acnhBoxStyle = css({ display: "flex", flexDirection: "column", gap: "1" });

const COPY = {
  title: { fr: "Nintendo Switch Connect", en: "Nintendo Switch Connect" },
  subtitle: { fr: "Code Ami & Île Animal Crossing", en: "Friend Code & Animal Crossing Island" },
  friendCodeLabel: { fr: "Code Ami Switch", en: "Switch Friend Code" },
  copyFriendAria: { fr: "Copier le Code Ami Nintendo Switch", en: "Copy Nintendo Switch Friend Code" },
  copyDreamAria: { fr: "Copier le Dream ID ACNH", en: "Copy ACNH Dream ID" },
  copyCreatorAria: { fr: "Copier le Creator ID ACNH", en: "Copy ACNH Creator ID" },
  dreamLabel: { fr: "Dream ID", en: "Dream ID" },
  creatorLabel: { fr: "Creator ID", en: "Creator ID" },
  islandPrefix: { fr: "Île ACNH :", en: "ACNH Island:" },
  copiedToast: { fr: "Copié :", en: "Copied:" },
} as const satisfies Record<string, LocalizedString>;

const TOAST_MS = 2400;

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

function renderAcnhCodes(data: GamingNintendoData, locale: Locale, onCopy: (value: string) => void) {
  return (
    <div className={acnhBoxStyle}>
      <p className={`${typography({ role: "label" })} pig-switch-screen__muted`}>
        {`${t(COPY.islandPrefix, locale)} ${data.islandName} · ${t(data.nativeFruit, locale)}`}
      </p>
      <button
        type="button"
        className="pig-switch-codeBtn"
        aria-label={t(COPY.copyDreamAria, locale)}
        onClick={() => onCopy(data.dreamAddress)}
      >
        <span>{`${t(COPY.dreamLabel, locale)}: ${data.dreamAddress}`}</span>
        <Icon name="bedtime" size="sm" />
      </button>
      {data.creatorId !== undefined && (
        <button
          type="button"
          className="pig-switch-codeBtn"
          aria-label={t(COPY.copyCreatorAria, locale)}
          onClick={() => onCopy(data.creatorId ?? "")}
        >
          <span>{`${t(COPY.creatorLabel, locale)}: ${data.creatorId}`}</span>
          <Icon name="brush" size="sm" />
        </button>
      )}
    </div>
  );
}

function renderSwitchScreen(args: {
  readonly data: GamingNintendoData;
  readonly locale: Locale;
  readonly onCopy: (value: string) => void;
}) {
  const { data, locale, onCopy } = args;
  return (
    <div className="pig-switch-bezel">
      <div className="pig-switch-screen">
        <div className={headerRowStyle}>
          <span className={handleRowStyle}>
            <BrandIcon brandKey="nintendoSwitch" size="sm" />
            <strong className={typography({ role: "title" })}>{data.handle}</strong>
          </span>
          <span className={`${typography({ role: "label" })} pig-switch-screen__muted`}>
            {t(COPY.friendCodeLabel, locale)}
          </span>
        </div>

        <button
          type="button"
          className="pig-switch-codeBtn"
          aria-label={t(COPY.copyFriendAria, locale)}
          onClick={() => onCopy(data.friendCode)}
        >
          <span>{data.friendCode}</span>
          <Icon name="content_copy" size="sm" />
        </button>

        {renderAcnhCodes(data, locale, onCopy)}
      </div>
    </div>
  );
}

export function NintendoSwitchConnectCard({
  data,
  initialLocale = "fr",
}: {
  readonly data: GamingNintendoData;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  useEffect(() => {
    if (copiedValue === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedValue(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [copiedValue]);

  const handleCopy = (value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        setCopiedValue(value);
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
        <p className={typography({ role: "body" })}>{t(data.statusNote, locale)}</p>
        {copiedValue !== null && (
          <output className="pig-ref-toast" aria-live="polite">
            <Icon name="check_circle" size="sm" filled />
            <span>{`${t(COPY.copiedToast, locale)} ${copiedValue}`}</span>
          </output>
        )}
      </div>
    </WindowCard>
  );
}
