import type { App, Plugin } from 'vue'
import NaiveProvider from './src'

export * from './src/types'

export const NaiveProviderPlugin: Plugin = {
  install(app: App) {
    app.component(NaiveProvider?.name || 'NaiveProvider', NaiveProvider)
  },
}

export {
  NaiveProvider,
}
