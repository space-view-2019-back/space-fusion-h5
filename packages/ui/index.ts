// import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 动态导入所有组件，按需加载，优化性能
import { defineAsyncComponent } from 'vue'

// 音频播放器
const AudioPlayer = defineAsyncComponent(
  () => import('./components/AudioPlayer/index.vue')
)

// 面包屑
const Breadcrumb = defineAsyncComponent(
  () => import('./components/Breadcrumb/index.vue')
)

// 按钮
const Button = defineAsyncComponent(
  () => import('./components/Button/index.vue')
)

// 级联选择器
const Cascader = defineAsyncComponent(
  () => import('./components/Cascader/index.vue')
)

// 复选框
const CheckboxGroup = defineAsyncComponent(
  () => import('./components/Checkbox/CheckboxGroup.vue')
)

const Checkbox = defineAsyncComponent(
  () => import('./components/Checkbox/index.vue')
)

// 日期选择器
const DatePicker = defineAsyncComponent(
  () => import('./components/DatePicker/index.vue')
)

// 对话框
const BaseDialog = defineAsyncComponent(
  () => import('./components/Dialog/BaseDialog.vue')
)

const ConfirmDialog = defineAsyncComponent(
  () => import('./components/Dialog/ConfirmDialog.vue')
)

const Dialog = defineAsyncComponent(
  () => import('./components/Dialog/index.vue')
)

// 文档预览
const DocxPreview = defineAsyncComponent(
  () => import('./components/DocxPreview/index.vue')
)

const DocxPreviewPhone = defineAsyncComponent(
  () => import('./components/DocxPreview/Phone.vue')
)

// 抽屉
const Drawer = defineAsyncComponent(
  () => import('./components/Drawer/index.vue')
)

// 可编辑文本
const EditableText = defineAsyncComponent(
  () => import('./components/EditableText/index.vue')
)

// 审批流程
const Avatar = defineAsyncComponent(
  () => import('./components/ExamineProcess/Avatar.vue')
)

const Examine = defineAsyncComponent(
  () => import('./components/ExamineProcess/Examine.vue')
)

const ExamineProcess = defineAsyncComponent(
  () => import('./components/ExamineProcess/index.vue')
)

const LowCodeExamineProcess = defineAsyncComponent(
  () => import('./components/ExamineProcess/LowCodeExamineProcess.vue')
)

const LowCodeExamine = defineAsyncComponent(
  () => import('./components/ExamineProcess/LowCodeExamine.vue')
)

// Excel 预览
const ExcelPreview = defineAsyncComponent(
  () => import('./components/ExcelPreview/index.vue')
)

// 表单
const CustomFormItem = defineAsyncComponent(
  () => import('./components/Form/CustomFormItem.vue')
)

const FormItem = defineAsyncComponent(
  () => import('./components/Form/FormItem.vue')
)

const FormItemTitle = defineAsyncComponent(
  () => import('./components/Form/FormItemTitle.vue')
)

const FormLabel = defineAsyncComponent(
  () => import('./components/Form/FormLabel.vue')
)

const Form = defineAsyncComponent(
  () => import('./components/Form/index.vue')
)

const ApprovalItem = defineAsyncComponent(
  () => import('./components/Form/ApprovalItem.vue')
)

// 输入框
const Input = defineAsyncComponent(
  () => import('./components/Input/index.vue')
)

const InputNumber = defineAsyncComponent(
  () => import('./components/InputNumber/index.vue')
)

const InputOtp = defineAsyncComponent(
  () => import('./components/InputOtp/index.vue')
)

// 加载骨架屏
const LoadingSkeleton = defineAsyncComponent(
  () => import('./components/LoadingSkeleton/index.vue')
)

// 分页
const Pagination = defineAsyncComponent(
  () => import('./components/Pagination/index.vue')
)

// PDF 预览
const PdfPreview = defineAsyncComponent(
  () => import('./components/PdfPreview/index.vue')
)

const PDFPreview = defineAsyncComponent(
  () => import('./components/PdfPreview/index.vue')
)

// 气泡确认框
const Popconfirm = defineAsyncComponent(
  () => import('./components/Popconfirm/index.vue')
)

const Popover = defineAsyncComponent(
  () => import('./components/Popover/index.vue')
)

// 进度条
const Progress = defineAsyncComponent(
  () => import('./components/Progress/index.vue')
)

// 单选框
const Radio = defineAsyncComponent(
  () => import('./components/Radio/index.vue')
)

const RadioButton = defineAsyncComponent(
  () => import('./components/Radio/RadioButton.vue')
)

const RadioGroup = defineAsyncComponent(
  () => import('./components/RadioGroup/index.vue')
)

// 选择器
const Select = defineAsyncComponent(
  () => import('./components/Select/index.vue')
)

const SelectOption = defineAsyncComponent(
  () => import('./components/Select/SelectOption.vue')
)

const SelectV2 = defineAsyncComponent(
  () => import('./components/Select/SelectV2.vue')
)

// 滑块
const Slider = defineAsyncComponent(
  () => import('./components/Slider/index.vue')
)

// 步骤条
const Steps = defineAsyncComponent(
  () => import('./components/Steps/index.vue')
)

const Step = defineAsyncComponent(
  () => import('./components/Steps/Step.vue')
)

// SVG 上传
const SvgUpload = defineAsyncComponent(
  () => import('./components/SvgUpload/index.vue')
)

// 开关
const Switch = defineAsyncComponent(
  () => import('./components/Switch/index.vue')
)

// 标签页
const TabPane = defineAsyncComponent(
  () => import('./components/TabPane/index.vue')
)

const Tabs = defineAsyncComponent(
  () => import('./components/Tabs/index.vue')
)

// 标签
const Tag = defineAsyncComponent(
  () => import('./components/Tag/index.vue')
)

// 时间线
const TimeLine = defineAsyncComponent(
  () => import('./components/TimeLine/index.vue')
)

const TimerLineItem = defineAsyncComponent(
  () => import('./components/TimeLine/TimerLineItem.vue')
)

// 时间选择器
const TimePicker = defineAsyncComponent(
  () => import('./components/TimePicker/index.vue')
)

// 文字提示
const Tooltip = defineAsyncComponent(
  () => import('./components/Tooltip/index.vue')
)

// 树形控件
const Tree = defineAsyncComponent(
  () => import('./components/Tree/index.vue')
)

const TreeSelect = defineAsyncComponent(
  () => import('./components/TreeSelect/index.vue')
)

const TreeV2 = defineAsyncComponent(
  () => import('./components/TreeV2/index.vue')
)

// 上传
const Upload = defineAsyncComponent(
  () => import('./components/Upload/index.vue')
)

const UploadList = defineAsyncComponent(
  () => import('./components/Upload/UploadList.vue')
)

const UploadImage = defineAsyncComponent(
  () => import('./components/Upload/UploadImage.vue')
)

// 用户选择器
const UserSelect = defineAsyncComponent(
  () => import('./components/UserSelect/index.vue')
)

const UserSelectSearch = defineAsyncComponent(
  () => import('./components/UserSelect/UserSelectSearch.vue')
)

// 富文本编辑器
const Vditor = defineAsyncComponent(
  () => import('./components/Vditor/index.vue')
)

// 表格搜索
const VxeTableSearch = defineAsyncComponent(
  () => import('./components/VxeTableSearch/index.vue')
)

// WebSocket
const WebSocket = defineAsyncComponent(
  () => import('./components/WebSocket/index.vue')
)

// 空状态
const Empty = defineAsyncComponent(
  () => import('./components/Empty/index.vue')
)

export {
  VxeTableSearch,
  UserSelectSearch,
  Vditor,
  TimePicker,
  Steps,
  Step,
  Progress,
  TreeV2,
  UserSelect,
  BaseDialog,
  Button,
  Input,
  Breadcrumb,
  Cascader,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  Dialog,
  ConfirmDialog,
  DocxPreview,
  Drawer,
  EditableText,
  ExcelPreview,
  Form,
  FormItem,
  FormItemTitle,
  InputNumber,
  InputOtp,
  Pagination,
  PdfPreview,
  Popconfirm,
  Popover,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  SelectV2,
  Slider,
  SvgUpload,
  Switch,
  TabPane,
  Tabs,
  Tag,
  TimeLine,
  TimerLineItem,
  WebSocket,
  Tooltip,
  Tree,
  TreeSelect,
  Upload,
  UploadList,
  DocxPreviewPhone,
  PDFPreview,
  FormLabel,
  RadioButton,
  CustomFormItem,
  AudioPlayer,
  LoadingSkeleton,
  ExamineProcess,
  Avatar,
  Examine,
  UploadImage,
  ApprovalItem,
  LowCodeExamineProcess,
  LowCodeExamine,
  Empty,
}

// 导出组件类型
export type MVxeTableSearchInstance = InstanceType<typeof VxeTableSearch>
export type MUserSelectSearchInstance = InstanceType<typeof UserSelectSearch>
export type MVditorInstance = InstanceType<typeof Vditor>
export type MExamineProcessInstance = InstanceType<typeof ExamineProcess>
export type MAvatarInstance = InstanceType<typeof Avatar>
export type MExamineInstance = InstanceType<typeof Examine>

export type MTimePickerInstance = InstanceType<typeof TimePicker>
export type MProgress = InstanceType<typeof Progress>
export type MSteps = typeof Steps
export type MStep = typeof Step

export type MTreeV2Instance = InstanceType<typeof TreeV2>
export type MCCustomFormItem = InstanceType<typeof CustomFormItem>
export type MBaseDialogInstance = InstanceType<typeof BaseDialog>
export type MButtonInstance = InstanceType<typeof Button>
export type MInputInstance = InstanceType<typeof Input>
export type MBreadcrumbInstance = InstanceType<typeof Breadcrumb>
export type MCascaderInstance = InstanceType<typeof Cascader>
export type MCheckboxInstance = InstanceType<typeof Checkbox>
export type MCheckboxGroupInstance = InstanceType<typeof CheckboxGroup>
export type MDatePickerInstance = InstanceType<typeof DatePicker>
export type MDialogInstance = InstanceType<typeof Dialog>
export type MDocxPreviewInstance = InstanceType<typeof DocxPreview>
export type MDrawerInstance = InstanceType<typeof Drawer>
export type MEditableTextInstance = InstanceType<typeof EditableText>
export type MExcelPreviewInstance = InstanceType<typeof ExcelPreview>
export type MFormInstance = InstanceType<typeof Form>
export type MFormItemTitleInstance = InstanceType<typeof FormItemTitle>
export type MInputNumberInstance = import('vue').ComponentPublicInstance & {
  focus: () => void
  blur: () => void
}
export type MInputOtpInstance = InstanceType<typeof InputOtp>
export type MUserSelectInstance = InstanceType<typeof UserSelect>
export type MPaginationInstance = InstanceType<typeof Pagination>
export type MPdfPreviewInstance = InstanceType<typeof PdfPreview>
export type MFormLabelInstance = InstanceType<typeof FormLabel>
export type MPopconfirmInstance = InstanceType<typeof Popconfirm>
export type MPopoverInstance = InstanceType<typeof Popover>
export type MRadioInstance = InstanceType<typeof Radio>
export type MRadioGroupInstance = InstanceType<typeof RadioGroup>
export type MSelectInstance = InstanceType<typeof Select>
export type MSelectOptionInstance = InstanceType<typeof SelectOption>
export type MSliderInstance = InstanceType<typeof Slider>
export type MSvgUploadInstance = InstanceType<typeof SvgUpload>
export type MSwitchInstance = InstanceType<typeof Switch>
export type MTabPaneInstance = InstanceType<typeof TabPane>
export type MTabsInstance = InstanceType<typeof Tabs>
export type MTagInstance = InstanceType<typeof Tag>
export type MTimeLineInstance = InstanceType<typeof TimeLine>
export type MTooltipInstance = InstanceType<typeof Tooltip>
export type MTreeInstance = InstanceType<typeof Tree>
export type MTreeSelectInstance = InstanceType<typeof TreeSelect>
export type MUploadInstance = InstanceType<typeof Upload>
export type MUploadListInstance = InstanceType<typeof UploadList>
export type MTimerLineItemInstance = InstanceType<typeof TimerLineItem>
export type MFormItemInstance = InstanceType<typeof FormItem>
export type MDocxPreviewPhoneInstance = InstanceType<typeof DocxPreviewPhone>
export type MSelectV2Instance = InstanceType<typeof SelectV2>
export type MAudioPlayerInstance = InstanceType<typeof AudioPlayer>
export type MUploadImageInstance = InstanceType<typeof UploadImage>
export type MApprovalItemInstance = InstanceType<typeof ApprovalItem>
export type MLowCodeExamineProcessInstance = InstanceType<typeof LowCodeExamineProcess>
export type MLowCodeExamineInstance = InstanceType<typeof LowCodeExamine>
export type MEmptyInstance = InstanceType<typeof Empty>

export type {
  TimelineNode,
  TimelineItemProps,
  TimelineProps,
  TimelineType,
  TimelineSize,
  HandleInfo,
  NodeInfo,
} from './components/TimeLine/types'
/**
 * 全局注册组件
 * 其他项目的mian.ts引入：
 * // import UI from '@monorepo/ui'
 * // app.use(UI)
 */
// export default {
//   install(app: App) {
//     // app.use(ElementPlus) // 会导致打包体积过大

//     app.component('MButton', Button)
//     app.component('MInput', Input)
//     app.component('MBreadcrumb', Breadcrumb)
//     app.component('MCascader', Cascader)
//     app.component('MCheckbox', Checkbox)
//     app.component('MDatePicker', DatePicker)
//     app.component('MDialog', Dialog)
//     app.component('MDocxPreview', DocxPreview)
//     app.component('MDrawer', Drawer)
//     app.component('MEditableText', EditableText)
//     app.component('MExcelPreview', ExcelPreview)
//     app.component('MForm', Form)
//     app.component('MInputNumber', InputNumber)
//     app.component('MInputOtp', InputOtp)
//     app.component('MPagination', Pagination)
//     app.component('MPdfPreview', PdfPreview)
//     app.component('MPopconfirm', Popconfirm)
//     app.component('MPopover', Popover)
//     app.component('MRadio', Radio)
//     app.component('MRadioGroup', RadioGroup)
//     app.component('MSelect', Select)
//     app.component('MSlider', Slider)
//     app.component('MSvgUpload', SvgUpload)
//     app.component('MSwitch', Switch)
//     app.component('MTabPane', TabPane)
//     app.component('MTabs', Tabs)
//     app.component('MTag', Tag)
//     app.component('MTimeLine', TimeLine)
//     app.component('MTooltip', Tooltip)
//     app.component('MTree', Tree)
//     app.component('MTreeSelect', TreeSelect)
//     app.component('MUpload', Upload)
//   },
// }
