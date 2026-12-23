import type {
  CharacterPaletteSwatch,
  CharacterRefContent,
  CharacterSwatchId,
  LocalizedText,
} from "../domain/siteContent";
import { CHARACTER_PALETTE_TOKENS } from "../tokens/characterPalette";

const SWATCH_LABELS: Readonly<Record<CharacterSwatchId, LocalizedText>> = {
  bodyPink: { fr: "Rose corps", en: "Body pink" },
  snoutRaspberry: { fr: "Framboise groin & coussinets", en: "Raspberry snout & paw pads" },
  hairSky: { fr: "Bleu cheveux", en: "Hair sky blue" },
  hairCobalt: { fr: "Bleu pointes", en: "Hair tips blue" },
  bandanaGreen: { fr: "Vert bandana Smirk", en: "Smirk bandana green" },
  starGold: { fr: "Or étoile d'oreille & grelot", en: "Ear star & tail bell gold" },
  bellyGlow: { fr: "Lueur étoile ventrale & pattes", en: "Belly star & paw glow" },
};

const CHARACTER_PALETTE: readonly CharacterPaletteSwatch[] = CHARACTER_PALETTE_TOKENS.map(
  (token) => ({
    ...token,
    label: SWATCH_LABELS[token.id],
  }),
);

export const SITE_CHARACTER_REF: CharacterRefContent = {
  title: {
    fr: "Character Ref : Étoile ★",
    en: "Character Ref: Étoile ★",
  },
  species: {
    fr: "Cochon-dragon stellaire rondouillet",
    en: "Chubby cosmic pig-dragon",
  },
  palette: CHARACTER_PALETTE,
  poses: [
    {
      id: "front",
      name: "Front (A-Pose)",
      description: {
        fr: "Vue de face en A-Pose montrant les proportions rondouillettes et l'étoile ventrale.",
        en: "Front A-Pose showing chubby proportions and the glowing belly star.",
      },
    },
    {
      id: "side",
      name: "Side (T-Pose)",
      description: {
        fr: "Vue de profil en T-Pose pour la silhouette du groin, des ailes et de la queue.",
        en: "Side T-Pose showing snout profile, translucent wings, and tail silhouette.",
      },
    },
    {
      id: "back",
      name: "Back (Waving)",
      description: {
        fr: "Vue de dos en faisant coucou, avec le nœud vert et le grelot doré sur la queue.",
        en: "Back view waving, featuring the green bow and golden bell on the tail.",
      },
    },
    {
      id: "gargoyle",
      name: "Gargoyle",
      description: {
        fr: "Posture gargouille perchée, prête à faire une bêtise.",
        en: "Perched gargoyle pose, ready for harmless mischief.",
      },
    },
  ],
  signatureExpression: {
    name: "Smirk",
    description: {
      fr: "Expression complice avec le bandana vert réactif qui affiche un petit sourire espiègle.",
      en: "Mischievous expression paired with the reactive green bandana smirk.",
    },
  },
  constellations: [
    {
      id: "rightArm",
      name: "Right Arm",
      detail: { fr: "Constellation sur le bras droit", en: "Constellation markings on the right arm" },
    },
    {
      id: "leftArm",
      name: "Left Arm",
      detail: { fr: "Constellation sur le bras gauche", en: "Constellation markings on the left arm" },
    },
    {
      id: "leftHip",
      name: "Left Hip",
      detail: { fr: "Constellation sur la hanche gauche", en: "Constellation markings on the left hip" },
    },
    {
      id: "rightHip",
      name: "Right Hip",
      detail: { fr: "Constellation sur la hanche droite", en: "Constellation markings on the right hip" },
    },
    {
      id: "backOfEars",
      name: "Back of Ears (Mirrored)",
      detail: {
        fr: "Motifs étoilés symétriques à l'arrière des oreilles",
        en: "Mirrored starry patterns on the back of both ears",
      },
    },
    {
      id: "wings",
      name: "Wings",
      detail: {
        fr: "Ailes translucides étoilées",
        en: "Translucent starry wings",
      },
    },
  ],
  fanartTag: "#EtoileArt",
  fanartRules: {
    fr: [
      "Fanarts SFW chaleureusement bienvenus avec le tag dédié (#EtoileArt).",
      "Personnage non-binaire & ace : pas de NSFW ni de shipping romantique ou sexuel forcé.",
      "Merci de respecter les proportions bien rondouillettes (chubby / fat fur).",
      "Interdiction de réutiliser le design ou les fanarts pour l'entraînement d'IA tierces.",
    ],
    en: [
      "SFW fanart is warmly welcomed using the dedicated tag (#EtoileArt).",
      "Non-binary & ace character: no NSFW and no forced romantic or sexual shipping.",
      "Please keep Étoile's chubby / fat fur proportions faithful.",
      "Do not reuse the character design or fanart for third-party AI training.",
    ],
  },
  artistCredits: [
    {
      id: "art2d",
      role: { fr: "Artistes 2D & Ref Sheet", en: "2D Artists & Ref Sheet" },
      artistName: null,
      artistUrl: null,
      placeholder: { fr: "Crédits artistes 2D à compléter", en: "2D artist credits slot" },
    },
    {
      id: "model3d",
      role: { fr: "Modélisation & Rig 3D", en: "3D Modeling & Rigging" },
      artistName: null,
      artistUrl: null,
      placeholder: { fr: "Crédits artistes 3D à compléter", en: "3D artist credits slot" },
    },
    {
      id: "shaders",
      role: { fr: "Shaders & Effets VRChat", en: "Shaders & VRChat FX" },
      artistName: null,
      artistUrl: null,
      placeholder: { fr: "Crédits shaders à compléter", en: "Shader credits slot" },
    },
  ],
};
