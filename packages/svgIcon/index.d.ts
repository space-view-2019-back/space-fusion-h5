import { App, Component } from 'vue'

declare const install: (app: App) => void

export const SvgIcon: Component = {} as Component

export default {
  install,
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $icons: {
      SvgIcon: Component
    }
  }
}

declare module 'virtual:svg-icons-register' {
  const noop: unknown
  export default noop
}
