import type { App, ComponentInternalInstance } from 'vue'

export type VueScanUpdateType = 'mount' | 'update'

export type VueScanComponentFilter = string | RegExp | ((event: VueScanRenderEvent) => boolean)

export interface VueScanRenderEvent {
  app: App
  componentName: string
  count: number
  duration: number
  element: Element | null
  instance: ComponentInternalInstance
  timestamp: number
  type: VueScanUpdateType
}

export type VueScanField = 'component' | 'duration' | 'count' | 'type'
export type VueScanPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface VueScanToolbarOptions {
  /** Fields in display order. An empty list hides the toolbar. */
  fields?: readonly VueScanField[]
  position?: VueScanPosition
  /** Idle timeout in milliseconds. Use 0 to keep the toolbar visible. */
  hideAfter?: number
}

export interface VueScanOverlayOptions {
  /** Use [] for just the outline. */
  fields?: readonly VueScanField[]
  /** Highlight lifetime in milliseconds. */
  duration?: number
}

export interface VueScanOptions {
  accentColor?: string
  toolbar?: VueScanToolbarOptions
  overlay?: VueScanOverlayOptions
  enabled?: boolean
  includeMounts?: boolean
  log?: boolean
  showToolbar?: boolean
  showOverlay?: boolean
  threshold?: number
  maxEvents?: number
  ignore?: VueScanComponentFilter[]
  only?: VueScanComponentFilter[]
  onRender?: (event: VueScanRenderEvent) => void
}

export interface VueScanResolvedOptions {
  accentColor: string
  toolbar: Required<VueScanToolbarOptions>
  overlay: Required<VueScanOverlayOptions>
  enabled: boolean
  includeMounts: boolean
  log: boolean
  showToolbar: boolean
  showOverlay: boolean
  threshold: number
  maxEvents: number
  ignore: VueScanComponentFilter[]
  only: VueScanComponentFilter[]
  onRender?: (event: VueScanRenderEvent) => void
}

export interface VueScanStats {
  enabled: boolean
  eventCount: number
  lastEvent: VueScanRenderEvent | null
}

export interface VueScanReportEntry {
  componentName: string
  count: number
  totalDuration: number
  maxDuration: number
  averageDuration: number
  lastType: VueScanUpdateType
  lastTimestamp: number
}

export interface VueScanHandle {
  getOptions: () => VueScanResolvedOptions
  getReport: () => VueScanReportEntry[]
  getStats: () => VueScanStats
  onRender: (
    filter: VueScanComponentFilter,
    callback: (event: VueScanRenderEvent) => void
  ) => () => void
  setOptions: (options: VueScanOptions) => void
  reset: () => void
  stop: () => void
}
