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
    moduleDefinition.setup({ enabled: true })

    expect(addPluginTemplate).toHaveBeenCalledOnce()
  })
})
