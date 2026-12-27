import { useStore } from "@nanostores/react";
import { useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import {
  appendBoopParticleBurst,
  BOOP_PARTICLE_BURST_SIZE,
  BOOP_PARTICLE_LIFETIME_MS,
  BOOP_PARTICLE_THROTTLE_MS,
  type BoopParticle,
  getBoopMilestoneMessage,
} from "../../domain/boopMilestones";
import { showSnackbar } from "../../runtime/snackbar";
import { $locale } from "../../stores/uiStore";
import { FancyBorder } from "../atoms/FancyBorder";

const counterStyle = css({
  textStyle: "labelEmphasized",
  color: "primary",
  fontFamily: "mono",
});

const BOOP_TOAST_DURATION_MS = 3600;

function formatSnoutCounter(boops: number, boopLabel: string): string {
  return `${String(boops)} ${boopLabel}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useBoopParticles(): {
  readonly particles: readonly BoopParticle[];
  readonly emitBurst: (seed: number) => void;
} {
  const [particles, setParticles] = useState<readonly BoopParticle[]>([]);
  const nextParticleIdRef = useRef(1);
  const lastEmitAtRef = useRef(0);
  const cleanupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
    };
  }, []);

  const emitBurst = (seed: number) => {
    if (prefersReducedMotion()) {
      return;
    }
    const now = Date.now();
    if (now - lastEmitAtRef.current < BOOP_PARTICLE_THROTTLE_MS) {
      return;
    }
    lastEmitAtRef.current = now;
    const startId = nextParticleIdRef.current;
    nextParticleIdRef.current += BOOP_PARTICLE_BURST_SIZE;
    setParticles((active) => appendBoopParticleBurst({ active, nextId: startId, seed }).particles);

    if (typeof window !== "undefined") {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
      cleanupTimerRef.current = window.setTimeout(() => {
        setParticles([]);
        cleanupTimerRef.current = null;
      }, BOOP_PARTICLE_LIFETIME_MS);
    }
  };

  return { particles, emitBurst };
}

function renderSnoutParticles(particles: readonly BoopParticle[]) {
  if (particles.length === 0) {
    return null;
  }
  return (
    <span className="pig-snout-particles" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="pig-snout-particle"
          data-slot={particle.slot}
          data-tone={particle.tone}
          data-shape={particle.shape}
        />
      ))}
    </span>
  );
}

type SnoutButtonProps = {
  readonly boopAriaLabel: string;
  readonly boopLabel: string;
  readonly ctaLabel?: string;
  readonly onBoop?: (count: number) => void;
};

function notifyBoopMilestone(count: number, locale: "fr" | "en"): void {
  const milestone = getBoopMilestoneMessage(count, locale);
  if (milestone !== null) {
    showSnackbar({
      text: milestone,
      iconName: "auto_awesome",
      tone: "accent",
      durationMs: BOOP_TOAST_DURATION_MS,
    });
  }
}

export function SnoutButton({ boopAriaLabel, boopLabel, ctaLabel, onBoop }: SnoutButtonProps) {
  const locale = useStore($locale);
  const [boops, setBoops] = useState(0);
  const boopsRef = useRef(0);
  const { particles, emitBurst } = useBoopParticles();

  const handleBoop = () => {
    const next = boopsRef.current + 1;
    boopsRef.current = next;
    setBoops(next);
    emitBurst(next);
    notifyBoopMilestone(next, locale);
    onBoop?.(next);
  };

  return (
    <div className="pig-snout-wrap">
      <div className="pig-snout-stage">
        <FancyBorder radius="full" display="inline" dropGlow colors={["primary", "secondary", "tertiary"]}>
          <button type="button" aria-label={boopAriaLabel} className="pig-snout-button" onClick={handleBoop}>
            <span className="pig-snout-nostrils" aria-hidden="true">
              <span className="pig-snout-nostril" />
              <span className="pig-snout-nostril pig-snout-nostril--right" />
            </span>
          </button>
        </FancyBorder>
        {renderSnoutParticles(particles)}
      </div>
      {ctaLabel !== undefined && <span className={`${counterStyle} pig-snout-cta`}>{ctaLabel}</span>}
      <span role="status" aria-live="polite" className={`${counterStyle} pig-snout-count`}>
        {boops > 0 || ctaLabel === undefined ? formatSnoutCounter(boops, boopLabel) : "\u00A0"}
      </span>
    </div>
  );
}
