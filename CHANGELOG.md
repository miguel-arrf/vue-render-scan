# Changelog

## 0.2.0

- Show the latest component and duration after the first render. Removed the persistent status text and made the count opt-in.
- Choose fields and their order separately for the toolbar and highlight labels. Set the corner, idle timeout, highlight duration and accent color in Vue or Nuxt.
- Use `reset()` or `handle.reset()` to start a new measurement without reloading. Reports retain only timing data and component names for the latest `maxEvents` renders.
- Reuse highlights during rapid updates, clear stale positions on scroll or resize and remove the scanner on unmount. Stopping cancels queued paints and preserves the report.
- The default accent is green. Set `accentColor: '#25f4ee'` for the previous cyan. Existing `showOverlay` and `showToolbar` options still work.

## 0.1.2

- Linked the [demo and setup guide](https://scan.miguelferreira.tech/) from the README and npm homepage.

## 0.1.1 - 2026-07-19

- Fixed `enabled: false` so the Nuxt module does not add its client plugin.
- Removed scanner UI from the DOM whenever scanning is disabled.
- Fixed the generated Nuxt module declaration so `vueScan` is recognized in `nuxt.config.ts`.

## 0.1.0 - 2026-06-30

Initial public release.

- Added Vue 3 plugin for visualizing component redraws.
- Added Nuxt module via `vue-render-scan/nuxt`.
- Added runtime APIs: `scan`, `setOptions`, `getOptions`, `getStats`, `getReport`, and `onRender`.
- Added render detection tests for updates, filters, disabled mode, reports, and listeners.
