import { useState } from "react";
import { css } from "../../../styled-system/css";
import type { ModelId } from "../../config/models";
import type { GamingShowcaseChip, GamingTone } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Chip } from "../atoms/Chip";
import { type SceneControlsCopy, Showcase3DStage } from "../molecules/Showcase3DStage";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });

const COPY = {
  tposeSubtitle: {
    fr: "Modèle 3D T-Pose interactif sur socle étoile néon",
    en: "Interactive T-Pose 3D model on neon star pedestal",
  },
  resetCameraAria: { fr: "Réinitialiser la caméra 3D", en: "Reset 3D camera" },
  toggleRotateAria: { fr: "Activer ou mettre en pause la rotation auto", en: "Toggle auto-rotation" },
  fullscreenAria: { fr: "Basculer le mode plein écran", en: "Toggle fullscreen mode" },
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
  readonly copiedId: string | null;
  readonly onCopy: (id: string, text: string) => void;
}) {
  const { chips, tone, locale, copiedId, onCopy } = args;
  if (chips === undefined || chips.length === 0) {
    return null;
  }
  return (
    <div className="hub-profile__chipsRow">
      {chips.map((chip) => {
        const text = t(chip.label, locale);
        const label = copiedId === chip.id ? `${text} · ${t(COPY.copiedSuffix, locale)}` : text;
        const copyVal = chip.copyValue;
        return (
          <Chip
            key={chip.id}
            label={label}
            iconName={chip.iconName}
            tone={tone}
            selected={copiedId === chip.id}
            {...(copyVal !== undefined ? { onClick: () => onCopy(chip.id, copyVal) } : {})}
          />
        );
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
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const stage = <Showcase3DStage {...buildStageProps(props, locale)} />;

  if (props.windowTitle === undefined) {
    return stage;
  }

  const handleCopyChip = (id: string, value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        setCopiedId(id);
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
          copiedId,
          onCopy: handleCopyChip,
        })}
      </div>
    </WindowCard>
  );
}
