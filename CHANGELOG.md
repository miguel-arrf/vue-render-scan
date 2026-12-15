# Changelog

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
