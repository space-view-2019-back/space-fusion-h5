import { MButtonInstance, MInputInstance } from './index'

declare module '@vue/runtime-core' {
  export interface GlobalComponents {
    MButton: typeof MButtonInstance
    MInput: typeof MInputInstance
  }
}
