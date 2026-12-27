import { css } from "../../../styled-system/css";
import type { ModelId } from "../../config/models";
import type { GamingShowcaseChip, GamingTone } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { type SceneControlsCopy, Showcase3DStage } from "../molecules/Showcase3DStage";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });

const COPY = {
  tposeSubtitle: {
    fr: "Modèle 3D fait maison basé sur un avatar japonais (assistance technique / vibecode)",
    en: "Homemade 3D model based on a Japanese avatar (technical assistance / vibecode)",
  },
  resetCameraAria: { fr: "Réinitialiser la caméra 3D", en: "Reset 3D camera" },
  toggleRotateAria: { fr: "Activer ou mettre en pause la rotation auto", en: "Toggle auto-rotation" },
  fullscreenAria: { fr: "Basculer le mode plein écran", en: "Toggle fullscreen mode" },
  copyPrefix: { fr: "Copier", en: "Copy" },
  copyHandlePrefix: { fr: "Copier le pseudo", en: "Copy handle" },
  copiedSuffix: { fr: "copié !", en: "copied!" },
  comingSoon: { fr: "BIENTÔT DISPONIBLE", en: "COMING SOON" },
} as const satisfies Record<string, LocalizedString>;

type Hub3DShowcaseProps = {
  readonly initialLocale?: Locale;
  readonly defaultModelId?: ModelId;
  readonly modelUrl?: string | null;
  readonly expectedModelPath?: string;
  readonly placeholderNote?: LocalizedString;
  readonly comingSoon?: boolean;
  readonly frameloop?: "always" | "demand";
  readonly showSceneControls?: boolean;
  readonly showSwitcher?: boolean;
  readonly windowTitle?: string | LocalizedString;
  readonly windowSubtitle?: LocalizedString;
  readonly windowIcon?: string;
  readonly windowTone?: GamingTone;
  readonly chips?: readonly GamingShowcaseChip[];
};

function buildSceneControlsCopy(locale: Locale): SceneControlsCopy {
  return {
    resetCameraAria: t(COPY.resetCameraAria, locale),
    toggleRotateAria: t(COPY.toggleRotateAria, locale),
    fullscreenAria: t(COPY.fullscreenAria, locale),
  };
}

function isHandleChip(chip: GamingShowcaseChip): boolean {
  return chip.id.endsWith("-handle");
}

function renderHandleTrailingBadge(args: {
  readonly handleChip: GamingShowcaseChip | undefined;
  readonly locale: Locale;
  readonly onCopy: (label: string, text: string) => void;
}) {
  const { handleChip, locale, onCopy } = args;
  if (handleChip === undefined) {
    return undefined;
  }
  const raw = t(handleChip.label, locale);
  const display = raw.startsWith("@") ? raw : `@${raw}`;
  const copyVal = handleChip.copyValue ?? raw;
  const aria = `${t(COPY.copyHandlePrefix, locale)} ${display}`;

  return (
    <ActionTooltip text={aria} placement="bottom" align="end">
      {(tooltipId) => (
        <button
          type="button"
          className="pig-action-pill--copy"
          data-action="copy"
          aria-label={aria}
          aria-describedby={tooltipId}
          onClick={() => onCopy(display, copyVal)}
        >
          <span>{display}</span>
          <Icon name="content_copy" size="sm" filled />
        </button>
      )}
    </ActionTooltip>
  );
}

function renderShowcaseChips(args: {
  readonly chips: readonly GamingShowcaseChip[];
  readonly tone: GamingTone;
  readonly locale: Locale;
  readonly onCopy: (label: string, text: string) => void;
}) {
  const { chips, tone, locale, onCopy } = args;
  if (chips.length === 0) {
    return null;
  }
  return (
    <div className="hub-profile__chipsRow">
      {chips.map((chip) => {
        const text = t(chip.label, locale);
        const copyVal = chip.copyValue;
        if (copyVal !== undefined) {
          const tip = `${t(COPY.copyPrefix, locale)} ${copyVal}`;
          return (
            <ActionTooltip key={chip.id} text={tip}>
              {(tooltipId) => (
                <button
                  type="button"
                  className="pig-action-pill--copy"
                  data-action="copy"
                  aria-label={`${tip} (${text})`}
                  aria-describedby={tooltipId}
                  onClick={() => onCopy(text, copyVal)}
                >
                  <span>{text}</span>
                  <Icon name="content_copy" size="sm" filled />
                </button>
              )}
            </ActionTooltip>
          );
        }
        return <Chip key={chip.id} label={text} iconName={chip.iconName} tone={tone} />;
      })}
    </div>
  );
}

function buildStageProps(props: Hub3DShowcaseProps, locale: Locale) {
  const copy = getHubCopy(locale);
  return {
    modelId: props.defaultModelId ?? "etoile5-tpose",
    frameloop: props.frameloop ?? "always",
    ariaLabel: copy.showcaseTitle,
    orbitHintLabel: copy.showcaseOrbitHint,
    ...(props.modelUrl !== undefined ? { modelUrl: props.modelUrl } : {}),
    ...(props.expectedModelPath !== undefined ? { expectedModelPath: props.expectedModelPath } : {}),
    ...(props.placeholderNote !== undefined ? { placeholderMessage: t(props.placeholderNote, locale) } : {}),
    ...(props.comingSoon === true ? { comingSoonLabel: t(COPY.comingSoon, locale) } : {}),
    ...(props.showSceneControls ? { sceneControlsCopy: buildSceneControlsCopy(locale) } : {}),
    ...(props.showSwitcher
      ? {
          switcherCopy: {
            tabsAria: copy.showcaseTabsAria,
            vrchatLabel: copy.showcaseVrchat,
            minecraftLabel: copy.showcaseMinecraft,
          },
        }
      : {}),
  };
}

export function Hub3DShowcase(props: Hub3DShowcaseProps) {
  const locale = useHydratedLocale(props.initialLocale ?? "en");
  const stage = <Showcase3DStage {...buildStageProps(props, locale)} />;

  if (props.windowTitle === undefined) {
    return stage;
  }

  const handleCopyChip = (label: string, value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        showSnackbar({
          text: `${label} ${t(COPY.copiedSuffix, locale)}`,
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };
  const resolvedTitle =
    typeof props.windowTitle === "string" ? props.windowTitle : t(props.windowTitle, locale);
  const windowTone = props.windowTone ?? "secondary";
  const allChips = props.chips ?? [];
  const handleChip = allChips.find(isHandleChip);
  const bodyChips = allChips.filter((chip) => !isHandleChip(chip));

  return (
    <WindowCard
      title={resolvedTitle}
      subtitle={t(props.windowSubtitle ?? COPY.tposeSubtitle, locale)}
      iconName={props.windowIcon ?? "view_in_ar"}
      tone={windowTone}
      trailing={renderHandleTrailingBadge({ handleChip, locale, onCopy: handleCopyChip })}
    >
      <div className={stackStyle}>
        {stage}
        {renderShowcaseChips({
          chips: bodyChips,
          tone: windowTone,
          locale,
          onCopy: handleCopyChip,
        })}
      </div>
    </WindowCard>
  );
}
