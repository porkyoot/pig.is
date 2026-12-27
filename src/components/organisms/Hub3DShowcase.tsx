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

function renderShowcaseChips(args: {
  readonly chips: readonly GamingShowcaseChip[] | undefined;
  readonly tone: GamingTone;
  readonly locale: Locale;
  readonly onCopy: (label: string, text: string) => void;
}) {
  const { chips, tone, locale, onCopy } = args;
  if (chips === undefined || chips.length === 0) {
    return null;
  }
  return (
    <div className="hub-profile__chipsRow">
      {chips.map((chip) => {
        const text = t(chip.label, locale);
        const copyVal = chip.copyValue;
        const rendered = (
          <Chip
            key={chip.id}
            label={text}
            iconName={chip.iconName}
            tone={tone}
            {...(copyVal !== undefined ? { onClick: () => onCopy(text, copyVal) } : {})}
          />
        );
        if (copyVal !== undefined) {
          return (
            <ActionTooltip key={chip.id} text={`${t(COPY.copyPrefix, locale)} ${copyVal}`}>
              {rendered}
            </ActionTooltip>
          );
        }
        return rendered;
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

  return (
    <WindowCard
      title={resolvedTitle}
      subtitle={t(props.windowSubtitle ?? COPY.tposeSubtitle, locale)}
      iconName={props.windowIcon ?? "view_in_ar"}
      tone={windowTone}
    >
      <div className={stackStyle}>
        {stage}
        {renderShowcaseChips({
          chips: props.chips,
          tone: windowTone,
          locale,
          onCopy: handleCopyChip,
        })}
      </div>
    </WindowCard>
  );
}
