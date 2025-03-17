import {
  MBaseDialogInstance,
  MBreadcrumbInstance,
  MButtonInstance,
  MCascaderInstance,
  MCheckboxInstance,
  MDatePickerInstance,
  MDialogInstance,
  MDocxPreviewInstance,
  MDrawerInstance,
  MEditableTextInstance,
  MExcelPreviewInstance,
  MFormInstance,
  MFormItemInstance,
  MInputInstance,
  MInputNumberInstance,
  MInputOtpInstance,
  MPaginationInstance,
  MPdfPreviewInstance,
  MPopconfirmInstance,
  MPopoverInstance,
  MRadioGroupInstance,
  MRadioInstance,
  MSelectInstance,
  MSliderInstance,
  MSvgIconInstance,
  MSvgUploadInstance,
  MSwitchInstance,
  MTabPaneInstance,
  MTabsInstance,
  MTagInstance,
  MTimeLineInstance,
  MTimerLineItemInstance,
  MTooltipInstance,
  MTreeInstance,
  MTreeSelectInstance,
  MUploadInstance,
} from './index'

declare module '@vue/runtime-core' {
  export interface GlobalComponents {
    MButton: typeof MButtonInstance
    MInput: typeof MInputInstance
    MBreadcrumb: typeof MBreadcrumbInstance
    MCascader: typeof MCascaderInstance
    MCheckbox: typeof MCheckboxInstance
    MDatePicker: typeof MDatePickerInstance
    MDialog: typeof MDialogInstance
    MSvgIcon: typeof MSvgIconInstance
    MDocxPreview: typeof MDocxPreviewInstance
    MDrawer: typeof MDrawerInstance
    MEditableText: typeof MEditableTextInstance
    MExcelPreview: typeof MExcelPreviewInstance
    MForm: typeof MFormInstance
    MInputNumber: typeof MInputNumberInstance
    MInputOtp: typeof MInputOtpInstance
    MPagination: typeof MPaginationInstance
    MPdfPreview: typeof MPdfPreviewInstance
    MPopconfirm: typeof MPopconfirmInstance
    MPopover: typeof MPopoverInstance
    MRadio: typeof MRadioInstance
    MRadioGroup: typeof MRadioGroupInstance
    MSelect: typeof MSelectInstance
    MSlider: typeof MSliderInstance
    MSvgUpload: typeof MSvgUploadInstance
    MSwitch: typeof MSwitchInstance
    MTabPane: typeof MTabPaneInstance
    MTabs: typeof MTabsInstance
    MTag: typeof MTagInstance
    MTimeLine: typeof MTimeLineInstance
    MTooltip: typeof MTooltipInstance
    MTree: typeof MTreeInstance
    MTreeSelect: typeof MTreeSelectInstance
    MUpload: typeof MUploadInstance
    MFormItem: typeof MFormItemInstance
    MTimerLineItem: typeof MTimerLineItemInstance
  }
}

// 为 Vite 环境变量添加类型声明
interface ImportMetaEnv {
  VITE_APP_WEBSOCKET_URL: string
  [key: string]: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
