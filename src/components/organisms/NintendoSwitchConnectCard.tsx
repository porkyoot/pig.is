import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingNintendoData } from "../../domain/gaming";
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
const acnhBoxStyle = css({ display: "flex", flexDirection: "column", gap: "1" });

const COPY = {
  title: { fr: "switch_connect.dat", en: "switch_connect.dat" },
  subtitle: {
    fr: "Nintendo Switch · Code Ami & Île ACNH",
    en: "Nintendo Switch · Friend Code & ACNH Island",
  },
  friendCodeLabel: { fr: "Code Ami Switch", en: "Switch Friend Code" },
  copyFriendAria: { fr: "Copier le Code Ami Nintendo Switch", en: "Copy Nintendo Switch Friend Code" },
  copyDreamAria: { fr: "Copier le Dream ID ACNH", en: "Copy ACNH Dream ID" },
  copyCreatorAria: { fr: "Copier le Creator ID ACNH", en: "Copy ACNH Creator ID" },
  dreamLabel: { fr: "Dream ID", en: "Dream ID" },
  creatorLabel: { fr: "Creator ID", en: "Creator ID" },
  islandPrefix: { fr: "Île ACNH :", en: "ACNH Island:" },
  copiedToast: { fr: "Copié :", en: "Copied:" },
} as const satisfies Record<string, LocalizedString>;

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
  const dreamAria = t(COPY.copyDreamAria, locale);
  const creatorAria = t(COPY.copyCreatorAria, locale);

  return (
    <div className={acnhBoxStyle}>
      <p className={`${typography({ role: "label" })} pig-switch-screen__muted`}>
        {`${t(COPY.islandPrefix, locale)} ${data.islandName} · ${t(data.nativeFruit, locale)}`}
      </p>
      <ActionTooltip text={dreamAria}>
        <button
          type="button"
          className="pig-switch-codeBtn"
          aria-label={dreamAria}
          onClick={() => onCopy(data.dreamAddress)}
        >
          <span>{`${t(COPY.dreamLabel, locale)}: ${data.dreamAddress}`}</span>
          <Icon name="bedtime" size="sm" />
        </button>
      </ActionTooltip>
      {data.creatorId !== undefined && (
        <ActionTooltip text={creatorAria}>
          <button
            type="button"
            className="pig-switch-codeBtn"
            aria-label={creatorAria}
            onClick={() => onCopy(data.creatorId ?? "")}
          >
            <span>{`${t(COPY.creatorLabel, locale)}: ${data.creatorId}`}</span>
            <Icon name="brush" size="sm" />
          </button>
        </ActionTooltip>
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
  const friendAria = t(COPY.copyFriendAria, locale);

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

        <ActionTooltip text={friendAria}>
          <button
            type="button"
            className="pig-switch-codeBtn"
            aria-label={friendAria}
            onClick={() => onCopy(data.friendCode)}
          >
            <span>{data.friendCode}</span>
            <Icon name="content_copy" size="sm" />
          </button>
        </ActionTooltip>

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

  const handleCopy = (value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${t(COPY.copiedToast, locale)} ${value}`,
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
        <p className={typography({ role: "body" })}>{t(data.statusNote, locale)}</p>
      </div>
    </WindowCard>
  );
}
