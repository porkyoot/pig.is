# 3D Models Integration Reference (`public/models/`)

## Available `.glb` Assets

Both models are stored under `public/models/` and tracked via Git LFS (`*.glb` in `.gitattributes`):

1. **`public/models/Etoile5_Cutepose.glb`** (`~4.3 MB`)
   - VRChat Cutepose 3D avatar with MToon 1.0 (`VRMC_materials_mtoon`) materials.
   - Recommended camera: `position: [-0.28, 0.56, 1.38]`, `fov: 34`, `near: 0.05`, `far: 25`.
   - `OrbitControls`: `target: [0, 0.33, 0]`, `enablePan: false`, `minDistance: 0.75`, `maxDistance: 2.6`, `minPolarAngle: Math.PI * 0.15`, `maxPolarAngle: Math.PI * 0.62`.
   - Lighting: `ambientLight` (`0.75`), key `directionalLight` at `[1.5, 2.5, 2.5]` (`1.5`), rim `directionalLight` at `[-1.5, 1.2, -1.5]` (`0.45`).
   - Hover motion: `Math.sin(elapsed * 1.8) * 0.018 + 0.02`.
   - Pastel pedestal disc: cylinder `[0.38, 0.42, 0.05, 48]` at `[0, -0.025, 0]` (`roughness: 0.55`, `metalness: 0.05`) + glowing ring `[0.34, 0.365, 48]` at `[0, 0.026, 0]`, `ContactShadows` (`opacity: 0.32`, `scale: 1.4`, `blur: 2.2`, `far: 1.2`).

2. **`public/models/Etoile_Minecraft_Lantern.glb`** (`~98 KB`)
   - Étoile Minecraft (CPM 2.1) static 3D model with Soul Lantern (exploratory pose, zero clipping across 5 angles).
   - Pivot centered for pedestal (`x = 0`, `z = 0`, feet at `y = 0`, dimensions `0.858 x 1.091 x 0.696 m`).
   - MToon 1.0 (`VRMC_materials_mtoon`) + sharp pixel-art textures (`THREE.NearestFilter` for `magFilter`/`minFilter`, `generateMipmaps = false`).
   - Dynamic Soul Lantern `pointLight` at `[0.25, 0.34, 0.28]` (`distance: 2.2`, `decay: 2`, flicker `1.45 + Math.sin(t * 5.2) * 0.12 + Math.sin(t * 8.7) * 0.06`).
   - Recommended camera: `position: [0.55, 0.72, 1.85]`, `fov: 34`, `near: 0.05`, `far: 25`.
   - `OrbitControls`: `target: [0, 0.52, 0]`, `enablePan: false`, `minDistance: 1.0`, `maxDistance: 3.2`, `minPolarAngle: Math.PI * 0.15`, `maxPolarAngle: Math.PI * 0.62`.
   - Lighting: `ambientLight` (`0.78`), key `directionalLight` at `[1.8, 2.8, 2.6]` (`1.45`), cool rim `directionalLight` at `[-1.8, 1.4, -1.6]` (`0.45`).
   - Hover motion: `Math.sin(elapsed * 1.7) * 0.02 + 0.02`.
   - Dark-slate soul pedestal disc: cylinder `[0.44, 0.48, 0.06, 48]` at `[0, -0.03, 0]` (`roughness: 0.68`, `metalness: 0.12`) + glowing cyan ring `[0.39, 0.42, 48]` at `[0, 0.031, 0]`, `ContactShadows` (`opacity: 0.38`, `scale: 1.6`, `blur: 2.0`, `far: 1.4`).

## Installation (pnpm)

When integrating the 3D viewer into the site, install the Three.js / R3F stack with `pnpm`:

```bash
pnpm add three @react-three/fiber @react-three/drei @pixiv/three-vrm-materials-mtoon
pnpm add -D @types/three
```

## Implementation Notes & Garde-fou Guardrails

- **MToon loader registration**: Pass a loader callback to `useGLTF(modelUrl, true, true, (loader) => { loader.register((parser) => new MToonMaterialLoaderPlugin(parser)); })`, set `obj.frustumCulled = false` on meshes, and call `mat.update(delta)` on every `MToonMaterial` inside `useFrame`.
- **Canvas renderer config**: Use `dpr={[1, 2]}` and `gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace }}` so MToon colors stay faithful.
- **Avoid AST duplication (`GF020`) & function length limits (`GF002`)**: Build a single shared parameterized pedestal viewer component (`PedestalViewer` + config presets for Cutepose vs. Minecraft Lantern) rather than two near-identical components, keeping every function `<= 50` effective lines.
- **Astro hydration (`ASTRO-CLIENT-LOAD-BUDGET`)**: Hydrate the 3D viewer React island with `client:visible` (never `client:load`).
- **Six-Domain styling (`GF060`)**: Style the outer container with Panda CSS semantic tokens (no inline `style={{...}}` on DOM elements), and respect `prefers-reduced-motion` by defaulting `motion` to `"static"` when reduced motion is enabled.
