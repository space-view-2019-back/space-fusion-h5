import type { InjectionKey, Ref } from 'vue'

export const PANE_PATH_KEY: InjectionKey<string | Ref<string>> = Symbol('panePath')

export interface PaneContainerSize {
  width: Ref<number>
  height: Ref<number>
}

export const PANE_CONTAINER_SIZE_KEY: InjectionKey<PaneContainerSize> = Symbol(
  'paneContainerSize'
)
