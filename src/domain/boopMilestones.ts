import type { Locale } from "../i18n/translator";
import type { LocalizedString } from "../stores/uiStore";

type BoopParticleTone = "pink" | "cyan" | "mint" | "gold";
type BoopParticleShape = "star" | "sparkle";

export type BoopParticle = {
  readonly id: number;
  readonly slot: number;
  readonly tone: BoopParticleTone;
  readonly shape: BoopParticleShape;
};

export const BOOP_PARTICLE_MAX_ACTIVE = 14;
export const BOOP_PARTICLE_BURST_SIZE = 4;
const BOOP_PARTICLE_SLOTS = 12;
export const BOOP_PARTICLE_THROTTLE_MS = 90;
export const BOOP_PARTICLE_LIFETIME_MS = 680;

const PARTICLE_TONES: readonly BoopParticleTone[] = ["pink", "cyan", "mint", "gold"];
const BITWISE_POWER_OF_TWO_MAX = 0x40000000;

const DEDICATED_BOOP_MILESTONES: Readonly<Record<number, LocalizedString>> = {
  42: {
    fr: "42 boops — La grande réponse à la vie, l'univers et le reste !",
    en: "42 boops — The Answer to Life, the Universe, and Everything!",
  },
  67: {
    fr: "67 boops — Bah sûr, 67 !",
    en: "67 boops — Well sure, 67!",
  },
  69: {
    fr: "69 boops — Haha funny.",
    en: "69 boops — Haha funny (nice).",
  },
  100: {
    fr: "100 boops — Centenaire de la truffe ! 100 % certifié boopable.",
    en: "100 boops — Snoot centenary! 100% certified boopable.",
  },
  314: {
    fr: "314 boops — Un petit air de π (3,14…), la truffe tourne rond !",
    en: "314 boops — Sweet as π (3.14…), this snoot is well-rounded!",
  },
  404: {
    fr: "404 boops — HTTP 404 : Snoot Not Found (trop boopé !)",
    en: "404 boops — HTTP 404: Snoot Not Found (booped out of existence!)",
  },
  1337: {
    fr: "1337 boops — 1337 h4x0r d3 l4 truff3 !",
    en: "1337 boops — Elite 1337 sn00t h4x0r!",
  },
  1729: {
    fr: "1729 boops — Le taxi number de Hardy-Ramanujan (1³ + 12³ = 9³ + 10³) !",
    en: "1729 boops — Hardy-Ramanujan's taxicab number (1³ + 12³ = 9³ + 10³)!",
  },
};

export function getPowerOfTwoExponent(count: number): number | null {
  if (!Number.isSafeInteger(count) || count < 2) {
    return null;
  }
  if (count <= BITWISE_POWER_OF_TWO_MAX) {
    return (count & (count - 1)) === 0 ? Math.round(Math.log2(count)) : null;
  }
  const exponent = Math.round(Math.log2(count));
  return 2 ** exponent === count ? exponent : null;
}

export function getBoopMilestoneMessage(count: number, locale: Locale): string | null {
  const dedicated = DEDICATED_BOOP_MILESTONES[count];
  if (dedicated !== undefined) {
    return dedicated[locale];
  }
  const power = getPowerOfTwoExponent(count);
  if (power === null) {
    return null;
  }
  if (locale === "fr") {
    return `${String(count)} boops — 2^${String(power)} boops ! Clin d'œil binaire !`;
  }
  return `${String(count)} boops — 2^${String(power)} boops! Pure binary power!`;
}

export function appendBoopParticleBurst(args: {
  readonly active: readonly BoopParticle[];
  readonly nextId: number;
  readonly seed: number;
}): { readonly particles: readonly BoopParticle[]; readonly nextId: number } {
  const created: BoopParticle[] = [];
  let cursor = args.nextId;
  const baseSlot = Math.abs(args.seed * 5) % BOOP_PARTICLE_SLOTS;

  for (let index = 0; index < BOOP_PARTICLE_BURST_SIZE; index += 1) {
    const slot = (baseSlot + index * 3) % BOOP_PARTICLE_SLOTS;
    const tone = PARTICLE_TONES[Math.abs(args.seed + index) % PARTICLE_TONES.length] ?? "pink";
    const shape: BoopParticleShape = (args.seed + index) % 2 === 0 ? "star" : "sparkle";
    created.push({ id: cursor, slot, tone, shape });
    cursor += 1;
  }

  const merged = [...args.active, ...created];
  const particles =
    merged.length > BOOP_PARTICLE_MAX_ACTIVE
      ? merged.slice(merged.length - BOOP_PARTICLE_MAX_ACTIVE)
      : merged;
  return { particles, nextId: cursor };
}
