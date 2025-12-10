// import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// import { App } from 'vue'
import AudioPlayer from './components/AudioPlayer/index.vue'
import Breadcrumb from './components/Breadcrumb/index.vue'
import Button from './components/Button/index.vue'
import Cascader from './components/Cascader/index.vue'
import CheckboxGroup from './components/Checkbox/CheckboxGroup.vue'
import Checkbox from './components/Checkbox/index.vue'
import DatePicker from './components/DatePicker/index.vue'
import BaseDialog from './components/Dialog/BaseDialog.vue'
import ConfirmDialog from './components/Dialog/ConfirmDialog.vue'
import Dialog from './components/Dialog/index.vue'
import DocxPreview from './components/DocxPreview/index.vue'
import DocxPreviewPhone from './components/DocxPreview/Phone.vue'
import Drawer from './components/Drawer/index.vue'
import EditableText from './components/EditableText/index.vue'
import Avatar from './components/ExamineProcess/Avatar.vue'
import Examine from './components/ExamineProcess/Examine.vue'
import ExamineProcess from './components/ExamineProcess/index.vue'
import ExcelPreview from './components/ExcelPreview/index.vue'
import CustomFormItem from './components/Form/CustomFormItem.vue'
import FormItem from './components/Form/FormItem.vue'
import FormItemTitle from './components/Form/FormItemTitle.vue'
import FormLabel from './components/Form/FormLabel.vue'
import Form from './components/Form/index.vue'
import Input from './components/Input/index.vue'
import InputNumber from './components/InputNumber/index.vue'
import InputOtp from './components/InputOtp/index.vue'
import LoadingSkeleton from './components/LoadingSkeleton/index.vue'
import Pagination from './components/Pagination/index.vue'
import PdfPreview from './components/PdfPreview/index.vue'
import PDFPreview from './components/PdfPreview/index.vue'
import Popconfirm from './components/Popconfirm/index.vue'
import Popover from './components/Popover/index.vue'
import Progress from './components/Progress/index.vue'
import Radio from './components/Radio/index.vue'
import RadioButton from './components/Radio/RadioButton.vue'
import RadioGroup from './components/RadioGroup/index.vue'
import Select from './components/Select/index.vue'
import SelectOption from './components/Select/SelectOption.vue'
import SelectV2 from './components/Select/SelectV2.vue'
import Slider from './components/Slider/index.vue'
import Steps from './components/Steps/index.vue'
import Step from './components/Steps/Step.vue'
import SvgUpload from './components/SvgUpload/index.vue'
import Switch from './components/Switch/index.vue'
import TabPane from './components/TabPane/index.vue'
import Tabs from './components/Tabs/index.vue'
import Tag from './components/Tag/index.vue'
import TimeLine from './components/TimeLine/index.vue'
import TimerLineItem from './components/TimeLine/TimerLineItem.vue'
import TimePicker from './components/TimePicker/index.vue'
import Tooltip from './components/Tooltip/index.vue'
import Tree from './components/Tree/index.vue'
import TreeSelect from './components/TreeSelect/index.vue'
import TreeV2 from './components/TreeV2/index.vue'
import Upload from './components/Upload/index.vue'
import UploadList from './components/Upload/UploadList.vue'
import UserSelect from './components/UserSelect/index.vue'
import UserSelectSearch from './components/UserSelect/UserSelectSearch.vue'
import Vditor from './components/Vditor/index.vue'
import VxeTableSearch from './components/VxeTableSearch/index.vue'
import WebSocket from './components/WebSocket/index.vue'
import UploadImage from './components/Upload/UploadImage.vue'
import ApprovalItem from './components/Form/ApprovalItem.vue'
import LowCodeExamineProcess from './components/ExamineProcess/LowCodeExamineProcess.vue'
import LowCodeExamine from './components/ExamineProcess/LowCodeExamine.vue'
import Empty from './components/Empty/index.vue'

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
