import type { App, Plugin } from 'vue'
import ProTree from './src'

export const ProTreePlugin: Plugin = {
  install(app: App) {
    app.component('ProTree', ProTree)
  },
}

export {
  ProTree,
}

export type {
  ProTreeInstance,
  ProTreeFilter,
  ProTreeNodeActions,
  ProTreeNodeInfo,
  ProTreeKey,
} from './src/types'
