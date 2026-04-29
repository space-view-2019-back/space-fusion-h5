/** 子组件挂载后向父组件请求当前分屏数据（避免首屏 emit 早于 $on） */
export const CUSTOM_PARAM_REQUEST_TAB = 'customParamDisplay:request-tab'

/** 父 -> 子：某分屏的 columns + rows，通道名带 windowKey，避免 $off 误删其它分屏监听 */
export function getCustomParamTabChannel(windowKey: string) {
  return `customParamDisplay:tab:${windowKey}`
}
