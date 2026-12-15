# Vue Render Scan

See which Vue components re-render and how long each update takes. The scanner outlines each updated component and shows its name and duration in a small toolbar.

[Try Vue Render Scan](https://scan.miguelferreira.tech/)

## Install

```sh
pnpm add -D vue-render-scan
```

## Vue

```ts
import { createApp } from 'vue'
import { VueScanPlugin } from 'vue-render-scan'
import App from './App.vue'

createApp(App)
  .use(VueScanPlugin, {
    enabled: import.meta.env.DEV,
    includeMounts: false
  })
  .mount('#app')
```

## Nuxt

```ts
export default defineNuxtConfig({
  modules: ['vue-render-scan/nuxt'],
  vueScan: {
    enabled: process.env.NODE_ENV !== 'production',
    includeMounts: false,
    threshold: 0
  }
})
```

## Configure the toolbar and highlights

The toolbar appears on the first tracked render. By default it shows only the component name and duration. Add `count` for a running total or `type` to distinguish mounts from updates. Fields appear in the order you specify.

Pass the same options to `VueScanPlugin`, the Nuxt `vueScan` config, or `scan(app, options)`.

```ts
const options = {
  toolbar: {
    fields: ['component', 'duration', 'count'],
    position: 'bottom-left',
    hideAfter: 2000
  },
  overlay: { fields: [], duration: 450 },
  accentColor: '#79f58b'
} as const
```

This example hides the toolbar after two seconds of inactivity and flashes an outline without a label. Set `showToolbar: false` to keep only highlights or `showOverlay: false` to keep only the toolbar. Turn both off to measure renders without drawing anything.

| Setting | Default | Effect |
| --- | --- | --- |
| `toolbar.fields` | `['component', 'duration']` | Choose from `component`, `duration`, `count` and `type`. Use `[]` to hide the toolbar. |
| `toolbar.position` | `'bottom-right'` | Also accepts `'bottom-left'`, `'top-right'` and `'top-left'`. |
| `toolbar.hideAfter` | `0` | Milliseconds since the last render. Zero keeps the toolbar visible. |
| `overlay.fields` | `['component']` | Same fields as the toolbar. Use `[]` to hide the label. |
| `overlay.duration` | `600` | Highlight lifetime in milliseconds. Zero disables highlights. |
| `accentColor` | `'#79f58b'` | CSS color for the outline, glow and duration text. |

## API

Install the scanner before mounting the app. Each handle belongs to one app. The standalone helpers use the most recently scanned app.

```ts
import { scan } from 'vue-render-scan'

const handle = scan(app, {
  enabled: import.meta.env.DEV,
  threshold: 1,
  ignore: [/RouterLink/],
  onRender(event) {
    console.log(event.componentName, event.type, event.duration)
  }
})

app.mount('#app')

// Change just the fields. All other toolbar settings stay in place.
handle.setOptions({ toolbar: { fields: ['component', 'count'] } })

// Start a fresh measurement, then inspect it after an interaction.
handle.reset()
```

`handle.getStats()` returns the session total and latest event. `handle.getReport()` groups recent events by component name, up to `maxEvents` across all components. Use `reset()` to clear both while keeping filters and listeners. `setOptions({ enabled: false })` pauses collection. `handle.stop()` ends tracking and removes the UI. Unmounting the app also stops tracking.

The session count includes every render that passes the filters, including mounts if enabled. A single Vue update can affect several components. Times below 0.1 ms display as `<0.1 ms`. Callbacks and reports keep the unrounded measurements.

## Development

```sh
npm test
npm run typecheck
npm run build
```

The test suite mounts real Vue apps in jsdom and verifies that component updates emit redraw events, respect filters, and update reports.

See [docs/development.md](docs/development.md) for the test fixture design, manual playground checks, and release flow.

## Releases

Releases are driven by git tags. Before tagging, update the changelog and bump the npm version locally:

```sh
# 1. Document the release manually.
$EDITOR CHANGELOG.md

# 2. Bump package.json and package-lock.json without creating a tag yet.
npm version patch --no-git-tag-version

# 3. Commit the changelog and version bump.
git add package.json package-lock.json CHANGELOG.md
git commit -m "chore(release): v0.1.1"

# 4. Tag the release commit with the exact package version.
git tag v0.1.1

# 5. Push the commit and tag.
git push origin main
git push origin main --tags
```

The release workflow verifies the tag matches the package version, runs tests, publishes to npm with provenance, and creates the GitHub release.

Before the first automated release, configure npm trusted publishing for this package with repository `miguel-arrf/vue-render-scan` and workflow `.github/workflows/release.yml`.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `enabled` | `true` in development | Turns scanning on or off. |
| `includeMounts` | `false` | Also show first mounts, not only updates. |
| `log` | `false` | Logs render events to the console. |
| `showToolbar` | `true` | Shows the floating status toolbar. |
| `showOverlay` | `true` | Flashes component bounds after redraws. |
| `threshold` | `0` | Minimum measured lifecycle duration in ms. |
| `maxEvents` | `250` | Maximum number of recent measurements included in the report. Set to zero for stats only. |
| `ignore` | `[]` | Component name filters to suppress. |
| `only` | `[]` | Component name filters to exclusively track. |
| `onRender` | `undefined` | Callback for every tracked event. |

## Notes

When the Nuxt module resolves `enabled: false`, it does not add the scanner's client plugin to the application build.

This package uses Vue lifecycle hooks through a global mixin. It reports component updates that Vue exposes through `beforeUpdate` and `updated`, then measures the elapsed wall-clock time around that component lifecycle pair. That is useful for finding noisy redraws, but it is not a replacement for Vue Devtools flamegraphs or browser performance traces.

Install this before the root component mounts. It is dev-only by default and should stay disabled in production unless you explicitly need field diagnostics.
