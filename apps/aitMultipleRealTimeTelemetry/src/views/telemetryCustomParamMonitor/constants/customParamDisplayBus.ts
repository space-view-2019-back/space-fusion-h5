/** 子组件挂载后向父组件请求当前分屏数据（避免首屏 emit 早于 $on） */
export const CUSTOM_PARAM_REQUEST_TAB = 'customParamDisplay:request-tab'

/** 子组件卫星条勾选变化（父组件统一回写 store，再广播到所有分屏） */
export const CUSTOM_PARAM_UPDATE_SATELLITES =
  'customParamDisplay:update-satellites'

/** 父 -> 子：某分屏的 columns + rows，通道名带 windowKey，避免 $off 误删其它分屏监听 */
export function getCustomParamTabChannel(windowKey: string) {
  return `customParamDisplay:tab:${windowKey}`
}
