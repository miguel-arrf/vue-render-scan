import type {
  VueScanComponentFilter,
  VueScanOptions,
  VueScanRenderEvent,
  VueScanResolvedOptions
} from './types'

const isProduction = typeof process !== 'undefined' && process.env.NODE_ENV === 'production'

export const defaultOptions: VueScanResolvedOptions = {
  accentColor: '#79f58b',
  toolbar: { fields: ['component', 'duration'], position: 'bottom-right', hideAfter: 0 },
  overlay: { fields: ['component'], duration: 600 },
  enabled: !isProduction,
  includeMounts: false,
  log: false,
  showToolbar: true,
  showOverlay: true,
  threshold: 0,
  maxEvents: 250,
  ignore: [],
  only: []
}

export function resolveOptions(options: VueScanOptions = {}): VueScanResolvedOptions {
  return mergeOptions(defaultOptions, options)
}

export function mergeOptions(
  current: VueScanResolvedOptions,
  next: VueScanOptions
): VueScanResolvedOptions {
  const toolbar = next.toolbar
  const overlay = next.overlay
  return {
    ...current,
    ...next,
    accentColor: next.accentColor ?? current.accentColor,
    toolbar: {
      fields: [...new Set(toolbar?.fields ?? current.toolbar.fields)],
      position: toolbar?.position ?? current.toolbar.position,
      hideAfter: nonNegative(toolbar?.hideAfter, current.toolbar.hideAfter)
    },
    overlay: {
      fields: [...new Set(overlay?.fields ?? current.overlay.fields)],
      duration: nonNegative(overlay?.duration, current.overlay.duration)
    },
    maxEvents: Math.floor(nonNegative(next.maxEvents, current.maxEvents)),
    ignore: next.ignore ?? current.ignore,
    only: next.only ?? current.only
  }
}

function nonNegative(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) ? Math.max(0, value) : fallback
}

export function shouldTrackEvent(
  event: VueScanRenderEvent,
  options: VueScanResolvedOptions
): boolean {
  if (!options.enabled) return false
  if (event.type === 'mount' && !options.includeMounts) return false
  if (event.duration < options.threshold) return false
  if (options.only.length > 0 && !options.only.some((filter) => matchesFilter(filter, event))) {
    return false
  }

  return !options.ignore.some((filter) => matchesFilter(filter, event))
}

function matchesFilter(filter: VueScanComponentFilter, event: VueScanRenderEvent): boolean {
  if (typeof filter === 'string') {
    return event.componentName === filter
  }

  if (filter instanceof RegExp) {
    return filter.test(event.componentName)
  }

  return filter(event)
}
