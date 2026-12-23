# Changelog

## [1.4.11] - 2026-12-23

### Removed
- Remove unused resizable UI scaffold and react-resizable-panels dependency. No application imports the scaffold; the DXF viewer uses its existing independent layout. This avoids an unnecessary v3-to-v4 migration proposed by PR #64.

- Remove also-unused streamdown dependency, the sole dependency path to the parse5 HIGH advisory (GHSA-wp8c-jm64-5g84). Tracked source has no streamdown imports.

### Upgrade Notes
- No active UI behavior, DXF processing, deployment settings or runtime data changes.


## [1.4.10] - 2026-12-17

### Fixed
- Update active development-server Vite 7.3.7 to 7.3.8 for GHSA-p4f5-76q4-ffq7 (network-exposed dev-server code injection); the configured dev server uses host: true. Static production exploitability is not claimed.
- Pin Babel tooling semver 6.3.1 to compatible 6.3.2 for GHSA-rfgr-cjwv-66j6.

### Added
- Real Vite virtual-module injection parsing/canary regression and Babel-resolved semver long-input/compatible-range checks, executed in both CI workflows.

### Validation
- Frozen scripts-disabled install, TypeScript check, ten real-parser worker tests, tooling security checks, production build and full/production audits (zero findings). No separate lint script exists; TypeScript is the available static validation.
- Both new exact versions meet the seven-day publication gate; no age exception or other transitive upgrades. Vite regression fails on baseline 7.3.7.

### Upgrade Notes
- None. No deployment configuration, runtime data, or application source changes.

## [1.4.9] - 2026-12-13

### Added
- Real-parser worker regression test for successive drawing isolation: layers, entity counts and bounds reset, including reversed line endpoints and a final empty drawing.

### Validation
- Frozen install with scripts disabled, TypeScript check, ten real-parser integration tests, production build and full/production security audits. No separate lint script exists.
- No dependency or runtime source changes; seven-day dependency age gate is not applicable.

### Upgrade Notes
- None. Test-only maintenance.

## [1.4.8] - 2026-12-03

### Changed
- Update active React TypeScript definitions to @types/react 19.3.3 and resolved csstype 3.2.4; both exact versions satisfy the seven-day publication gate.

### Validation
- Frozen install with lifecycle scripts disabled, TypeScript check, nine real-parser worker tests, production build and full/production audits.
- Browser JavaScript/CSS assets are byte-identical to baseline; no runtime dependency changes. No separate lint script exists; TypeScript check is the available static validation, not a claimed lint run.

### Upgrade Notes
- None. Development-only type definitions; no application behavior change intended.

## [1.4.7] - 2026-12-01

### Changed
- Update Tailwind CSS and its Vite plugin to 4.3.5.
- Pin compatible Tailwind node-tooling dependencies enhanced-resolve 5.27.0 and source-map-js 1.2.4 so all new/upgraded exact versions satisfy the seven-day publication gate.

### Validation
- Frozen install, TypeScript, nine real-parser worker tests, production build and full/production audits.

### Upgrade Notes
- None. Scoped transitive pins should be re-evaluated in future maintenance.

## [1.4.6] - 2026-11-30

### Added
- Real-parser worker integration coverage for closed survey polylines, combined line/circle layer counts and extents, and error-message recovery on the next drawing.

### Validation
- Nine worker tests, TypeScript check and production build; no runtime or dependency graph changes.

### Upgrade Notes
- None.

## [1.4.5] - 2026-11-23

### Changed
- Remove unused Tailwind typography tooling and its transitive selector parser (GHSA-rj75-hqrm-r3gf). The application does not load this plugin; the advisory concerns parsing untrusted selectors, not the DXF runtime.

### Validation
- Real DXF worker integration tests, typecheck and production build; compare browser assets with the unchanged baseline.

### Upgrade Notes
- None.

## [1.4.4] - 2026-11-18

### Fixed
- Preserve DXF layers named `__proto__`, `constructor` or `toString` without inherited object-key collisions.
- Align README current-version metadata with the package.

### Added
- Real-parser worker regression cases for all three reserved layer names.

### Upgrade Notes
- None.

## [1.4.3] - 2026-11-15

### Fixed
- Normalize parsed circle centers and radii for rendering and correct drawing extents.

### Added
- Exercise the real DXF parser worker message protocol, geometry bounds, layers and empty drawings in CI.

### Upgrade Notes
- None.

## [1.4.2] - 2026-11-11

### Changed
- Host preview imagery locally and remove unnecessary external asset dependencies.

### Upgrade Notes
- None.



## [1.4.1] - 2026-11-01

### Fixed
- Refresh compatible dependencies and the committed pnpm lockfile.
- Run reproducible pnpm installs and project checks in CI on Node.js 24.
- Use the available pnpm setup action and frozen installs in Pages deployment.

### Upgrade Notes
None.

## Upgrade Notes convention

For each release entry, include an **Upgrade Notes** line:
- `Upgrade Notes: None` if no migration/breaking changes are required
- otherwise include concrete migration/compatibility instructions


All notable changes to this project are documented in this file.

## [1.4.0] - 2026-05-31

### Changed
- **Renderer: SVG → HTML5 2D Canvas** (`DxfCanvas.tsx`). The SVG-based
  renderer has been replaced with a `<canvas>` + 2D Context API renderer.
  - Zero DOM nodes for geometry — one `beginPath`/`stroke` call per layer.
  - Eliminates browser layout thrashing on pan/zoom for large drawings.
  - All entity types supported: `LINE`, `LWPOLYLINE`, `POLYLINE`, `CIRCLE`,
    `ARC`, `ELLIPSE`, `SPLINE`, `POINT`.
  - ARC angles are correctly handled for DXF's counter-clockwise convention
    under a Y-flip coordinate system.
  - Measure overlay and snap indicator are drawn directly on the canvas.

### Added
- **Zoom-to-cursor** (`onWheel`): mouse-wheel zoom is now anchored to the
  exact cursor position. The world point under the cursor stays fixed as
  the scale changes — standard CAD/GIS behaviour.
- **Live snap indicator**: while hovering in `measure` or `inspect` mode,
  a cyan crosshair + circle is drawn on the canvas at the nearest snap
  point (endpoint, centre, vertex). The status bar shows `⊕ snap` when
  a snap is active.
- `snapIndicator` state drives a screen-space overlay drawn after the
  world transform is restored, so the indicator is always a fixed pixel
  size regardless of zoom level.

Upgrade Notes: None


## [1.3.0] - 2026-05-18

### Added
- **Web Worker for DXF parsing** (`src/workers/dxfParser.worker.ts`). The full parse pipeline (string parsing, layer extraction, bounds computation) now runs in a dedicated worker thread, keeping the main UI thread responsive for large files (50 MB+).
- Worker is automatically terminated if a new file is dropped before the previous parse completes, preventing stale results.
- `reset()` in `useDxfParser` now also terminates any in-flight worker.

### Changed
- `useDxfParser` hook refactored to use the new worker via Vite's `?worker` import syntax. The public API (`parseFile`, `reset`, `dxfData`, `loading`, `error`) is unchanged.

Upgrade Notes: None

## [1.2.1] - 2026-04-04

### Added
- Toolbar `Reset view` action to quickly fit the current drawing back into view.

### Changed
- Resetting the view now also clears active measurement points and entity inspection selection.

## [1.2.0] - 2026-03-23

### Added
- **Performance / rendering**
  - Layer-path batching to reduce SVG node count.
  - `Fast` mode toggle for heavy drawings.
  - Polyline sampling in fast mode for very dense geometries.
- **CAD UX tools**
  - Tool modes: `Pan`, `Inspect`, `Measure`.
  - Entity inspector panel (type, layer, handle, basic metadata).
  - 2-point distance measurement with endpoint snapping.
  - Saved views (3 slots: save/load).
- **Layer workflow improvements**
  - Layer search/filter.
  - Layer isolate action.
  - Layer lock/unlock state.
  - Clear isolation shortcut.

### Changed
- Toolbar extended with performance + CAD interaction controls.
- Status bar now reflects active tool / fast-mode state.

## [1.1.0] - 2026-03-02

### Added
- Light/Dark theme toggle in the toolbar.
- Persisted theme preference via local storage.
- Theme-aware contrast handling in DXF canvas (black/white line remap for readability).

### Documentation
- README updated with light mode + contrast behavior.

## [1.0.0] - 2026-03-02

### Initial
- Browser-based DXF viewer.
- Layer inspector with visibility controls.
- SVG rendering pipeline for core DXF entities.
- Pan/zoom and fit-to-view controls.

## [0.0.1] - 2026-03-01

### Added
- Documented GitHub Actions workflows in README.

### Changed
- Browser page title updated to `DFX Viewer`.
- Added SEO/social metadata in `client/index.html`:
  - standard meta description/keywords/robots/author
  - Open Graph tags
  - Twitter card tags

## [0.0.0] - 2026-02-22

### Initial
- Initial project bootstrap.
- First working DXF viewer foundation (pre-release baseline).

## 2026-04-29

- Added basic GitHub Actions CI workflow (`.github/workflows/basic-ci.yml`).
- Maintenance: closed stale dependency PR queue for cleaner triage (where applicable).
