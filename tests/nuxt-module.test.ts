import { beforeEach, describe, expect, it, vi } from 'vitest'

const { addPluginTemplate } = vi.hoisted(() => ({
  addPluginTemplate: vi.fn()
}))

vi.mock('@nuxt/kit', () => ({
  addPluginTemplate,
  defineNuxtModule: <T>(definition: T) => definition
}))

import vueRenderScanModule, { type ModuleOptions } from '../src/nuxt/module'

const moduleDefinition = vueRenderScanModule as unknown as {
  setup: (options: ModuleOptions) => void
}

describe('Nuxt module', () => {
  beforeEach(() => {
    addPluginTemplate.mockClear()
  })

  it('does not add a client plugin when disabled', () => {
    moduleDefinition.setup({ enabled: false })

    expect(addPluginTemplate).not.toHaveBeenCalled()
  })

  it('adds the client plugin when enabled', () => {
    moduleDefinition.setup({
      enabled: true,
      toolbar: { fields: ['count', 'component'], position: 'top-right', hideAfter: 500 },
      overlay: { fields: [], duration: 250 },
      accentColor: '#fafafa'
    })

    expect(addPluginTemplate).toHaveBeenCalledOnce()
    const source = addPluginTemplate.mock.calls[0][0].getContents()
    expect(source).toContain('"fields":["count","component"]')
    expect(source).toContain('"position":"top-right"')
    expect(source).toContain('"hideAfter":500')
    expect(source).toContain('"overlay":{"fields":[],"duration":250}')
    expect(source).toContain('"accentColor":"#fafafa"')
  })
})
