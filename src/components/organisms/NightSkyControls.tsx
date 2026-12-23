import { useState } from "react";
import { nightSkyControls } from "../../../styled-system/recipes";
import {
  NIGHT_SKY_FEATURE_KEYS,
  type NightSkyFeatureKey,
  type ResolvedNightSkyFeatures,
  resolveVisualMode,
  type SkyMode,
} from "../../domain/nightSky";
import { getNightSkyCopy, type NightSkyCopy } from "../../i18n/nightSkyCopy";
import type { Locale } from "../../i18n/translator";
import { StarGlyph } from "../atoms/StarGlyph";

function ModeButtons({
  mode,
  copy,
  buttonClass,
  rowClass,
  onModeChange,
}: {
  readonly mode: SkyMode;
  readonly copy: NightSkyCopy;
  readonly buttonClass: string;
  readonly rowClass: string;
  readonly onModeChange: (next: SkyMode) => void;
}) {
  return (
    <div className={rowClass}>
      <button
        type="button"
        className={buttonClass}
        aria-pressed={mode === "night"}
        data-active={String(mode === "night")}
        onClick={() => onModeChange("night")}
      >
        {copy.modeNight}
      </button>
      <button
        type="button"
        className={buttonClass}
        aria-pressed={mode === "morning"}
        data-active={String(mode === "morning")}
        onClick={() => onModeChange("morning")}
      >
        {copy.modeMorning}
      </button>
    </div>
  );
}

function ProgressControl({
  sliderPercent,
  hasOverride,
  copy,
  styles,
  onProgressOverrideChange,
}: {
  readonly sliderPercent: number;
  readonly hasOverride: boolean;
  readonly copy: NightSkyCopy;
  readonly styles: ReturnType<typeof nightSkyControls>;
  readonly onProgressOverrideChange: (value: number | undefined) => void;
}) {
  const sliderId = "night-sky-morning-progress";
  return (
    <div className={styles.section}>
      <div className={styles.sectionLabel}>
        <label htmlFor={sliderId}>{copy.progressLabel}</label>
        <span>{`${sliderPercent}%`}</span>
      </div>
      <div className={styles.sliderRow}>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          value={sliderPercent}
          className="night-sky-controls__slider"
          onChange={(event) => onProgressOverrideChange(Number(event.target.value) / 100)}
        />
        {hasOverride ? (
          <button
            type="button"
            className={styles.toggleButton}
            onClick={() => onProgressOverrideChange(undefined)}
          >
            {copy.progressReset}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function FeatureChecklist({
  features,
  copy,
  styles,
  onFeatureToggle,
}: {
  readonly features: ResolvedNightSkyFeatures;
  readonly copy: NightSkyCopy;
  readonly styles: ReturnType<typeof nightSkyControls>;
  readonly onFeatureToggle: (key: NightSkyFeatureKey, enabled: boolean) => void;
}) {
  return (
    <div className={styles.section}>
      <span className={styles.sectionLabel}>{copy.featuresLabel}</span>
      <div className={styles.featureList}>
        {NIGHT_SKY_FEATURE_KEYS.map((key) => (
          <label key={key} className={styles.featureRow}>
            <input
              type="checkbox"
              checked={features[key]}
              className="night-sky-controls__checkbox"
              onChange={(event) => onFeatureToggle(key, event.target.checked)}
            />
            <span>{copy.featureLabels[key]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function ControlsBody({
  mode,
  sliderPercent,
  hasOverride,
  features,
  copy,
  styles,
  onModeChange,
  onProgressOverrideChange,
  onFeatureToggle,
}: {
  readonly mode: SkyMode;
  readonly sliderPercent: number;
  readonly hasOverride: boolean;
  readonly features: ResolvedNightSkyFeatures;
  readonly copy: NightSkyCopy;
  readonly styles: ReturnType<typeof nightSkyControls>;
  readonly onModeChange: (next: SkyMode) => void;
  readonly onProgressOverrideChange: (value: number | undefined) => void;
  readonly onFeatureToggle: (key: NightSkyFeatureKey, enabled: boolean) => void;
}) {
  return (
    <div className={styles.body}>
      <div className={styles.section}>
        <span className={styles.sectionLabel}>{copy.modeLabel}</span>
        <ModeButtons
          mode={mode}
          copy={copy}
          buttonClass={styles.modeButton}
          rowClass={styles.modeRow}
          onModeChange={(next) => {
            onProgressOverrideChange(undefined);
            onModeChange(next);
          }}
        />
      </div>
      <ProgressControl
        sliderPercent={sliderPercent}
        hasOverride={hasOverride}
        copy={copy}
        styles={styles}
        onProgressOverrideChange={onProgressOverrideChange}
      />
      <FeatureChecklist features={features} copy={copy} styles={styles} onFeatureToggle={onFeatureToggle} />
    </div>
  );
}

function ControlsHeader({
  isOpen,
  copy,
  styles,
  onToggle,
}: {
  readonly isOpen: boolean;
  readonly copy: NightSkyCopy;
  readonly styles: ReturnType<typeof nightSkyControls>;
  readonly onToggle: () => void;
}) {
  return (
    <div className={styles.header}>
      <h2 className={styles.title}>
        <StarGlyph points={4} size="sm" /> {copy.controlsTitle}
      </h2>
      <button type="button" className={styles.toggleButton} aria-expanded={isOpen} onClick={onToggle}>
        {isOpen ? copy.controlsCollapse : copy.controlsExpand}
      </button>
    </div>
  );
}

export function NightSkyControls({
  locale = "en",
  mode,
  morningProgressOverride,
  features,
  onModeChange,
  onProgressOverrideChange,
  onFeatureToggle,
  defaultOpen = true,
}: {
  readonly locale?: Locale;
  readonly mode: SkyMode;
  readonly morningProgressOverride?: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly onModeChange: (mode: SkyMode) => void;
  readonly onProgressOverrideChange: (value: number | undefined) => void;
  readonly onFeatureToggle: (key: NightSkyFeatureKey, enabled: boolean) => void;
  readonly defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const copy = getNightSkyCopy(locale);
  const effectiveProgress = morningProgressOverride ?? (mode === "morning" ? 1 : 0);
  const visualMode = resolveVisualMode(effectiveProgress);
  const styles = nightSkyControls({ activeMode: visualMode });

  return (
    <aside className={styles.anchor} aria-label={copy.controlsAria}>
      <div className={styles.panel} data-sky-mode={visualMode}>
        <ControlsHeader
          isOpen={isOpen}
          copy={copy}
          styles={styles}
          onToggle={() => setIsOpen((prev) => !prev)}
        />
        {isOpen ? (
          <ControlsBody
            mode={mode}
            sliderPercent={Math.round(effectiveProgress * 100)}
            hasOverride={morningProgressOverride !== undefined}
            features={features}
            copy={copy}
            styles={styles}
            onModeChange={onModeChange}
            onProgressOverrideChange={onProgressOverrideChange}
            onFeatureToggle={onFeatureToggle}
          />
        ) : null}
      </div>
    </aside>
  );
}
