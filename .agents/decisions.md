# Architectural Decisions (`pig.is`)

Record of the design and engineering decisions made during the `@m3e/react` + `reapti` migration, component consolidation, 3D viewer integration, and WCAG contrast hardening.

## 1. Library & Naming Strategy

- **Adopt `@m3e/react` directly instead of bespoke reimplementations**: Standard Material 3 Expressive primitives (`Button`, `Card`, `Chip`, `Badge`, `Switch`, `Icon`, `ShapeDecorator`, `M3eCarousel`, `M3eSegmentedButton`, `M3eNavBar`, `M3eNavRail`, `M3eNavItem`) wrap `@m3e/react` Web Components rather than hand-rolled `<button>`/`<div>` clones.
- **Drop the `M3e` prefix on extended local components**: Mirroring `aptitek/reapti`, project wrappers expose clean domain names (`Button`, `Card`, `Chip`, `Badge`, `Switch`, `Icon`, `IconButton`, `BrandIcon`, `SearchInput`, `ColorPaletteStars`, `SocialHaloButton`, `WindowCard`).
- **Zero dead code or backwards-compatibility shims**: Legacy `M3e*` files, `HoloDecorator` (`holoRuntime.ts`), `M3eCharacterPedestal`, `M3eHotspotPin`, `M3eStatusBadge`, and unused hooks (`usePersistedPreferences.ts`) were deleted outright rather than kept behind aliases.
- **No one-off wrapper molecules**: Specialized thin wrappers (`CopyShortPill`, `LiveClockBadge`, `LocaleSwitcher`, `AskMeAboutWidget`, `CharacterPaletteRow`, `ThemeToggle`, `TopControlBar`, `HardwareSetupCard`, `IndieWebFooter`, `Interactive3DShowcaseCard`, `LoreAndPassionsCard`, `PigHomeApp`, `PigRefApp`, `Ref*Card`, `SetupAngleGallery`, `SetupItemCard`, `SetupShowcaseHeader`, `SetupSpecList`, `SetupZoomToast`, `StreamAndSocialsCard`) were removed in favor of composing base components directly (`Chip`, `Switch`, `SplitChip`, `BentoDecorator`, `SetupLegendItem`, `M3eCarousel`).

## 2. Decorator Architecture

- **`ShapeDecorator` (`@m3e/react/shape`)**: Ported from `reapti` to clip arbitrary content and backgrounds to any Material 3 Expressive polygon (`12-sided-cookie`, `sunny`, `oval`, `circle`, etc.).
  - **Shape-conforming `FancyBorder` & outline**: Rather than drawing a circular/rectangular border around a scalloped shape, `ShapeDecorator` layers an outer `<M3eShape>` holding the animated `--fancy-border-glow-bg` gradient behind an inset inner `<M3eShape>` (`inset: var(--fancy-border-width)`), tracing every scallop and curve of any M3E shape.
  - **Clipped inner gradients**: Supports pastel gradient tones (`candy`, `mint`, `sunset`, `aurora`) via a child gradient layer clipped inside the inner `<M3eShape>`, restoring the rich diagonal inner fill on `SocialHaloButton`.
- **`BentoDecorator`**: Extracts the bento grid and wrapping chip-cloud layout (`flow="auto" | "dense" | "chips" | "horizontal"`, `gap="sm" | "md" | "lg"`) into a single reusable decorator used by `ProfileHeroCard`, `SetupFilterBar`, `SetupDetailDialog`, and `SetupShowcase`.
- **Decorators wrap from the outside**: `IconButton` and `SocialHaloButton` wrap `Button` inside `ShapeDecorator` (rather than nesting `ShapeDecorator` inside `Button`'s text slot).

## 3. Core Component & Variant Decisions

- **`Button`**: Wraps `M3eButton` and adds a `candy` Windows XP taskbar glossy emerald variant.
- **`Card`**: Wraps `M3eCard` (`--m3e-card-shape: var(--radii-extraLarge)`, `width: 100%`) and adds a soft frosted `glass` variant (`backdrop-filter`, translucent surface, hairline border). `WindowCard` is promoted to an organism extending `Card` with `--m3e-card-padding: 0` so its titlebar spans edge-to-edge.
- **`Chip`**: Wraps `M3eChip`, `M3eFilterChip`, and `M3eInputChip` forced to pill corners (`--m3e-chip-container-shape: var(--md-sys-shape-corner-full)`).
- **`Badge`**: Wraps `M3eBadge` with `pulsing` ring animation and colored `glass` soft glassmorphism tones (`--candy-glass-badge-*`), replacing both `HotspotPin` and `StatusBadge`.
- **`Switch`**: Standard `M3eSwitch` and fancy `Switch` share identical `medium` (`3.25rem x 2rem`) and `large` (`5.25rem x 2.75rem`) track/handle dimensions via `.pig-switch--{medium,large}`. Added `transitionHandleContent` directly on `Switch` so language switches display the flag orb when idle and animate the flying plane (`channel-plane`) during transitions without a one-off component.
- **`ColorPaletteStars`**: `labeled` variant uses positive `gap: 3` (zero overlap); `compact` variant increases negative overlap (`--candy-star-overlap-compact: -1.75rem`).
- **`SnoutButton`**: Replaces `BoopPortrait` as a standalone pink candy pill button inside `FancyBorder` with high-contrast berry nostrils (`onPrimaryContainer`) and a live boop counter.
- **`SplitChip`**: Ported from `reapti` with connected inner corners (`extraSmall`) and pill outer ends (`full`) to replace `IndieWebFooter`.

## 4. Organisms & Page Composition

- **`CandyXpTaskbar` (reskinned `reapti` `PillNavRail`)**: Built on `M3eNavBar` (`mode="expanded"` for horizontal inline icon+label layout) and `M3eNavRail` (for vertical mode), with a glossy Windows Vista orb (`4.5rem`) overflowing the bar.
  - Vertical compact mode reveals a `2.25rem`-tall glossy Candy XP hover pill matched pixel-for-pixel to the active indicator height.
  - Horizontal compact mode expands the hovered button inline horizontally to reveal its label (no detached floating toast), paired with an explicit `mode="expanded"` variant.
  - Etched iridescent pastel-ridge separators (`--xp-sep-bg` / `--xp-sep-bg-horizontal`) center vertically in horizontal bars and horizontally in vertical rails; the vertical status tray fits inside the `4rem` rail width without overflow.
- **`Showcase3DStage`**: Real Three.js / React Three Fiber + `@react-three/drei` + `@pixiv/three-vrm-materials-mtoon` viewer loading `public/models/*.glb` via `useLoader(GLTFLoader, ...)`, framed with pulled-back camera presets so the full avatar and `ContactShadows` fit cleanly above an arrow-free oval `ShapeDecorator`.
- **`CharacterRefPreviewCard`**: Combines stock `M3eCarousel`, `M3eSegmentedButton`, and compact `ColorPaletteStars`.
- **`SetupLegendItem`, `SetupPhotoMap`, `SetupDetailDialog`, `SetupShowcase`**:
  - `SetupLegendItem` handles `mode="legend" | "card" | "toast"`, eliminating `SetupItemCard` and `SetupZoomToast`.
  - `SetupPhotoMap` renders pulsing glass `Badge` hotspots and `SetupLegendItem` (`mode="toast"`).
  - `SetupDetailDialog` uses stock `M3eCarousel`, compact `size="medium"` brand `Badge`, and comma-split bento spec `Chip` tags.
  - `SetupShowcase` keeps only the filterable bento grid layout.
- **Direct Astro page composition**: Replaced `PigHomeApp` and `PigRefApp` with direct island composition in `src/layouts/PigHomePage.astro`, `src/layouts/PigHomeBody.astro`, and `src/pages/ref.astro`, using `client:visible` for interactive islands.

## 5. WCAG 2.2 AA/AAA Contrast Compliance

- **Pastel gradient ink (`--candy-gradient-ink: #241b35`)**: Icons inside pastel gradients (`candy`, `mint`, `sunset`, `aurora`) use deep plum ink instead of white, raising contrast from `< 2:1` to `6.98:1`–`13.29:1` (WCAG AA+/AAA) across both themes.
- **Candy XP emerald start button**: Deepened `--xp-start-bg` mid/bottom stops (`#257a1f` / `#1d6718`) so white icons and text meet `5.18:1`–`6.69:1` (WCAG AA+).
- **Snout nostrils**: Switched from dimmed white (`onPrimary` at `0.45` opacity) to full-opacity `onPrimaryContainer` (`8.46:1`, WCAG AAA).

## 6. Typography System (Panda CSS Tokens & Recipe)

- **Three-tier brand font hierarchy** configured centrally in `panda.config.ts` (`theme.tokens.fonts` + `theme.textStyles`) and loaded via `@fontsource/*` in `styles/fonts-entry.ts` (zero duplicate TTFs in `public/`):
  - **Display**: `Pacifico` (`@fontsource/pacifico`) — used for the `"Étoile"` hero mark with a subtle animated rainbow gradient (`--etoile-rainbow-gradient`: soft pastel rainbow in dark mode, rich dark rainbow in light mode; respects `prefers-reduced-motion` and `[data-aurora-fx="off"]`).
  - **Heading**: `Sniglet` (`@fontsource/sniglet` 400 & 800) — used for all headings (`h1`–`h4`), `WindowCard` titles, portal titles, and `constellation.exe` hub star labels.
  - **Body**: `Boogaloo` (`@fontsource/boogaloo`) — used for body copy, chips, labels, M3E components (`--md-ref-typeface-brand` / `--md-ref-typeface-plain` in `styles/tokens.css`), and `constellation.exe` satellite handle labels.
  - **Mono / Spec**: `Recursive Variable` (`@fontsource-variable/recursive`) for clocks, stats, and technical badges.
- **Dedicated Panda CSS `typography` recipe** (`styles/recipes/typography.ts`, registered in `panda.config.ts`) exposes semantic `role` variants (`display`, `displayRainbow`, `headline`, `title`, `body`, `label`, `mono`) consumed by UI components.

## 7. Global Shell, Star-Pig Taskbar & Dynamic `NightSky` Backdrop

- **Single canonical navigation bar (`SiteTaskbar` + `CandyXpTaskbar`)**: Removed duplicate `VerticalCandySidebar`, `TaskbarClock`, and `PigHomeBody.astro`. `BaseDesktopLayout.astro` renders `SiteTaskbar` at the top, matching `/ref` across all pages.
- **Frameless overflowing Star-Pig Home button**: Replaced the green circular Vista orb background on `SiteTaskbar` with `startFrameless` (`.candy-xp-taskbar__starOrb`) showing _only_ the plump 5-pointed pink star with eyes, rosy cheeks, and pig snout (`public/icons/star-pig-orb.svg`, matching `public/badge-88x31.svg`) overflowing past the bar edges (`4.9rem` desktop / `3.9rem` mobile) and linking directly to `/`. Removed the redundant `"Hub"` tab so the 5 navigation tabs are `Ref Sheet`, `Gaming`, `Créatif`, `Tech & Labo`, and `Setup & VR`.
- **Dynamic `NightSky` with all 7 features + Aurora WebGL kill switch**:
  - Removed duplicate `CosmicBackground.astro`, `styles/cosmic-background.css`, and `public/images/cosmic-constellations.svg`.
  - `BaseDesktopLayout.astro` wraps page content in `NightSkyBackground.astro` with `backdrop="fixed"`, `syncTheme`, and `ALL_NIGHT_SKY_FEATURES` (`nebula`, `aurora`, `stars`, `meteors`, `constellations`, `twinkle`, `parallax`).
  - The taskbar's **Aurora switch** controls `$auroraFx` (`src/stores/uiStore.ts`, persisted in `pig-is-aurora-fx`, mirrored to `<html data-aurora-fx="on|off">`). Turning it off completely unmounts the WebGL (`AuroraSkyWebGLLayer`) and 2D Canvas (`CelestialCanvasLayer`) layers, leaves static SVG constellations over the CSS sky gradient, and pauses heavy CSS animations.
- **Shared Nanostores + `browserShell` sync**: `$locale`, `$theme`, and `$auroraFx` in `src/stores/uiStore.ts` stay synchronized with `document.documentElement` and `pig:preferences-change` events so all Astro islands (`SiteTaskbar`, `NightSky`, `ProfileHeroCard`, `ConstellationForceGraph`, `QuickPortalsCard`, `BlueskyMicroblogFeed`, `SiteFooter`, `Badge88x31`) react live in lockstep.

## 8. Étoile's Hub Bento Architecture (`index.astro`)

- **Single-screen 3-column desktop Bento layout** (`styles/hub-bento.css` + `styles/tokens/hubBento.css`, locked to `100dvh` with zero page scroll at `>= 75rem` via `fitViewport` on `BaseDesktopLayout.astro`, stacked naturally below `75rem`):
  - **Left (`ProfileHeroCard`)**: Pacifico rainbow `"Étoile"`, copyable `@porkyoot` and `pig.is` `Chip`s, `portrait-cutepose.png` + `SnoutButton` (`BOOP MY SNOUT!` / `BOOP MA TRUFFE !`), bilingual pronoun & identity `Chip`s, and FR/EN bio. Removed the duplicate `"Lance un sujet !"` (`IcebreakerGenerator`) widget.
  - **Center (`constellation.exe` — `ConstellationForceGraph` + `ConstellationCanvasStage` + `ConstellationListView`)**: Mounted with `client:only="react"` from the `constellation` Astro Content Collection (`src/content/constellation/links.json`).
    - 4 central hubs (`STREAMING`, `PERSO`, `GAMING`, `CRÉATIF`) seeded and centered around `(0, 0)` with `d3-force` `forceX`/`forceY` and `forceCollide`, rendered as **plump 5-pointed rounded stars** (no top specular glare) featuring centered 24x24 **MDI `Path2D` icons** (`src/lib/hubMdiIcons.ts`: `live_tv`, `person`, `sports_esports`, `brush`), with a large high-contrast hover toast rendered in the foreground (`onRenderFramePost`).
    - 14 outer satellites rendered as **plump 4-pointed stars** tinted with `brand.hex` (no top specular glare and no resting `@porkyoot` pill labels — platform name pill appears on hover only) with cached `Path2D` vector paths from `src/lib/brandIcons.ts` (`simple-icons` + local 24x24 fallbacks for `nintendoSwitch` and `minecraft`), plus luminous dashed secondary bridges and Discord clipboard copy toast.
    - Dynamic `zoomToFit` re-runs on `ResizeObserver` and `window.resize`, node hover freezes coordinates (`fx`/`fy`), and the titlebar `Graphe / Liste` toggle switches to a keyboard-accessible `SocialHaloButton` grid.
  - **Right (`microblog.exe` — `BlueskyMicroblogFeed`)**: Removed `QuickPortalsCard` (navigation already lives in `SiteTaskbar`) so the right column dedicates full height to the live Bluesky ATProto feed (`porkyoot.bsky.social`), pre-fetched at Astro SSG build time with static offline fallback, refreshed client-side (`client:visible`), and prioritizing original author posts ahead of reposts.

## 9. Official Reference Sheet (`ref/index.astro`) & 3D Neon Star Pedestal

- **Bilingual Reference Sheet inside `BaseDesktopLayout.astro`**: Replaced legacy `src/pages/ref.astro` + `src/layouts/PigRefBody.astro` with `src/pages/ref/index.astro` + `src/layouts/PigRefPage.astro` + `CharacterRefSheet`, driven live by `$locale` (`FR`/`EN`) and `$theme`.
- **Official 7-HEX character palette synchronized across tokens & UI**: `#F49EC5` (Body), `#C64976` (Snout), `#58D5E8` (Hair Base), `#267FD4` (Hair Gradient), `#75C960` (Reactive Scarf), `#FFC438` (Belly Star & Earring), `#A8F4FF` (Wing & Paw Glow), copyable via `ColorPaletteStars.exe` with toast confirmation.
- **Modular Ref Sheet Candy XP windows**:
  - `RefTurnaroundViewer.exe` (molecule wrapped by `WindowCard` in `CharacterRefSheet` to preserve Atomic Design `GF072`): 4 views (`Front`, `Profile / Side`, `Back`, `3/4 Smirk Pose`), `1x`/`1.5x`/`2x` zoom, and 7 toggleable numbered anatomical annotations.
  - `MarkingsAndAccessoriesCard`: dark gridded inspection stage (`1x`/`1.5x`/`2x`) detailing wing/ear/belly constellations, hand/paw glowing pads, golden star earring & tail ribbon/bell, and emotion-reactive green LED scarf.
  - `Expressions.exe` (`ExpressionsGridCard`): interactive 12-expression board with native `<dialog>` lightbox modal (keyboard-friendly prev/next/close).
  - `FanartCreditsCard`: bilingual fanart rules, copyable `@porkyoot` / `#EtoileArt` chips, configurable Booth link (`PUBLIC_BOOTH_AVATAR_URL`) for `AmaamaDaifukuDragons v1.0.3`, and DIY credit for Étoile (`@porkyoot`).
- **T-Pose-only 3D viewer on double neon star pedestal**: `Hub3DShowcase` defaults to `etoile5-tpose` (`public/models/Etoile5_TPose.glb`) with `showSwitcher = false` (no Minecraft toggle on `/ref/`), rendered atop a Three.js double-ring plump 5-pointed rounded neon star (`src/runtime/neonStarPedestal.ts` + `src/tokens/neonPedestalPalette.ts`) with cyan-to-lavender-to-pink vertex colors and additive glow halos (no circular floor disc cutoff).
- **Dynamic bounding-box framing & hover-pause (`src/runtime/threeCameraFit.ts`)**: Computes the real bounding box of the loaded GLB + pedestal and dynamically adjusts perspective camera distance and `OrbitControls` target to eliminate blank space across narrow/wide cards and mobile, pausing auto-rotation immediately on pointer hover.

## 10. Arcade & Gaming Corner (`gaming/index.astro`) & Sift Grass Pedestal

- **YAML-driven Gaming Content Collections (`src/content/gaming/*.yaml` + `src/config/contentSchemas.ts`)**: Split into `showcases.yaml`, `nintendo.yaml`, `profiles.yaml`, and `games.yaml` so Dream Address, Switch Friend Code, extensible handles, and streamed games are pure YAML data.
- **GPU-friendly `frameloop="demand"` 3D showcases**: Extended the existing `Hub3DShowcase` / `Showcase3DStage` / `Showcase3DScene` pipeline with `modelUrl` override, build-time missing-`.glb` detection (`resolveAvailableModelUrl`) + runtime `StageErrorBoundary` placeholder, `frameloop="demand"` with `invalidate()` on OrbitControls / auto-rotate / reset, and M3E MDI scene controls (`restart_alt`, `360`/`pause_circle`, `fullscreen`/`fullscreen_exit`), hydrated via `client:visible`.
- **The Sift Pink Grass Block Pedestal (`src/runtime/SiftGrassPedestal.tsx`)**: For `etoile-minecraft-lantern`, renders a crisp pixel-art 1:1 Minecraft voxel cube (`THREE.NearestFilter`, `generateMipmaps = false`) textured with official `Ashhh06/Sift-World` Dungeon 2 Sift pink grass block assets (`public/textures/sift/{sift_grass_top,sift_grass_side,sift_dirt}.png`), grounded with `ContactShadows` at `y = 0.002`.
- **Complementary Gaming modules**: Pastel Mint/Pink `NintendoSwitchConnectCard` (`#nintendo`) with copyable Friend Code & ACNH Dream Address, `GamingHandlesCard` (`gaming_profiles.exe`) combining `BrandIcon` + M3E MDI icons and playstyle chips, and `ArcadeStreamArchiveCard` driven by `games.yaml`.

## 11. Creative Workshop (`/creative/`) & Tech Lab (`/tech/`)

- **Creative Workshop (`src/pages/creative/index.astro`)**: YAML-driven `gumroad.yaml` & `artwork.yaml` collections powering `GumroadAssetGrid` (with category/`$0+` filters, WebM hover loop support, and glossy Gumroad CTA), `StorefrontPortalsCard` (4 official brand portals with contrast-safe circular icon pills + bilingual `"About the Tech"`), and `ArtGalleryShowcase` (filterable 2D grid + native `<dialog>` Lightbox).
- **Tech Lab & Science Radar (`src/pages/tech/index.astro`)**: 2x2 Bento grid driven by 5 YAML collections (`iot.yaml`, `homelab.yaml`, `projects.yaml`, `space_curations.yaml`, `youtube_radar.yaml`).
  - `IotHomelabCard` pairs an interactive ESP32 / Home Assistant sensor grid (with toggleable `Étoile Neon Sign: ON/OFF`) with a nested `solarized-dark` Docker terminal listing self-hosted containers without exposing IPs/ports.
  - `GithubCodeCard` & `YoutubeRadarCard` enrich YAML entries at Astro SSG build time (`src/runtime/techBuildEnrich.ts`) via GitHub public repos API and keyless YouTube oEmbed (`3.2s` timeout + silent YAML fallback).
  - Privacy-first YouTube playback renders zero `<iframe>` initially and mounts `youtube-nocookie.com` strictly on user click.

## 12. Setup & VR Command Center (`/setup/`)

- **CSV Synchronization Pipeline (`scripts/sync-setup-csv.mjs` + `pnpm run sync:setup`)**:
  - Parses all 19 rows of `.agents/refs/setup/setup.csv` into `src/content/setup/gear.json` validated by Zod (`setupGear` collection), classifying `colorCategory` (`white`, `pink-gold`, `black`, `grey`), `functionalCategory` (`compute-display`, `audio-stream`, `input-deco`), and semicolon-split `featuresList`.
  - Preserves manually calibrated `hotspot: { x, y }` coordinates across re-syncs and resolves local static images (`/images/setup/items/...` or `/setup/gear/<slug>.jpg` with `--download-images`) so zero visitor requests hit Amazon/AliExpress CDNs.
- **Interactive Day/Night Desk Explorer (`desk_view.exe`)**:
  - Reuses existing `SetupShowcase`, `SetupPhotoMap`, `SetupFilterBar`, `SetupSummaryTabs`, and `SetupDetailDialog` synchronized live with `$theme` (`setup-iso-day.webp` in light mode, `setup-iso-night.webp` with amber Étoile neon & pastel RGB in dark mode) and `$locale` (`FR`/`EN`), with 4 colorway filters (`All (19)`, `White`, `Pink & Gold`, `Black`, `Grey`).
- **VR Rig & Linux System Command Row**:
  - `VrStoryWindow` (`vr_story.exe`) showcases Bigscreen Beyond 1, 2× Valve Base Stations + Valve Index Controllers, Project Babble Mouth Tracker, and WayVR under Linux with M3E MDI icons.
  - `SystemEnvTerminal` (`system_env.sh`, `WindowCard variant="solarized-dark"`) displays `[etoile@caelestia ~]$ systeminfo` with cyan (`#2aa198`) ASCII star/snout art and CachyOS / Custom Hyprland + Caelestia Shell / Solarized Dark / WayVR / Pixel 10 Pro XL GrapheneOS specs.
