import type {
  VueScanField,
  VueScanRenderEvent,
  VueScanResolvedOptions,
  VueScanStats
} from './types'
import { isInspectableElement } from './dom'

export interface VueScanOverlay {
  clear: () => void
  destroy: () => void
  flash: (event: VueScanRenderEvent, options: VueScanResolvedOptions) => void
  updateToolbar: (stats: VueScanStats, options: VueScanResolvedOptions) => void
}

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

function format(field: VueScanField, event: VueScanRenderEvent) {
  switch (field) {
    case 'component':
      return event.componentName
    case 'type':
      return event.type
    case 'count':
      return `${event.count} ${event.count === 1 ? 'render' : 'renders'}`
    case 'duration':
      return event.duration < 0.1 ? '<0.1 ms' : `${event.duration.toFixed(1)} ms`
  }
}

// Reuse field elements on the hot path. Component names are always plain text.
function renderFields(
  target: HTMLElement,
  fields: readonly VueScanField[],
  event: VueScanRenderEvent
) {
  while (target.childElementCount > fields.length) target.lastElementChild!.remove()
  fields.forEach((field, index) => {
    let span = target.children[index] as HTMLElement | undefined
    if (!span) {
      span = document.createElement('span')
      target.appendChild(span)
    }
    if (span.dataset.field !== field) {
      span.dataset.field = field
      span.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap'
      if (field !== 'component') span.style.flexShrink = '0'
      if (field === 'duration') span.style.color = 'var(--vrs-accent)'
      if (field === 'count' || field === 'type') span.style.color = '#b6beb7'
    }
    const value = (index ? ' ' : '') + format(field, event)
    if (span.textContent !== value) span.textContent = value
  })
}

export function createOverlay(): VueScanOverlay {
  if (typeof document === 'undefined') {
    return { clear() {}, destroy() {}, flash() {}, updateToolbar() {} }
  }

  const root = document.createElement('div')
  root.id = 'vue-render-scan-root'
  root.setAttribute('aria-hidden', 'true')
  root.style.cssText =
    'pointer-events:none;position:fixed;inset:0;z-index:2147483647;overflow:hidden'

  const toolbar = document.createElement('div')
  toolbar.dataset.vueScan = 'toolbar'
  toolbar.style.cssText = `
    box-sizing:border-box;position:absolute;display:none;align-items:center;
    max-width:calc(100% - 24px);gap:12px;padding:8px 11px;
    border:1px solid rgba(255,255,255,.13);border-radius:8px;
    background:rgba(20,22,20,.96);color:#f4f6f4;box-shadow:0 4px 16px rgba(0,0,0,.2);
    font:500 12px/1.35 ${mono};font-variant-numeric:tabular-nums;direction:ltr`
  root.appendChild(toolbar)

  let hideTimer: number | undefined
  const boxes = new Map<Element, { box: HTMLElement; timer: number; animation?: Animation }>()

  function mount() {
    if (!root.isConnected) document.documentElement.appendChild(root)
  }

  function removeBox(element: Element) {
    const entry = boxes.get(element)
    if (!entry) return
    window.clearTimeout(entry.timer)
    entry.animation?.cancel()
    entry.box.remove()
    boxes.delete(element)
    if (!boxes.size) {
      window.removeEventListener('scroll', clear, true)
      window.removeEventListener('resize', clear)
    }
  }

  function clear() {
    for (const element of boxes.keys()) removeBox(element)
  }

  function destroy() {
    window.clearTimeout(hideTimer)
    clear()
    toolbar.replaceChildren()
    toolbar.style.display = 'none'
    root.remove()
  }

  function flash(event: VueScanRenderEvent, options: VueScanResolvedOptions) {
    const element = event.element
    const { fields, duration } = options.overlay
    if (!options.enabled || !options.showOverlay || !duration || !isInspectableElement(element))
      return
    if (!element.isConnected) return

    const rect = element.getBoundingClientRect()
    if (
      !rect.width ||
      !rect.height ||
      rect.bottom <= 0 ||
      rect.right <= 0 ||
      rect.left >= window.innerWidth ||
      rect.top >= window.innerHeight
    )
      return

    mount()
    const previous = boxes.get(element)
    const box = previous?.box ?? document.createElement('div')
    if (previous) {
      window.clearTimeout(previous.timer)
      previous.animation?.cancel()
    } else {
      box.dataset.vueScan = 'highlight'
      box.style.cssText = `
        position:absolute;box-sizing:border-box;border:2px solid;border-radius:6px;
        background:color-mix(in srgb, var(--vrs-accent) 12%, transparent);
        box-shadow:0 0 22px color-mix(in srgb, var(--vrs-accent) 35%, transparent)`
      root.appendChild(box)
    }
    Object.assign(box.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      borderColor: options.accentColor
    })

    if (fields.length) {
      const label = (box.firstElementChild as HTMLElement | null) ?? document.createElement('div')
      if (!label.parentNode) {
        label.dataset.vueScan = 'label'
        label.style.cssText = `
          box-sizing:border-box;position:fixed;display:flex;gap:8px;white-space:nowrap;
          padding:3px 6px;border-radius:5px;
          font:500 11px/1.4 ${mono};color:#f0f8f1;background:#0b100c;direction:ltr`
        box.appendChild(label)
      }
      // Anchor to the nearer side to keep labels for edge controls on screen.
      const alignRight = rect.left > window.innerWidth / 2
      const offset = Math.max(6, alignRight ? window.innerWidth - rect.right : rect.left)
      label.style.maxWidth = `${Math.min(280, window.innerWidth - offset - 6)}px`
      label.style.left = alignRight ? 'auto' : `${offset}px`
      label.style.right = alignRight ? `${offset}px` : 'auto'
      label.style.top = `${rect.top >= 28 ? rect.top - 25 : Math.max(4, Math.min(rect.bottom + 4, window.innerHeight - 26))}px`
      renderFields(label, fields, event)
    } else {
      box.replaceChildren()
    }

    if (!boxes.size) {
      window.addEventListener('scroll', clear, { capture: true, passive: true })
      window.addEventListener('resize', clear)
    }
    const animation = box.animate?.(
      [{ opacity: 1 }, { opacity: 1, offset: 0.28 }, { opacity: 0 }],
      {
        duration,
        fill: 'forwards'
      }
    )
    const timer = window.setTimeout(() => removeBox(element), duration)
    boxes.set(element, { box, timer, animation })
  }

  function updateToolbar(stats: VueScanStats, options: VueScanResolvedOptions) {
    if (!options.enabled || (!options.showToolbar && !options.showOverlay)) {
      destroy()
      return
    }

    window.clearTimeout(hideTimer)
    if (!options.showOverlay || !options.overlay.duration) clear()
    if (root.style.getPropertyValue('--vrs-accent') !== options.accentColor) {
      root.style.setProperty('--vrs-accent', options.accentColor)
    }
    const { fields, position, hideAfter } = options.toolbar
    if (options.showToolbar && fields.length) mount()
    if (!options.showToolbar || !fields.length || !stats.lastEvent) {
      toolbar.style.display = 'none'
      toolbar.replaceChildren()
      return
    }

    if (toolbar.dataset.position !== position) {
      toolbar.dataset.position = position
      toolbar.style.top = position.startsWith('top') ? '12px' : 'auto'
      toolbar.style.bottom = position.startsWith('bottom') ? '12px' : 'auto'
      toolbar.style.left = position.endsWith('left') ? '12px' : 'auto'
      toolbar.style.right = position.endsWith('right') ? '12px' : 'auto'
    }
    renderFields(toolbar, fields, stats.lastEvent)
    toolbar.style.display = 'flex'
    if (hideAfter) {
      hideTimer = window.setTimeout(() => {
        toolbar.style.display = 'none'
      }, hideAfter)
    }
  }

  return { clear, destroy, flash, updateToolbar }
}
