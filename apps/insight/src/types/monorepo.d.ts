declare module '@monorepo/svgIcon' {
  import { Component } from 'vue'

  export const SvgIcon: Component

  const plugin: {
    install: (app: any) => void
  }

  export default plugin
}
