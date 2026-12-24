# pig.is — Starry Candy Glass Hub

Personal Bento hub, interactive 3D avatar stage, artist reference kit, RSS/GitHub tech radar, and 23-item workstation & VR showcase for **Étoile** (`@porkyoot`), built with **Astro 7**, **React 19**, **Panda CSS**, **Material Design 3 Expressive (`@m3e/react`)**, **Three.js / React Three Fiber**, and **Cloudflare Workers**.

## Quick Content Editing Guide

Every dynamic section is driven by a small, self-documented YAML/JSON file so updates take seconds:

| What you want to edit                                                                                | File to edit                                                                                                                                                                                                                                                                 |
| :--------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tech RSS Feeds** (Anton Petrov, 2 Minute Papers, PBS Space Time, NASA, Home Assistant, ESPHome, …) | [`src/content/tech/rss_feeds.yaml`](./src/content/tech/rss_feeds.yaml)                                                                                                                                                                                                       |
| **Setup Desk & VR Gear** (names, specs, store links, images)                                         | [`content/data/setupCore.json`](./content/data/setupCore.json), [`content/data/setupMounts.json`](./content/data/setupMounts.json), [`content/data/setupPeripherals.json`](./content/data/setupPeripherals.json), [`content/data/setupVr.json`](./content/data/setupVr.json) |
| **Fastfetch Specs & Installed Flatpaks / Linux Software**                                            | [`src/content/setup/vr_system.yaml`](./src/content/setup/vr_system.yaml)                                                                                                                                                                                                     |
| **Gumroad Products & Creative Links**                                                                | [`src/content/creative/gumroad.yaml`](./src/content/creative/gumroad.yaml) & [`src/domain/creative.ts`](./src/domain/creative.ts)                                                                                                                                            |
| **Gaming Profiles & Switch / ACNH Passport Codes**                                                   | [`src/content/gaming/nintendo.yaml`](./src/content/gaming/nintendo.yaml), [`src/content/gaming/profiles.yaml`](./src/content/gaming/profiles.yaml), [`src/content/gaming/showcases.yaml`](./src/content/gaming/showcases.yaml)                                               |
| **Profile Bio, Bento Emoji Chips & Constellation Bubbles**                                           | [`src/config/hubProfile.ts`](./src/config/hubProfile.ts) & [`src/content/constellation/links.json`](./src/content/constellation/links.json)                                                                                                                                  |
| **Ref Sheet Fanart Rules, Booth Base Link & Constellations**                                         | [`src/config/refSheetCatalog.ts`](./src/config/refSheetCatalog.ts) & [`src/config/refExpressionsCatalog.ts`](./src/config/refExpressionsCatalog.ts)                                                                                                                          |

> **Design Philosophy — Functional Core, Imperative Shell**: Pure, total TypeScript domain modules and strict Six-Domain segregation keep editorial data, i18n dictionaries, build-time design tokens, static media, and React 19 interactive islands cleanly decoupled and algebraically verifiable.

## Highlights

- **Starry Candy Glass Design System**: Build-time zero-runtime Panda CSS recipes (`strictTokens: true`, `strictPropertyValues: true`) paired with Material Design 3 Expressive (`M3E`) tonal surfaces, separated **Spatial** vs **Effects** springs, and full Light/Dark + Cozy/Gremlin ambiance modes.
- **Zero-Endpoint Edge Locale Negotiation (`EN` / `FR`)**: Canonical locale-free URLs (`/`, `/ref/`, `/about/`) negotiate the visitor's preferred language at the Cloudflare Workers edge (`Cookie: pig-is-locale` -> RFC 9110 `Accept-Language` quality weights -> `"en"` fallback) while permanently redirecting legacy `/en/*` and `/fr/*` URLs (`301`) and syncing instant client-side switches via `useSyncExternalStore`.
- **Interactive MToon 3D Avatar Stage**: Real-time WebGL showcase powered by React Three Fiber and `@pixiv/three-vrm-materials-mtoon` featuring Étoile's VRChat cel-shaded avatar and pixel-art Minecraft lantern figure with `prefers-reduced-motion` reactivity.
- **Artist Reference Sheet (`/ref/`)**: Turnaround pose & detail zoom viewer, interactive 7-star character HEX palette with one-click clipboard copy, 6 body constellation zones, and fanart guidelines.
- **19-Item Bilingual Workstation Showcase (`/#setup`)**: Dual **Bento Grid** and **Interactive Day/Night Desk Photo Map** with 19 pinned hotspots, holographic RGB foil toggle, instant search/category/colorway filtering, and a native HTML5 `<dialog>` multi-angle gallery.
- **Defense-in-Depth Quality Gates**: Enforced locally via `lefthook` and in CI via `garde-fou` (`GF000`–`GF082`), strict TypeScript (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Vitest V8 LCOV coverage (`100%` line coverage, `>= 85%` gate), `fast-check` algebraic property tests, Stryker mutation testing (`>= 85%` gate), Storybook 11 visual parity, and Playwright E2E tests running against `wrangler dev`.

## Architecture

### Six-Domain Segregation

```mermaid
flowchart TD
  Edge["Cloudflare Worker Edge (src/worker.ts)"] -->|"Accept-Language & Cookie"| Pages["Astro 7 Static Routes (src/pages/)"]
  Contenus["Contenus (content/) — MDX Prose & Bilingual JSON Catalogs"] --> Catalog["Typed Catalog Bridge (src/config/siteCatalog.ts)"]
  Texte["Texte (locales/en.json, locales/fr.json) — Symmetric Plain-Text i18n"] --> I18n["Pure Translator (src/i18n/)"]
  Forme["Forme (styles/, panda.config.ts) — MD3 Tokens & Recipes"] --> Islands["Code (src/components/) — Atomic React 19 Islands"]
  Asset["Asset (public/) — Sanitized SVGs, WebP Gear & Git LFS .glb Models"] --> Islands
  Catalog --> Domain["Functional Core (src/domain/) — Pure Total Transformations"]
  I18n --> Islands
  Domain --> Islands
  Islands --> Pages
```

### Repository Layout

| Domain           | Directory / Entrypoint                                                                                   | Responsibility                                                                                                                     |
| :--------------- | :------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Code**         | [`src/domain/`](./src/domain), [`src/components/`](./src/components), [`src/worker.ts`](./src/worker.ts) | Pure domain logic, Atomic Design React 19 UI (`atoms -> molecules -> organisms`), Astro routing, and Cloudflare Worker edge entry  |
| **Forme**        | [`styles/`](./styles), [`panda.config.ts`](./panda.config.ts)                                            | MD3 semantic color tokens, Starry Candy Glass recipes, separated Spatial/Effects spring curves, and CSS brand icon masks           |
| **Texte**        | [`locales/en.json`](./locales/en.json), [`locales/fr.json`](./locales/fr.json)                           | 100% key-symmetric English and French plain-text UI dictionaries                                                                   |
| **Contenus**     | [`content/`](./content)                                                                                  | Bilingual editorial MDX pages (`about.mdx`) and structured JSON catalogs (identity, lore, character ref, and 19 workstation items) |
| **Asset**        | [`public/`](./public)                                                                                    | Sanitized brand SVGs, optimized WebP workstation photography, edge `_redirects`, and Git LFS `.glb` 3D character models            |
| **Verification** | [`tests/`](./tests), [`e2e/`](./e2e), [`garde-fou.toml`](./garde-fou.toml)                               | Unit, SSR, RTL component, `fast-check` property, Stryker mutation, Playwright E2E, and `garde-fou` architectural rules             |

## Getting Started

### Prerequisites

All toolchains (`node`, `pnpm`, `lefthook`, and `garde`) are reproducibly pinned in [`mise.toml`](./mise.toml), and binary 3D/reference assets are tracked with **Git LFS**.

```bash
git lfs install
mise install
mise exec -- lefthook install
mise exec -- pnpm install --frozen-lockfile
```

### Local Development

Use `pnpm` scripts directly (via `mise exec --`) or the reproducible [`Taskfile.yml`](./Taskfile.yml) workflows:

| Command                                                       | Description                                                                                  |
| :------------------------------------------------------------ | :------------------------------------------------------------------------------------------- |
| `mise exec -- pnpm run dev`                                   | Generate Panda CSS tokens and start the Astro dev server (`http://localhost:4321`)           |
| `mise exec -- pnpm run storybook`                             | Launch the Storybook 11 component workbench (`http://localhost:6006`)                        |
| `mise exec -- pnpm run build && mise exec -- pnpm run cf:dev` | Build static assets and preview the full Cloudflare Worker edge runtime locally via Wrangler |

## Verification & Quality Gates

Every pull request and push to `main` runs the full pipeline defined in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml):

```bash
# 1. Strict Astro + TypeScript typecheck
mise exec -- pnpm run typecheck

# 2. Unit, SSR, component, and fast-check property tests with V8 LCOV coverage (>= 85%)
mise exec -- pnpm run test

# 3. Production Astro build & static Storybook build
mise exec -- pnpm run build
mise exec -- pnpm run build-storybook

# 4. Stryker mutation testing (>= 85% mutation score, GF052)
mise exec -- pnpm exec stryker run

# 5. Playwright E2E browser & edge negotiation suite against Wrangler
mise exec -- pnpm run test:e2e

# 6. Full uncached Garde-fou architectural, accessibility, and security audit
mise exec -- garde check --no-cache --lcov coverage/lcov.info --mutants reports/mutation/mutation.json
```

## Deployment

Production deployments target **Cloudflare Workers with Static Assets** configured in [`wrangler.toml`](./wrangler.toml):

- **Manual deploy**: `mise exec -- pnpm run cf:deploy`
- **Automated CI/CD**: Pushing to `main` triggers the `deploy` job in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) after both `quality` and `e2e` gates succeed (enabled when repository variable `CF_DEPLOY_ENABLED=true` and secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` are configured).
