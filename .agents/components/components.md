# Component Library Reference (`pig.is`)

Visual and functional catalog of all **36** Atomic Design React 19 components (`src/components/{atoms,molecules,organisms}/`) styled with Panda CSS semantic tokens, Material Design 3 Expressive (`@m3e/react`), and Candy XP / Frutiger Aero aesthetics.

![pig.is Component Library Showcase](./showcase.png)

## Architecture & Visual Conventions

- **Atomic import hierarchy (`GF072`)**: `atoms -> molecules -> organisms -> templates -> pages`. Atoms and molecules stay pure UI primitives without `api`, `services`, or `store` imports.
- **Six-Domain styling (`GF060`–`GF061`)**: Components consume semantic Panda CSS recipes (`styles/recipes/`) and semantic CSS custom properties (`styles/tokens.css`); raw `#hex`/`px`/`oklch` values stay inside token files.
- **M3E motion physics**: Spatial springs (`springSpatialFast` / `--anim-spatial-ease`, overshoot allowed) govern geometry and lift; Effects springs (`springEffectsDefault` / `--anim-effects-ease`, zero overshoot) govern color and opacity. All animations yield to `prefers-reduced-motion: reduce`.
- **Interactive hygiene**: Touch targets preserve `>= 48dp` (`targetMin`), external links enforce `rel="noopener noreferrer"`, and interactive icons carry explicit `aria-label` attributes.

## Atoms (16)

- **`AnimationDecorator`** ([src/components/atoms/AnimationDecorator.tsx](../src/components/atoms/AnimationDecorator.tsx))
  - **Appearance**: 4-layer declarative SSR vector stage (`.anim_layer_a`–`d`) rendering multi-plane scenes backed by 39 sanitized SVG assets (`public/icons/anim/*.svg`), such as day-to-starry-night skies, spinning suns/moons, undulating aurora ribbons, sparkle bursts, English Channel map with UK/FR flags and flying plane, radar pulses, orbital compasses, clock/AM-PM dials, commute paths, and security vaults/padlocks.
  - **Features**: Supports `18` typed `preset` scenes, `speed` (`fast`, `normal`, `slow`), `trigger` (`state`, `hover`, `press`, `always`), controlled `active` boolean, and optional centered foreground `children`. Zero inline `<svg>` or runtime DOM injection.

- **`Badge`** ([src/components/atoms/Badge.tsx](../src/components/atoms/Badge.tsx))
  - **Appearance**: Material 3 pill or circular numeric pin (`M3eBadge`) in `solid` or translucent frosted `glass` surfaces across `primary`, `secondary`, `tertiary`, `accent`, `error`, and `surface` tones, with optional pulsing ring glow.
  - **Features**: Accepts `label`, `leading` icon/emoji slot, `size`, `pulsing`, and optional `onClick`/`onHover` handlers that wrap the badge in an accessible native `<button type="button">` for interactive map pins.

- **`BentoDecorator`** ([src/components/atoms/BentoDecorator.tsx](../src/components/atoms/BentoDecorator.tsx))
  - **Appearance**: Responsive CSS grid or wrapping flex cloud with configurable `gap` (`sm`, `md`, `lg`) and `flow` (`auto`, `dense`, `chips`, `horizontal`).
  - **Features**: Automatically wraps children in semantic `<ul><li>` items when `role="list"` or `"group"`, or renders a `<section>` landmark when `role="region"`, keeping HTML5 list semantics valid.

- **`BrandIcon`** ([src/components/atoms/BrandIcon.tsx](../src/components/atoms/BrandIcon.tsx))
  - **Appearance**: Monochrome `currentColor` vector brand glyph (`iconSm`) rendered via pure CSS mask (`public/icons/brands/*.svg`) for 23 registered streaming, social, and hardware brands (`twitch`, `discord`, `youtube`, `tiktok`, `telegram`, `bluesky`, `x`, `furaffinity`, `vrchat`, `wobkey`, `hp`, `samsung`, etc.).
  - **Features**: Falls back gracefully to a filled Material Symbols `Icon` via `fallbackIcon` when `brandId` is missing or unregistered, exposing `role="img"` and `aria-label={brand}`.

- **`Button`** ([src/components/atoms/Button.tsx](../src/components/atoms/Button.tsx))
  - **Appearance**: Pill or rounded M3E button (`M3eButton`) supporting native variants (`filled`, `tonal`, `outlined`, `elevated`, `text`) plus the signature glossy pastel-pink `candy` Candy XP pill with specular sheen.
  - **Features**: Accepts `label`, `iconName`, custom `leading` slot (e.g., `BrandIcon`), `size`, `shape`, `disabled`, and `href`/`target`. External `_blank` links render a hardened `<a>` with `rel="noopener noreferrer"`; icon-only usage leaves `children` unwrapped to prevent vertical glyph clipping.

- **`Card`** ([src/components/atoms/Card.tsx](../src/components/atoms/Card.tsx))
  - **Appearance**: Rounded M3E container (`M3eCard`) in `elevated`, `filled`, `outlined`, or translucent frosted `glass` (`backdrop-filter`, hairline specular edge, subtle elevation shadow) with zero redundant double-borders.
  - **Features**: Supports `orientation` (`vertical`/`horizontal`), `interactive` actionable elevation states, optional `header`/`footer` slots, and `ariaLabel`/`ariaLabelledBy` landmark labeling.

- **`Chip`** ([src/components/atoms/Chip.tsx](../src/components/atoms/Chip.tsx))
  - **Appearance**: High-radius pill tag (`pig-chip-pill`) in `default`, `primary`, `secondary`, `tertiary`, or `accent` tones with optional leading Material Symbol (`filled` when selected) and parenthesized item `count`.
  - **Features**: Adapts automatically to the correct M3E primitive: removable `M3eInputChip` when `onDismiss` is provided, selectable `M3eFilterChip` when `onClick` is provided, or elevated static `M3eChip` otherwise.

- **`ColorPaletteStars`** ([src/components/atoms/ColorPaletteStars.tsx](../src/components/atoms/ColorPaletteStars.tsx))
  - **Appearance**: Row of 7 rounded, chubby 5-point glossy candy sticker stars (`pink` `#F49EC3`, `rose` `#C64976`, `sky` `#3BB5E8`, `blue` `#267FD4`, `green` `#75C968`, `gold` `#FFC438`, `cyan` `#A8F4FF`) with white vinyl rim highlights, rendered in either `labeled` (hex captions underneath) or `compact` (tight overlapping sticker cluster) variants.
  - **Features**: Static swatch list or interactive 48dp copy buttons when `onSelectSwatch` is supplied, displaying live `✓ #HEX` feedback via `copiedHex`.

- **`FancyBorder`** ([src/components/atoms/FancyBorder.tsx](../src/components/atoms/FancyBorder.tsx))
  - **Appearance**: Animated rotating conic-gradient holographic RGB rim masked strictly to the border ring, with optional blurred underneath `dropGlow`, semantic palettes (`candy`, `mint`, `sunset`, `aurora`), `thickness` (`hairline`, `thick`), `speed` (`fast`, `slow`), and matching M3E `radius`.
  - **Features**: Supports `mode` (`active`, `paused`, `inactive`) and `display` (`inline`, `block`) while keeping `{children}` at a stable React child slot index across all mode transitions so child buttons never unmount mid-click.

- **`Icon`** ([src/components/atoms/Icon.tsx](../src/components/atoms/Icon.tsx))
  - **Appearance**: Material Symbols Outlined glyph (`M3eIcon`) scaled across 5 semantic sizes (`xs`, `sm`, `md`, `lg`, `xl`) in outlined or `filled` style.
  - **Features**: Marks decorative glyphs `aria-hidden="true"` automatically unless a semantic `ariaLabel` is passed.

- **`IconButton`** ([src/components/atoms/IconButton.tsx](../src/components/atoms/IconButton.tsx))
  - **Appearance**: Expressive shaped 48dp icon button combining `ShapeDecorator` (`circle`, `12-sided-cookie`, `oval`, etc.) with `Button` (`pig-icon-button`), preserving high-contrast `currentColor` icon legibility on hover, focus, and pressed states.
  - **Features**: Accepts `iconName`, `ariaLabel`, `variant`, `shape`, `tone`, `filled`, `disabled`, and `onClick`, with hover spring scaling on its enclosing shape container.

- **`SearchInput`** ([src/components/atoms/SearchInput.tsx](../src/components/atoms/SearchInput.tsx))
  - **Appearance**: Full-pill (`borderRadius: "full"`) search bar on `surfaceContainerHigh` with a leading magnifying glass icon, secondary focus ring (`_focusWithin`), and conditional trailing 48dp clear (`×`) button.
  - **Features**: Uses `useId()` to bind `<label>` and `<input type="search">` cleanly while keeping the clear `<button>` outside `<label>` for strict W3C HTML5 validity.

- **`SegmentedChoice`** ([src/components/atoms/SegmentedChoice.tsx](../src/components/atoms/SegmentedChoice.tsx))
  - **Appearance**: Connected M3E single-select segmented button group (`M3eSegmentedButton` + `M3eButtonSegment`) inside a horizontally scrollable overflow wrapper (`overflowX: "auto"`) for narrow viewports.
  - **Features**: Generic over string union `T`, rendering accessible radio-like segments with `checked` state and `onChange(next)` callback.

- **`ShapeDecorator`** ([src/components/atoms/ShapeDecorator.tsx](../src/components/atoms/ShapeDecorator.tsx))
  - **Appearance**: Expressive M3E geometric badge container (`M3eShape`, defaulting to `12-sided-cookie`) in sizes `sm`/`md`/`lg`/`xl`, solid semantic or gradient (`candy`, `mint`, `sunset`, `aurora`) fills, and optional `outline` or animated holographic `fancy` shaped rings.
  - **Features**: Layers background shape, optional border ring, gradient backdrop, and centered foreground `children` without clipping pointer interactions.

- **`SocialHaloButton`** ([src/components/atoms/SocialHaloButton.tsx](../src/components/atoms/SocialHaloButton.tsx))
  - **Appearance**: Floating expressive cookie-shaped gradient medallion (`candy`, `mint`, `sunset`, `aurora`) wrapped in an animated `fancy` border halo, paired with a pill label chip tucked underneath.
  - **Features**: Displays either a `BrandIcon` (via `brandId`) or fallback Material `Icon` inside an accessible external `_blank` link (`href`) or interactive button (`onClick`).

- **`Switch`** ([src/components/atoms/Switch.tsx](../src/components/atoms/Switch.tsx))
  - **Appearance**: Renders either a native `M3eSwitch` (with optional `both` icons) or a rich Candy XP track switch hosting live `AnimationDecorator` scenes inside the pill track (`background`) and sliding thumb (`handleContent`).
  - **Features**: Supports `medium`/`large` sizes, `disabled` state, semantic `role="switch"` + `aria-checked`, and an automatic `420ms` `transitionHandleContent` swap (used for the flying Channel plane during EN/FR switches).

## Molecules (7)

- **`RefTurnaroundViewer`** ([src/components/molecules/RefTurnaroundViewer.tsx](../src/components/molecules/RefTurnaroundViewer.tsx))
  - **Appearance**: Frosted glass `Card` featuring three `SegmentedChoice` bars (character pose, `1x`/`1.5x`/`2x` zoom, and anatomy focus zone: Full, Smirk, Belly, Tail) above a framed preview viewport with pose title and localized artist notes.
  - **Features**: Drives zoom/focus state via `data-zoom` and `data-focus` attributes on `.pig-ref-media` and switches localized pose/detail descriptions from `SITE_CONTENT.characterRef`.

- **`SetupFilterBar`** ([src/components/molecules/SetupFilterBar.tsx](../src/components/molecules/SetupFilterBar.tsx))
  - **Appearance**: Vertical filter toolbar combining an optional top row (Grid/Map `SegmentedChoice` + `Holo & RGB` FX `Switch`), a full-width `SearchInput`, and two wrapping `BentoDecorator` rows of category chips (with live counts) and colorway chips (`All`, `White`, `Pink`, `Black`).
  - **Features**: Emits immutable `SetupFilterState` updates on search, category, or colorway selection and synchronizes view mode and holographic FX toggles.

- **`SetupLegendItem`** ([src/components/molecules/SetupLegendItem.tsx](../src/components/molecules/SetupLegendItem.tsx))
  - **Appearance**: Hardware item surface rendered in three layouts—compact collapsible `legend` row, expanded grid `card` with product thumbnail (`64x64`), `BrandIcon` badge, highlight spec, and inspect cue, or frosted glass `toast` bar with a trailing close `IconButton`.
  - **Features**: Lifts smoothly on hover while activating concentric holographic `FancyBorder` shimmer (when `fxEnabled` is on), synchronizes hover/focus with desk map hotspots, and triggers the detail modal on click.

- **`SetupSummaryTabs`** ([src/components/molecules/SetupSummaryTabs.tsx](../src/components/molecules/SetupSummaryTabs.tsx))
  - **Appearance**: Soft `surfaceContainerLow` rounded panel with a `SegmentedChoice` tab header (`PC & 3 Displays` / `VR, Audio & Workflow`), concise localized overview prose, and a `BentoDecorator` cloud of primary spec `Chip`s.
  - **Features**: Switches hardware summary categories reactively in English or French from `SITE_CONTENT.setupTabs`.

- **`Showcase3DStage`** ([src/components/molecules/Showcase3DStage.tsx](../src/components/molecules/Showcase3DStage.tsx))
  - **Appearance**: Rounded pastel/slate glass 3D viewport (`galleryStage`) hosting a WebGL Three.js + React Three Fiber scene with a beveled circular pedestal, glowing ring, `ContactShadows`, optional top model-switcher `SegmentedChoice`, and bottom orbit hint.
  - **Features**: Loads Git LFS `.glb` models with `MToonMaterialLoaderPlugin` (`THREE.NoToneMapping`, `SRGBColorSpace`), sharp nearest-neighbor pixel-art filtering and flickering Soul Lantern `pointLight` for Minecraft, gentle turntable hover rotation (paused under `prefers-reduced-motion`), and pan-locked `OrbitControls`.

- **`SnoutButton`** ([src/components/molecules/SnoutButton.tsx](../src/components/molecules/SnoutButton.tsx))
  - **Appearance**: Tactile pill-shaped pink pig snout button with two dark-rose nostrils wrapped in a glowing `FancyBorder` (`dropGlow`), paired with a monospace live boop counter underneath.
  - **Features**: Increments internal boop count on press, announces updates via `role="status"` + `aria-live="polite"`, and emits `onBoop(count)`.

- **`SplitChip`** ([src/components/molecules/SplitChip.tsx](../src/components/molecules/SplitChip.tsx))
  - **Appearance**: Wrapping horizontal list of uniform pill segments (`surface`, `primary`, `secondary`, `tertiary`, or `accent` tones) with leading Material Symbols and subtle hover elevation on interactive segments—without dangling divider artifacts across wrapped lines.
  - **Features**: Renders each segment dynamically as an external/internal `<a>` (`href`), `<button type="button">` (`onClick`), or static text item inside a semantic `<ul>`.

## Organisms (13)

- **`CandyXpTaskbar`** ([src/components/organisms/CandyXpTaskbar.tsx](../src/components/organisms/CandyXpTaskbar.tsx))
  - **Appearance**: Glossy Frutiger Aero / Candy XP translucent navigation bar (`floating` or `docked`, `horizontal` or `vertical`, `compact` or `expanded`) with a glowing circular Vista start orb, M3E `M3eNavBar`/`M3eNavRail` active pill indicators, hover tooltips in vertical compact mode, and a recessed glass system tray with monospace clock.
  - **Features**: Supports top/bottom rail sections, visual item separators, disabled entries, route links or selection callbacks, and an arbitrary `traySlot` for switches and status pills.

- **`CharacterRefPreviewCard`** ([src/components/organisms/CharacterRefPreviewCard.tsx](../src/components/organisms/CharacterRefPreviewCard.tsx))
  - **Appearance**: Frosted glass `Card` featuring header title/species + `#EtoileArt` glass badge, an `M3eCarousel` (`variant="hero"`) turnaround slide viewer synced with a pose `SegmentedChoice`, and a footer pairing compact `ColorPaletteStars` with a `candy` CTA button to `/ref/`.
  - **Features**: Supports live locale updates (`usePreferences`), slide scrubbing synced with segmented tabs, and one-click clipboard hex copying with live feedback.

- **`CharacterRefSheet`** ([src/components/organisms/CharacterRefSheet.tsx](../src/components/organisms/CharacterRefSheet.tsx))
  - **Appearance**: Full-page `/ref/` Artist Kit grid comprising a glass hero header (`#EtoileArt` + Back to Hub button), full-width `RefTurnaroundViewer`, two `WindowCard` panels for the labeled 7-star color palette and star/constellation markings, and a full-width `WindowCard` for fanart rules and artist credits.
  - **Features**: Synchronizes English/French copy via `usePreferences`, provides click-to-copy hex swatches, and renders external artist credit `Button`s or placeholder `Chip`s.

- **`Hub3DShowcase`** ([src/components/organisms/Hub3DShowcase.tsx](../src/components/organisms/Hub3DShowcase.tsx))
  - **Appearance**: Localized wrapper around `Showcase3DStage` configured with the two-way `VRChat 3D` / `Minecraft 3D` segmented switcher and orbit hint.
  - **Features**: Subscribes to live locale preferences (`usePreferences`) so switching EN/FR updates stage labels and switcher tabs without page reload.

- **`ProfileHeroCard`** ([src/components/organisms/ProfileHeroCard.tsx](../src/components/organisms/ProfileHeroCard.tsx))
  - **Appearance**: Main Bento hub identity `Card` (`glass`) pairing a left avatar column (`SnoutButton` + Standard/Smirk mood `Chip`) with Étoile's display heading, click-to-copy `@porkyute · pig.is` chip, 6 emoji identity glass `Badge`s, bio prose, stream schedule line, and an inset "Ask Me About…" topic roller bar with a `candy` dice button.
  - **Features**: Interactive boop counter, smirk toggle, clipboard URL copy, non-repeating random conversation topic picker (`pickRandomIndex`), and live locale reactivity.

- **`SetupDetailDialog`** ([src/components/organisms/SetupDetailDialog.tsx](../src/components/organisms/SetupDetailDialog.tsx))
  - **Appearance**: Native top-layer modal `<dialog>` wrapping a frosted glass `Card` with brand badge + item title + high-contrast close `IconButton`, a two-column body housing an `M3eCarousel` (`variant="hero"`) multi-angle photo gallery with prev/next `IconButton`s and `1 / N` counter badge on the left, and full multi-line wrapped hardware specs (`check_circle` list) plus a `candy` external product CTA on the right.
  - **Features**: Opens/closes cleanly via `syncModalOpenState` (`showModal()`/`close()`), supports Escape cancellation, wraps gallery angles circularly (`wrapGalleryIndex`), and resets to slide `0` per item.

- **`SetupPhotoMap`** ([src/components/organisms/SetupPhotoMap.tsx](../src/components/organisms/SetupPhotoMap.tsx))
  - **Appearance**: Two-column interactive desk workstation explorer pairing a rounded Day/Night desk photograph overlaid with 19 numbered pulsing glass `Badge` hotspot pins and a dismissible bottom preview `toast`, beside a scrollable frosted glass legend `Card` listing all 19 `SetupLegendItem` rows.
  - **Features**: Bidirectionally highlights hovered/selected pins and legend rows, toggles holographic borders via `fxEnabled`, and opens `SetupDetailDialog` on pin or legend activation.

- **`SetupShowcase`** ([src/components/organisms/SetupShowcase.tsx](../src/components/organisms/SetupShowcase.tsx))
  - **Appearance**: Full `#setup` workstation section enclosed in a tertiary `WindowCard`, stacking `SetupSummaryTabs`, `SetupFilterBar`, and either a responsive `BentoDecorator` grid of `SetupLegendItem` cards, the `SetupPhotoMap`, or a friendly empty-filter state with a reset button.
  - **Features**: Filters all 19 bilingual items by search query, category, and colorway; computes live category counts; swaps Day/Night desk map photos automatically with `prefs.theme`; and manages `SetupDetailDialog` state.

- **`SiteFooter`** ([src/components/organisms/SiteFooter.tsx](../src/components/organisms/SiteFooter.tsx))
  - **Appearance**: Centered footer bar pairing a secondary `SplitChip` (Cloudflare Workers notice, credits, collab status, `/ref/`, `/about/`, and live language switch) with a retro clickable `88x31 pig.is` indie web button.
  - **Features**: Switches site locale in place via `setLocalePreference` and copies the 88×31 HTML badge snippet (`buildIndieBadgeSnippet`) to the clipboard with confirmation text.

- **`SiteTaskbar`** ([src/components/organisms/SiteTaskbar.tsx](../src/components/organisms/SiteTaskbar.tsx))
  - **Appearance**: Live site-wide horizontal expanded `CandyXpTaskbar` linking Hub, Ref Sheet, Setup, and About, with a tray containing a pulsing Cozy/Gremlin glass `Badge`, three animated `Switch`es (Day/Night celestial sky, Cozy/Gremlin aurora waves, EN/FR Channel map + flying plane), and a live `Europe/Paris` digital clock.
  - **Features**: Subscribes to `usePreferences` and writes theme, vibe, and locale changes globally (updating `<html lang>`, `data-theme`, `data-vibe`, and the `pig-is-locale` cookie).

- **`StreamsCommunityCard`** ([src/components/organisms/StreamsCommunityCard.tsx](../src/components/organisms/StreamsCommunityCard.tsx))
  - **Appearance**: Primary `WindowCard` (`streams.exe`) displaying a Cozy status badge, stream format glass tags (`VRChat`, `Minecraft`, `Just Chatting VTuber`), a row of colorful `SocialHaloButton` medallions (`Twitch`, `YouTube`, `TikTok`), a Community & Pings row (`Discord`, `Telegram` halos + `candy` `+ Stickers` button), and a chip-cloud of tonal `Button`s with brand icons (`Bluesky`, `Twitter / X`, `Fur Affinity`, `VRChat Profile`).
  - **Features**: Localized headings/labels from `SITE_CONTENT.links` with hardened external `_blank` links.

- **`UniversePassionsCard`** ([src/components/organisms/UniversePassionsCard.tsx](../src/components/organisms/UniversePassionsCard.tsx))
  - **Appearance**: Secondary `WindowCard` (`curiosity.exe`) with a 5-tab `SegmentedChoice` bar (`What I Tinker With`, `Science Omnivore`, `In My Ears`, `Likes`, `Dislikes`) above a wrapping `BentoDecorator` cloud of icon-labeled `Chip`s.
  - **Features**: Switches localized passion lists interactively and styles `Dislikes` chips in neutral `default` tone vs `secondary` for positive interests.

- **`WindowCard`** ([src/components/organisms/WindowCard.tsx](../src/components/organisms/WindowCard.tsx))
  - **Appearance**: Signature Frutiger Aero / XP window container combining a frosted glass `Card` with a glossy gradient top titlebar (`primary`, `secondary`, `tertiary`, or `accent` tone), rounded icon badge, subtitle/title stack, and optional trailing header slot seamlessly flush with the outer radius.
  - **Features**: Shared structural frame used by `StreamsCommunityCard`, `UniversePassionsCard`, `SetupShowcase`, and `CharacterRefSheet`.
