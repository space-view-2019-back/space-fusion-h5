export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}
