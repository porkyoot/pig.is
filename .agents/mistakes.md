# Mistakes & Lessons Learned (`pig.is`)

Post-mortem of mistakes made during the `@m3e/react` + `reapti` refactoring and visual sweep, with root causes and rules to avoid repeating them.

## 1. Styling `@m3e/react` Shadow DOM Hosts Directly (Nested Box Bug)

- **Mistake**: Applied Panda CSS box styles (`padding`, `border`, `backgroundColor`, `borderRadius`, `boxShadow`) directly onto `<M3eChip>`, `<M3eBadge>`, `<M3eCard>`, and `<M3eNavItem>` host elements, or wrapped `<M3eBadge>` in a recipe-styled `<button>`.
- **Symptom**: Components rendered with a "weird nested look" — a shadow-DOM pill/card/indicator visually trapped inside a second padded, bordered outer box (double chips, double badges, floating titlebars in `WindowCard`, blue active ovals nested inside pink circles in `CandyXpTaskbar`).
- **Root cause**: Lit/M3E Web Components paint their own surface, padding, and borders inside Shadow DOM; styling the host element paints a second outer container around the shadow tree.
- **Rule**: Never put visual box chrome (`padding`, `border`, `background`) on M3E host elements. Style `@m3e/react` primitives exclusively via their documented `--m3e-*` CSS custom properties (`--m3e-chip-container-shape`, `--m3e-badge-container-color`, `--m3e-card-padding`, `--m3e-nav-item-active-indicator-color`). Keep interactive `<button>` wrappers visually inert (`padding: 0; border: none; background: transparent`).

## 2. Placing Decorators Inside `<M3eButton>`'s Label Slot (Vertical Clipping)

- **Mistake**: Rendered `<ShapeDecorator>` and `<FancyBorder>` as children _inside_ `<Button>` for `IconButton` and `SocialHaloButton`.
- **Symptom**: `48px` and `64px` cookie shapes were clipped vertically to a `14px`–`40px` horizontal strip inside `<m3e-button>`.
- **Root cause**: `<m3e-button>` enforces a fixed height and `overflow: hidden` on its shadow `.label` container (`--m3e-button-small-container-height` and `--m3e-button-small-label-text-line-height`).
- **Rule**: Decorators wrap components from the _outside_ (`<ShapeDecorator><Button ... /></ShapeDecorator>`). Always verify exact `@m3e/web` token names in `node_modules/@m3e/web/dist/src/*/*.d.ts` before guessing (for example, the real tokens are `--m3e-chip-container-shape` and `--m3e-button-small-leading-space`, not `--m3e-chip-shape` or `--m3e-button-padding-start`).

## 3. Circular `FancyBorder` on Non-Circular `ShapeDecorator`

- **Mistake**: Wrapped scalloped `M3eShape` shapes (`12-sided-cookie`, `sunny`) in `<FancyBorder radius="full">`.
- **Symptom**: A circular ring cut across the scallops instead of following the shape outline, and `SocialHaloButton` lost its diagonal inner gradient fill when switching to `--m3e-shape-container-color`.
- **Root cause**: `FancyBorder` masks a CSS `border-radius` rectangle/circle, not an arbitrary polygon, and `--m3e-shape-container-color` only accepts a solid color.
- **Rule**: Build shaped borders and gradient fills by layering `<M3eShape name={name}>` elements (outer `<M3eShape>` clipping the animated gradient ring + inset inner `<M3eShape>` clipping the inner gradient fill).

## 4. Hover & Pressed Morph Artifacts on Custom-Styled `M3eButton`

- **Mistake**: Styled `SnoutButton` and the `CandyXpTaskbar` Vista orb on top of `<Button variant="candy">` (`M3eButton variant="filled"`) without overriding M3E hover/press tokens.
- **Symptom**: On `:hover`, `M3eButton` rendered a misshapen rectangular/nested hover overlay and tinted the Vista orb icon dark pink.
- **Root cause**: `M3eButton` injects its own hover state layer (`--m3e-text-button-hover-container-color`), hover icon color (`--m3e-text-button-hover-icon-color`), and pressed corner morph (`--m3e-button-small-shape-pressed-morph`).
- **Rule**: For custom glossy buttons backed by `M3eButton`, use `variant="text"` with transparent hover/focus container tokens, `currentColor` hover icon tokens, locked `full` round/pressed-morph radii, and always test `:hover` states in Playwright.

## 5. Creating Unrequested One-Off Wrapper Components

- **Mistake**: Kept `CopyShortPill`, `LiveClockBadge`, and `LocaleSwitcher` as separate molecule files when asked to replace them with `Chip` and `Switch`.
- **Symptom**: Unnecessary single-use wrappers cluttered `src/components/molecules/`.
- **Root cause**: Treated refactoring prompts as "rewrite the internals of the existing file" instead of "delete the one-off component and extend the base primitive".
- **Rule**: When a component's entire job is a thin preset of a base atom (`Chip`, `Switch`), delete the one-off file and add the minimal reusable capability (`transitionHandleContent` on `Switch`) directly to the base atom.

## 6. Layout & Alignment Oversights Caught Only Visually

- **`Switch` size drift**: Standard `M3eSwitch` rendered at `38px` while fancy `Switch` rendered at `48px` until `.pig-switch--{medium,large}` synchronized `--m3e-switch-track-*` and `--m3e-switch-*-handle-*`.
- **`SetupLegendItem` border misalignment**: `FancyBorder` used `radius="extraLarge"` at `100%` width while `M3eCard` defaulted to `0.75rem` corners and content width; fixed by enforcing `--m3e-card-shape: var(--radii-extraLarge)` and `inline-size: 100%` on `.pig-card`.
- **`CandyXpTaskbar` orientation, pill height, separators, and vertical tray**:
  - Initially used vertical `M3eNavRail` in horizontal mode (creating a `292px`-tall bar) and default compact `M3eNavBar` (stacking labels _below_ icons instead of beside them horizontally). Fixed by using `<M3eNavBar mode="expanded">` for horizontal inline expansion and `<M3eNavRail>` for vertical mode.
  - Vertical hover pill initially matched full entry height (`~3rem`) instead of the `2.25rem` active indicator height; fixed by locking both to `2.25rem` and centering via `top: 50%; translateY(-50%)`.
  - Separators were faint and misaligned at the top edge until given `align-self: center` and etched pastel-ridge gradients; vertical status tray overflowed the `4rem` rail until constrained to `inline-size: 100%` with compact badge/clock sizing.
- **3D model framing**: Initial `Showcase3DStage` camera was too close (clipping wings/shadow); pulling camera `z` back to `2.1`/`2.55` framed the full avatar and `ContactShadows`.

## 7. WCAG Icon Contrast Oversights

- **Mistake**: Used light/white ink (`onPrimary` / `onTertiary`) on bright pastel gradients (`candy`, `mint`, `sunset`, `aurora`), bright pastel XP green (`#68cc5e`), and dimmed snout nostrils (`opacity: 0.45`).
- **Symptom**: Contrast ratios dropped below `2.0:1`, failing WCAG 2.2 AA (`>= 3:1` UI / `>= 4.5:1` text).
- **Rule**: Always compute numeric WCAG luminance contrast against the _lightest_ gradient stop behind an icon (or darkest stop for light ink), and assign dedicated high-contrast ink tokens (`--candy-gradient-ink: #241b35`, darkened emerald XP start stops, full-opacity `onPrimaryContainer` nostrils).

## 8. TypeScript, Three.js, & `garde-fou` Pitfalls

- **`useGLTF` vs `useLoader(GLTFLoader, ...)`**: `@react-three/drei`'s `useGLTF` pulls `GLTFParser` from `three-stdlib`, conflicting with `@pixiv/three-vrm-materials-mtoon`'s `@types/three` `GLTFParser`. Using `useLoader(GLTFLoader, ...)` from `three/examples/jsm/loaders/GLTFLoader.js` keeps types 100% compatible without casts.
- **Anonymous 3-tuples (`GF073`)**: Three.js `[number, number, number]` config types trip `max_tuple_arity = 2`; model 3D coordinates as a named `Vec3` struct (`{ x, y, z }`) and convert via `toVector3`.
- **Single-implementation types with callbacks (`GF075`)**: Exporting or declaring a `Props` type containing callback properties for a single component triggers `GF075`. Inline component prop types on the function parameter and keep helper context structs pure data DTOs (passing callbacks as separate arguments).
- **Dead exports (`GF021`) & file/function limits (`GF001`, `GF002`)**: Only `export` symbols consumed outside the file, keep every component/helper `<= 50` effective lines, and keep every CSS/TS file `<= 250` lines (never leave raw `px` or raw `z-index: 2` outside token files, `GF061`).
- **Visual verification is mandatory**: Typechecks, unit tests, and `garde check` cannot catch shadow-DOM double boxes, hover morph glitches, separator drift, or clipped shapes. Always run a Playwright screenshot sweep covering idle AND `:hover` states and inspect the rendered PNGs directly.

## 9. Hub Bento, Hydration & Visual Sweep Pitfalls

- **Duplicating existing shell components**: Creating `VerticalCandySidebar`, `TaskbarClock`, `CosmicBackground`, and `IcebreakerGenerator` duplicated `SiteTaskbar`/`CandyXpTaskbar`, `NightSky`/`NightSkyBackground`, and the removed topic roller. Rule: always audit `src/components/` and `src/layouts/` first and extend the canonical component (`startFrameless` on `CandyXpTaskbar`, `syncTheme` on `NightSky`) instead of adding parallel shells.
- **`useSyncExternalStore` hydration clobbering dark theme & locale**: `usePreferences` previously stamped its SSR server snapshot (`en:light:cozy`) onto `document.documentElement` inside `useEffect`, setting `data-prefs-ready="true"` before client negotiation ran and forcing dark-mode pages back to light English. Rule: negotiate from `localStorage` + `document.documentElement.dataset` first whenever `prefsReady !== "true"`, and never overwrite anti-FOUC inline attributes with an unhydrated SSR default.
- **`NightSky` initial flash & full-page light background band**: Initializing `NightSky` to `"night"` before reading `document.documentElement.dataset.theme` caused light-mode loads to animate from dark to dawn and left a dark band below `100vh` in full-page screenshots. Rule: read `document.documentElement.dataset.theme` synchronously for the initial `SkyMode` when `syncTheme` is true, and mirror `[data-theme="light"] .night-sky__root[data-sync-theme="true"]` in CSS.
- **Mobile `M3eNavBar` horizontal clipping (`390px`)**: Hiding `.candy-xp-taskbar__inlineLabel` alone was insufficient because `<m3e-nav-bar>` kept wide default shadow leading/trailing item spacing. Rule: override `--m3e-nav-bar-horizontal-nav-item-leading-space`, `--m3e-nav-bar-horizontal-nav-item-trailing-space`, and `--m3e-nav-item-spacing` at `< 48rem` and verify `390px` renders in Playwright.
- **Bluesky `getAuthorFeed` reposts drowning out author posts**: `filter=posts_no_replies` still returns reposts (`item.reason` present). Rule: fetch `limit=12` and sort authored posts (`reason === undefined && authorHandle === BLUESKY_ACTOR`) before reposts when slicing to 4.
- **Biome choking on huge `.agents/refs/` snapshots**: `.agents/refs/etoile/Etoile5_RefSheet.html` (`7.8 MiB`) exceeded Biome's 1 MiB file limit and broke `garde check`. Rule: exclude `!**/.agents/refs` in `biome.json`.
