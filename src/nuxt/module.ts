import { addPluginTemplate, defineNuxtModule } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'
import type { VueScanOptions } from '../types'

export interface ModuleOptions extends VueScanOptions {}

const vueRenderScanModule: NuxtModule<ModuleOptions, ModuleOptions, false> =
  defineNuxtModule<ModuleOptions>({
    meta: {
      name: 'vue-render-scan',
      configKey: 'vueScan'
    },
    defaults: {
      enabled: process.env.NODE_ENV !== 'production',
      includeMounts: false,
      showOverlay: true,
      showToolbar: true
    },
    setup(options: ModuleOptions) {
      if (!options.enabled) return

      addPluginTemplate({
        filename: 'vue-render-scan.client.mjs',
        getContents: () => `
import { defineNuxtPlugin } from '#app'
import { scan } from 'vue-render-scan'

export default defineNuxtPlugin((nuxtApp) => {
  scan(nuxtApp.vueApp, ${JSON.stringify(options)})
})
`
      })
    }
  })

export default vueRenderScanModule
