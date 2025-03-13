import { Component } from 'vue'

declare module '@monorepo/svgIcon' {
  export const SvgIcon: Component

  const plugin: {
    install: (app: any) => void
  }

  export default plugin
}

declare module 'virtual:svg-icons-register' {
  const noop: unknown
  export default noop
}
