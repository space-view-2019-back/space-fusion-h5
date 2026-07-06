<template>
  <div class="form-designer">
    <!-- 左侧控件库 -->
    <div class="component-library">
      <div class="library-header">
        <h3 class="library-title">控件库</h3>
      </div>
      <div class="library-content">
        <div class="group-title">布局控件</div>
        <div class="component-group">
          <div
            v-for="component in layoutComponents"
            :key="component.type"
            class="component-item"
            :draggable="true"
            @dragstart="handleComponentDragStart($event, component)"
            @dragend="handleComponentDragEnd"
          >
            <div class="component-content">
              <component :is="component.icon" class="component-icon" />
              <span class="component-label">{{ component.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="library-content">
        <div class="group-title">基础控件</div>
        <div class="component-group">
          <div
            v-for="component in basicComponents"
            :key="component.type"
            class="component-item"
            :draggable="true"
            @dragstart="handleComponentDragStart($event, component)"
            @dragend="handleComponentDragEnd"
          >
            <div class="component-content">
              <component :is="component.icon" class="component-icon" />
              <span class="component-label">{{ component.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="library-content">
        <div class="group-title">增强组件</div>
        <div class="component-group">
          <div
            v-for="component in enhanceComponents"
            :key="component.type"
            class="component-item"
            :draggable="true"
            @dragstart="handleComponentDragStart($event, component)"
            @dragend="handleComponentDragEnd"
          >
            <div class="component-content">
              <component :is="component.icon" class="component-icon" />
              <span class="component-label">{{ component.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 中间设计区域 -->
    <div class="design-area">
      <div class="design-header">
        <h3 class="design-title">
          <span
            class="design-title-icon"
            :class="{ active: isMobile }"
            @click="isMobile = true"
          >
            <svg-icon
              icon-class="手机"
              color="var(--icon-primary)"
              size="14px"
            />
          </span>
          <span
            class="design-title-icon"
            :class="{ active: !isMobile }"
            @click="isMobile = false"
          >
            <svg-icon
              icon-class="电脑"
              color="var(--icon-primary)"
              size="14px"
            />
          </span>
          表单设计
        </h3>
        <div class="header-actions">
          <button @click="handleSaveConfig" class="test-btn save-btn">
            保存配置
          </button>
          <button @click="clearForm" class="test-btn clear-btn">
            清空表单
          </button>
        </div>
      </div>
      <div class="design-content">
        <div
          class="form-canvas"
          :class="{
            'canvas-drag-over': isDragOver,
            'mobile-form-canvas': isMobile,
          }"
          @dragover.prevent="handleCanvasDragOver"
          @dragenter.prevent="isDragOver = true"
          @dragleave="handleCanvasDragLeave"
          @drop="handleCanvasDrop"
          @dragend="handleGlobalDragEnd"
        >
          <div
            v-if="formComponents.length === 0"
            class="empty-state"
            style="pointer-events: none"
          >
            <div class="empty-title">拖拽左侧控件到此处开始设计表单</div>
            <div class="empty-subtitle">支持拖拽排序和删除</div>
          </div>

          <div v-else class="form-components">
            <div
              :class="[fromClass, getClass(component)]"
              v-for="(component, index) in formComponents"
              :key="component.id"
            >
              <div
                class="form-item components-form"
                :class="{
                  'form-item-selected': selectedComponent?.id === component.id,
                  'form-item-dragging': dragState.dragIndex === index,
                  'form-item-drag-over': dragState.overIndex === index,
                }"
                draggable="true"
                @click.stop="selectComponent(component)"
                @dragstart="onDragStart($event, index)"
                @dragover="onDragOver($event, index)"
                @drop="onDrop($event, index)"
                @dragenter="onDragEnter($event, index)"
                @dragleave="onDragLeave($event, index)"
                @dragend="onDragEnd"
              >
                <div class="form-item-header">
                  <button
                    class="form-item-open"
                    @click="togglePrint(index)"
                    v-if="component.type != 'subTable'"
                  >
                    <svg-icon icon-class="open" v-if="component.print" />
                    <svg-icon
                      icon-class="close2"
                      v-else="component.print"
                      class="close"
                    />
                  </button>

                  <button
                    class="form-item-delete"
                    @click.stop="removeComponent(index)"
                  >
                    <svg
                      class="delete-icon"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div v-if="component.componentType === '1'">
                  <CustomFormItem
                    v-if="!isDateRange(component) || !isMobile"
                    v-model="component.defaultValue"
                    v-bind="component.props"
                    :label="component.label"
                    :formType="component.type as any"
                    :userDialogTitle="component.placeholder"
                    :rightLabel="
                      component.duration ? component.durationTitle : ''
                    "
                    showType="dialog"
                    :isMobile="isMobile"
                    :required="component.required"
                    :placeholder="component.placeholder"
                    :system-id="appStore.systemId"
                    label-position="top"
                    :disabled="true"
                    :inputFullWidth="true"
                    class="preview-form-item"
                    :class="
                      component.type == 'userSelectSearch'
                        ? 'user-select-search-item'
                        : ''
                    "
                    :limit="
                      component.props?.isLimit ? component.props.limit : ''
                    "
                  />

                  <!-- 单选字典组件回显默认值用 -->
                  <div
                    v-if="isRadioDictionary(component)"
                    class="radio-dictionary-default-value"
                  >
                    {{ component.defaultValue }}
                  </div>

                  <!-- 时间段兼容哦 & 支持时长展示 -->
                  <div v-if="isDateRange(component) && isMobile">
                    <CustomFormItem
                      v-model="component.defaultValue[0]"
                      formType="datePicker"
                      :disabled="true"
                      :placeholder="component.props.startPlaceholder"
                      :label="component.label"
                      label-position="top"
                      :inputFullWidth="true"
                      class="preview-form-item"
                    />
                    <CustomFormItem
                      v-model="component.defaultValue[1]"
                      formType="datePicker"
                      :disabled="true"
                      :placeholder="component.props.endPlaceholder"
                      label-position="top"
                      :inputFullWidth="true"
                      class="preview-form-item"
                    />
                    <CustomFormItem
                      v-if="component.duration"
                      v-model="component.defaultValue[1]"
                      formType="input"
                      :disabled="true"
                      :label="component.durationTitle"
                      label-position="top"
                      :inputFullWidth="true"
                      class="preview-form-item"
                    />
                  </div>
                </div>

                <!-- 布局组件 -->
                <div v-if="component.componentType === '2'">
                  <FormItemTitle
                    v-if="component.type == 'title'"
                    :title="component.label"
                  />
                </div>

                <div v-if="component.componentType === '3'">
                  <CustomFormItem
                    v-if="component.type !== 'subTable'"
                    v-bind="component.props"
                    :label="component.label"
                    label-position="top"
                    :inputFullWidth="true"
                    showType="dialog"
                    :required="component.required"
                    :placeholder="component.placeholder"
                    :disabled="true"
                    class="preview-form-item"
                    :formType="component.type as any"
                    :system-id="appStore.systemId"
                    :is-mobile="isMobile"
                    :limit="
                      component.props?.isLimit ? component.props.limit : ''
                    "
                  />

                  <CustomTable
                    v-if="component.type === 'subTable'"
                    :config="component"
                    :label="component.label"
                    :id="component.id"
                    label-position="top"
                    :inputFullWidth="true"
                    :disabled="true"
                    showType="dialog"
                    :is-mobile="isMobile"
                    v-model="component.subTableComponents"
                    @select-sub-table-item="
                      selectSubTableItem($event, component.id)
                    "
                  />
                </div>
              </div>
            </div>

            <!-- 尾部拖拽区域 - 只在拖拽时显示 -->
            <div
              v-show="isDragging"
              class="drop-zone-tail"
              :class="{ 'drop-zone-active': isDragOver && draggedComponent }"
              @dragover.prevent="handleTailDragOver"
              @drop.prevent.stop="handleTailDrop"
            >
              <div class="drop-zone-content">
                <svg
                  class="drop-zone-icon"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                <span class="drop-zone-text">拖拽控件到此处添加到末尾</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧属性面板 -->
    <div class="properties-panel">
      <div class="properties-header">
        <h3 class="properties-title">属性配置</h3>
      </div>
      <div class="properties-content">
        <div v-if="!selectedComponent" class="no-selection">
          请选择一个控件来配置属性
        </div>

        <div v-auto-animate v-if="selectedComponent">
          <FromConfig
            :config="currentConfig"
            :selectedComponent="selectedComponent"
          />
        </div>
      </div>
    </div>

    <!-- 保存弹窗 -->
    <Dialog
      v-model:visible="saveDialogVisible"
      width="50%"
      top="10vh"
      append-to-body
      :title="formInfo.id ? '编辑表单' : '保存表单'"
    >
      <div>
        <SaveForm :formInfo="formInfo" ref="saveFormRef" />
      </div>
      <template #footer>
        <div>
          <Button @click="saveDialogVisible = false">取消</Button>
          <Button @click="handleSaveForm" type="primary">保存</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, CustomFormItem, Dialog, FormItemTitle } from '@monorepo/ui'

import lowCodeAPI from '../../../../api/low-code'
import { useAppStore, useLowCode } from '../../../../store'
import type {
  ComponentType,
  DynamicFormConfig,
  FormComponent,
  FrontendControlType,
} from '../../../../types/low-code'
import { FRONTEND_TO_BACKEND_TYPE_MAP } from '../../../../types/low-code'
import eventbus from '../../../../utils/eventbus'
import {
  CheckboxConfig,
  DatePickerConfig,
  DateRangePickerConfig,
  DepartmentSelectConfig,
  Icons,
  InputConfig,
  NumberConfig,
  PhoneConfig,
  RadioConfig,
  SelectConfig,
  SubTableConfig,
  TextareaConfig,
  TitleConfig,
  UploadFileConfig,
  UploadImageConfig,
  UserSelectSearchConfig,
} from '../../config'
import { ComponentTypeMapping } from '../../config/index'
import { useFormDesign } from '../../hooks/formDesign'
import type { ComponentConfig, LayoutComponentConfig } from '../../types'
import CustomTable from '../CustomTable.vue'
import FromConfig from './FromConfig.vue'
import SaveForm from './SaveForm.vue'

const { saveConfig } = useFormDesign()

const appStore = useAppStore()
const lowCode = useLowCode()
// 使用导入的类型映射
const CONTROL_TYPE_MAPPING = FRONTEND_TO_BACKEND_TYPE_MAP

// 图标组件（简化版，实际项目中可以使用 Element Plus 图标）
const {
  InputIcon,
  TextareaIcon,
  NumberIcon,
  SelectIcon,
  DateIcon,
  CheckboxIcon,
  RadioIcon,
  UserSelectIcon,
  UploadImageIcon,
  UploadFileIcon,
  DepartmentSelectIcon,
  PhoneIcon,
  SubTableIcon,
  TitleIcon,
  BlankFillIcon,
} = Icons

// 组件配置映射
const configMap = {
  input: InputConfig,
  select: SelectConfig,
  userSelectSearch: UserSelectSearchConfig,
  radio: RadioConfig,
  checkbox: CheckboxConfig,
  datePicker: DatePickerConfig,
  title: TitleConfig,
  uploadImage: UploadImageConfig,
  uploadFile: UploadFileConfig,
}

// FormComponent类型已在顶部导入

const emit = defineEmits<{
  (e: 'saveSuccess', info: any): void
}>()

const isMobile = ref(false)
const saveDialogVisible = ref(false)
const formInfo = ref<{
  id: string
  formName: string
  formDescription: string
  userId: string[]
  permissionType: string
  formAdminType: string
  formAdminUserId: string[]
  groupId: string
}>({
  id: '',
  formName: '',
  formDescription: '',
  userId: [],
  permissionType: '1',
  formAdminType: '1',
  formAdminUserId: [],
  groupId: '',
})

const fromClass = computed(() => {
  if (isMobile.value) {
    return 'mobile-form w-full'
  }

  return 'w-[calc(50%-8px)] mb-[24px] pc-form'
})

const selectSubTableItem = (component: FormComponent, id: string = '') => {
  const item = formComponents.value.find((item) => item.id === id)
  if (item) {
    const _component = item.subTableComponents?.find(
      (item) => item.id === component.id
    )
    _component && selectComponent(_component)
  }
}

const getClass = (component: FormComponent) => {
  // 文本域
  if (component.type == 'input' && component.props.type == 'textarea') {
    return 'w-full'
  }

  if (component.componentType === '2') {
    if (component.type === 'title') {
      return 'w-full'
    }
    return ''
  }

  if (component.componentType === '3') {
    if (
      component.props.type == 'departmentSelect' ||
      component.props.type == 'phone'
    ) {
      return ''
    }
    return 'w-full'
  }

  return ''
}

// 生成随机数value
const generateRandomValue = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

// 基础控件配置
const basicComponents: ComponentConfig[] = [
  {
    type: 'input',
    label: '输入框',
    icon: InputIcon,
    defaultValue: '',
    print: true,
    defaultProps: { type: 'input', dataType: 'custom' },
    componentType: '1',
  },
  {
    type: 'input',
    label: '文本域',
    icon: TextareaIcon,
    defaultValue: '',
    print: true,
    defaultProps: {
      autosize: { minRows: 1, maxRows: 12 },
      type: 'textarea',
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    type: 'inputNumber',
    label: '数字输入',
    icon: NumberIcon,
    defaultValue: '',
    print: true,
    defaultProps: {
      type: 'number',
      controls: false,
      dataType: 'custom',
      min: -99999999999,
      max: 9999999999999,
    },
    componentType: '1',
  },
  {
    type: 'select',
    label: '下拉选择',
    icon: SelectIcon,
    defaultValue: '',
    print: true,
    useDictionary: {},
    defaultProps: {
      showSelectInput: true,
      placeholder: '请选择',
      options: [
        { label: '选项1', value: generateRandomValue() },
        { label: '选项2', value: generateRandomValue() },
      ],
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    type: 'datePicker',
    label: '日期选择',
    icon: DateIcon,
    defaultValue: '',
    print: true,
    defaultProps: { type: 'datePicker', dataType: 'custom' },
    componentType: '1',
  },
  {
    type: 'datePicker',
    label: '时间段选择',
    icon: DateIcon,
    defaultValue: ['', ''],
    print: true,
    defaultProps: {
      type: 'daterange',
      startPlaceholder: '开始时间',
      endPlaceholder: '结束时间',
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    type: 'checkbox',
    label: '复选框',
    icon: CheckboxIcon,
    defaultValue: '',
    print: true,
    defaultProps: {
      options: [
        { label: '选项1', value: generateRandomValue() },
        { label: '选项2', value: generateRandomValue() },
      ],
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    type: 'radio',
    label: '单选框',
    icon: RadioIcon,
    defaultValue: '',
    print: true,
    defaultProps: {
      options: [
        { label: '选项1', value: generateRandomValue() },
        { label: '选项2', value: generateRandomValue() },
      ],
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    type: 'userSelectSearch',
    label: '用户选择器',
    icon: UserSelectIcon,
    defaultValue: '',
    print: true,
    multiple: true,
    defaultProps: {
      showSelectInput: true,
      userDialogTitle: '',
      dataType: 'custom',
    },
    componentType: '1',
  },
  {
    label: '说明文字',
    icon: InputIcon,
    type: 'input',
    defaultValue: '',
    print: true,
    defaultProps: {
      type: 'textarea',
      placeholder: '请输入说明文字',
      autosize: { minRows: 1, maxRows: 12 },
      isInfo: true, // 说明文字专用表示
      dataType: 'custom',
    },
    componentType: '1',
  },
]

// 布局控件配置
const layoutComponents: LayoutComponentConfig[] = [
  {
    type: 'title',
    component: FormItemTitle,
    label: '标题',
    icon: TitleIcon,
    defaultValue: '',
    print: false,
    defaultProps: {
      type: 'title',
    },
    componentType: '2',
  },
]

// 增强组件
const enhanceComponents: ComponentConfig[] = [
  {
    type: 'uploadImage',
    componentType: '3',
    label: '上传图片',
    icon: UploadImageIcon,
    defaultValue: [],
    print: false,
    defaultProps: {
      type: 'uploadImage',
      limit: '',
      isLimit: false,
      dataType: 'custom',
    },
  },
  {
    type: 'uploadFile',
    componentType: '3',
    label: '上传文件',
    icon: UploadFileIcon,
    defaultValue: [],
    print: false,
    defaultProps: {
      type: 'uploadFile',
      limit: '',
      isLimit: false,
      // 下载示例描述
      downloadExampleDescription: '',
      dataType: 'custom',
    },
  },
  // 选择部门
  {
    type: 'select',
    label: '选择部门',
    icon: DepartmentSelectIcon,
    defaultValue: '',
    print: false,
    defaultProps: {
      type: 'departmentSelect',
      multiple: false,
      dataType: 'custom',
      showSelectInput: true,
    },

    componentType: '3',
  },
  // 电话
  {
    type: 'input',
    label: '电话',
    icon: PhoneIcon,
    defaultValue: '',
    print: true,
    defaultProps: {
      type: 'phone',
      dataType: 'custom',
    },
    componentType: '3',
  },
  // 子 Table
  {
    type: 'subTable',
    label: '子表格',
    icon: SubTableIcon,
    defaultValue: '',
    print: false,
    defaultProps: {
      type: 'subTable',
      dataType: 'custom',
    },
    componentType: '3',
  },
  // 模板 Table
  {
    type: 'subTable',
    label: '模板表格',
    icon: SubTableIcon,
    defaultValue: '',
    print: false,
    defaultProps: {
      type: 'templateTable',
      dataType: 'custom',
    },
    componentType: '3',
  },
]

const isDateRange = (component: FormComponent) => {
  return (
    component.type == 'datePicker' &&
    (component.props.type == 'daterange' ||
      component.props.type == 'datetimerange')
  )
}

// 表单组件列表
const formComponents = ref<FormComponent[]>([])
const selectedComponent = ref<FormComponent | null>(null)
const isDragOver = ref(false)
const draggedComponent = ref<ComponentConfig | null>(null)
const isDragging = ref(false) // 新增：跟踪是否正在拖拽

// 生成唯一ID
const generateId = () =>
  'component_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)

// 拖拽类型枚举
enum DragType {
  COMPONENT_LIBRARY = 'component-library',
  FORM_SORT = 'form-sort',
}

// 左侧控件拖拽到中间区域的处理函数
const handleComponentDragStart = (
  event: DragEvent,
  component: ComponentConfig
) => {
  draggedComponent.value = component
  isDragging.value = true // 设置拖拽状态

  // 重置拖拽状态
  dragState.dragIndex = -1
  dragState.overIndex = -1

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('dragType', DragType.COMPONENT_LIBRARY)
    event.dataTransfer.setData('componentData', JSON.stringify(component))
    console.log('🚀 拖拽数据已设置')
  } else {
    console.error('❌ dataTransfer 不可用')
  }
}

//
const isRadioDictionary = (component: any) => {
  // 单选
  if (
    component.controlType == ComponentTypeMapping.radio &&
    component.props?.dataType == 'dictionary'
  ) {
    return true
  }
}

const handleComponentDragEnd = () => {
  isDragging.value = false
  isDragOver.value = false
  draggedComponent.value = null
  dragState.dragIndex = -1
  dragState.overIndex = -1
  console.log('🔄 控件拖拽结束，重置状态')
}

const handleCanvasDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
    console.log('🎯 拖拽效果已设置为 copy')
  }
}

// 拖拽离开
const handleCanvasDragLeave = (event: DragEvent) => {
  event.preventDefault()
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = event.clientX
  const y = event.clientY

  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    isDragOver.value = false
  }
}

// 全局拖拽结束处理（处理拖拽被取消的情况）
const handleGlobalDragEnd = () => {
  isDragging.value = false
  isDragOver.value = false
  draggedComponent.value = null
  dragState.dragIndex = -1
  dragState.overIndex = -1
  console.log('🔄 全局拖拽结束，重置状态')
}

// 全局拖拽悬停处理
const handleGlobalDragOver = (e: DragEvent) => {
  // 检查是否在表单项上
  const formItem = (e.target as HTMLElement).closest('.form-item')
  if (formItem && e.dataTransfer) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }
}

// 拖拽放下
const handleCanvasDrop = (event: DragEvent, forceToEnd = false) => {
  console.log('🎯 画布拖拽放下事件触发', event.target)
  event.preventDefault()

  // 检查是否点击在尾部拖拽区域内
  const target = event.target as HTMLElement
  if (target && target.closest('.drop-zone-tail')) {
    console.log('🚫 拖拽事件被尾部区域处理，跳过画布处理')
    return
  }

  isDragOver.value = false
  isDragging.value = false // 重置拖拽状态

  if (draggedComponent.value) {
    // 填空题只能在子表单中使用
    if (draggedComponent.value.type === 'blankFill') {
      ElMessage.warning('填空题只能在子表格中使用')
      return
    }

    const newComponent: FormComponent = {
      id: generateId(),
      type: draggedComponent.value.type as FrontendControlType,
      label: draggedComponent.value.label,
      field: `field_${formComponents.value.length + 1}`,
      placeholder: `${draggedComponent.value.type == 'input' ? '请输入' : '请选择'}${draggedComponent.value.label}`,
      required: draggedComponent.value.type != 'title',
      props: { ...cloneDeep(draggedComponent.value.defaultProps) },
      print: draggedComponent.value.print,
      defaultValue: draggedComponent.value.defaultValue,
      componentType: draggedComponent.value.componentType as ComponentType,
      multiple: draggedComponent.value.multiple,
      duration: draggedComponent.value.duration,
      durationTitle: draggedComponent.value.durationTitle,
    }

    // 如果是子表格类型，初始化子表格组件数据
    if (draggedComponent.value.type === 'subTable') {
      newComponent.subTableComponents = []
    }

    // 确定插入位置
    let insertIndex: number
    if (forceToEnd) {
      // 强制添加到末尾
      insertIndex = formComponents.value.length
    } else {
      // 根据拖拽状态确定位置
      insertIndex =
        dragState.overIndex >= 0
          ? dragState.overIndex
          : formComponents.value.length
    }

    formComponents.value.splice(insertIndex, 0, newComponent)
    selectedComponent.value = newComponent
    draggedComponent.value = null
    dragState.dragIndex = -1
    dragState.overIndex = -1

    console.log('🚀 添加新组件:', newComponent)

    console.log(
      `🎯 新组件已添加到位置 ${insertIndex}，当前共 ${formComponents.value.length} 个组件`
    )
  }
}

// 最简单的拖拽排序实现
const dragState = reactive({
  dragIndex: -1,
  overIndex: -1,
})

const onDragStart = (e: DragEvent, index: number) => {
  dragState.dragIndex = index
  if (e.dataTransfer) {
    e.dataTransfer.setData('dragType', DragType.FORM_SORT)
    e.dataTransfer.setData('dragIndex', index.toString())
    // 设置允许的拖拽效果
    e.dataTransfer.effectAllowed = 'move'
  }
  console.log('🔄 开始拖拽排序，索引:', index)
}

const onDragOver = (e: DragEvent, index: number) => {
  e.preventDefault()
  e.stopPropagation()

  // 检查拖拽类型
  const dragType = e.dataTransfer?.getData('dragType')

  if (dragType === DragType.COMPONENT_LIBRARY) {
    // 从控件库拖拽到表单区域
    dragState.overIndex = index
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy'
    }
    console.log('🎯 控件库拖拽悬停，索引:', index)
  } else if (dragType === DragType.FORM_SORT) {
    // 表单内部排序拖拽
    if (dragState.dragIndex !== index) {
      dragState.overIndex = index
    }
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move'
      e.dataTransfer.effectAllowed = 'move'
    }
    console.log(
      '🔄 表单排序拖拽悬停，索引:',
      index,
      '拖拽索引:',
      dragState.dragIndex,
      '悬停索引:',
      dragState.overIndex
    )
  }
}

const onDragEnter = (e: DragEvent, index: number) => {
  e.preventDefault()
  e.stopPropagation()
  // 确保拖拽进入时设置正确的状态
  if (dragState.dragIndex !== index) {
    dragState.overIndex = index
  }
}

const onDragLeave = (e: DragEvent, index: number) => {
  e.preventDefault()
  // 检查是否真的离开了元素（而不是进入子元素）
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = e.clientX
  const y = e.clientY

  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    dragState.overIndex = -1
  }
}

// 拖拽放下
const onDrop = (e: DragEvent, dropIndex: number) => {
  if (!e || !e.target) {
    return
  }
  e.preventDefault()
  e.stopPropagation()

  const dragType = e.dataTransfer?.getData('dragType')

  if (dragType === DragType.COMPONENT_LIBRARY) {
    // 从控件库拖拽到表单区域
    if (draggedComponent.value) {
      const newComponent: FormComponent = {
        id: generateId(),
        type: draggedComponent.value.type as FrontendControlType,
        label: draggedComponent.value.label,
        field: `field_${formComponents.value.length + 1}`,
        placeholder: `${draggedComponent.value.type == 'input' ? '请输入' : '请选择'}${draggedComponent.value.label}`,
        required: draggedComponent.value.type != 'title',
        props: { ...cloneDeep(draggedComponent.value.defaultProps) },
        print: draggedComponent.value.print,
        defaultValue: draggedComponent.value.defaultValue,
        componentType: draggedComponent.value.componentType as ComponentType,
        multiple: draggedComponent.value.multiple,
        duration: draggedComponent.value.duration,
        durationTitle: draggedComponent.value.durationTitle,
      }

      // 如果是子表格类型，初始化子表格组件数据
      if (draggedComponent.value.type === 'subTable') {
        newComponent.subTableComponents = []
      }

      // 插入到指定位置
      formComponents.value.splice(dropIndex, 0, newComponent)
      selectedComponent.value = newComponent
      draggedComponent.value = null
      dragState.overIndex = -1

      console.log(
        `🎯 新组件已插入到位置 ${dropIndex}，当前共 ${formComponents.value.length} 个组件`
      )
    }
  } else if (dragType === DragType.FORM_SORT) {
    // 表单内部排序拖拽
    const dragIndex = dragState.dragIndex
    if (dragIndex !== -1 && dragIndex !== dropIndex) {
      // 执行排序
      const items = [...formComponents.value]
      const draggedItem = items.splice(dragIndex, 1)[0]
      items.splice(dropIndex, 0, draggedItem)
      formComponents.value = items
    }
    dragState.dragIndex = -1
    dragState.overIndex = -1
  }
}

const onDragEnd = () => {
  dragState.dragIndex = -1
  dragState.overIndex = -1
  isDragging.value = false // 重置拖拽状态
  console.log('🏁 拖拽结束')
}

// 尾部拖拽区域处理函数
const handleTailDragOver = (event: DragEvent) => {
  event.preventDefault()
  event.stopPropagation()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
  // 设置悬停状态
  isDragOver.value = true
  // 重置 overIndex，确保添加到末尾
  dragState.overIndex = -1
  console.log('🎯 悬停在尾部拖拽区域')
}

const handleTailDrop = (event: DragEvent) => {
  event.preventDefault()
  event.stopPropagation() // 阻止事件冒泡

  isDragOver.value = false
  isDragging.value = false

  if (draggedComponent.value) {
    const newComponent: FormComponent = {
      id: generateId(),
      type: draggedComponent.value.type as FrontendControlType,
      label: draggedComponent.value.label,
      field: `field_${formComponents.value.length + 1}`,
      placeholder: `${draggedComponent.value.type == 'input' ? '请输入' : '请选择'}${draggedComponent.value.label}`,
      required: draggedComponent.value.type != 'title',
      props: { ...cloneDeep(draggedComponent.value.defaultProps) },
      defaultValue: draggedComponent.value.defaultValue,
      print: draggedComponent.value.print,
      componentType: draggedComponent.value.componentType as ComponentType,
      multiple: draggedComponent.value.multiple,
      duration: draggedComponent.value.duration,
      durationTitle: draggedComponent.value.durationTitle,
    }

    // 如果是子表格类型，初始化子表格组件数据
    if (draggedComponent.value.type === 'subTable') {
      newComponent.subTableComponents = []
    }

    // 直接添加到末尾
    formComponents.value.push(newComponent)
    selectedComponent.value = newComponent
    draggedComponent.value = null
    dragState.dragIndex = -1
    dragState.overIndex = -1
  }
}

const togglePrint = (index: number) => {
  formComponents.value[index].print = !formComponents.value[index].print
}

const currentConfig = ref<any>()
const selectComponent = (component: FormComponent) => {
  selectedComponent.value = component

  if (component.type === 'input' || component.type === 'inputNumber') {
    switch (component.props.type) {
      case 'textarea':
        currentConfig.value = TextareaConfig
        break
      case 'number':
        currentConfig.value = NumberConfig
        break
      case 'phone':
        currentConfig.value = PhoneConfig
        break
      default:
        currentConfig.value = InputConfig
        break
    }
    return
  }

  if (component.type === 'select') {
    switch (component.props.type) {
      case 'departmentSelect':
        currentConfig.value = DepartmentSelectConfig
        break
      default:
        currentConfig.value = SelectConfig
        break
    }
    return
  }

  if (component.type === 'datePicker') {
    switch (component.props.type) {
      case 'datePicker':
        currentConfig.value = DatePickerConfig
        break
      case 'daterange':
        currentConfig.value = DateRangePickerConfig
        break
    }
    return
  }

  if (component.type === 'subTable') {
    currentConfig.value = SubTableConfig
    return
  }

  // @ts-ignore
  currentConfig.value = configMap[component.type]
}

// 移除组件
const removeComponent = (index: number) => {
  if (selectedComponent.value?.id === formComponents.value[index].id) {
    selectedComponent.value = null
  }
  formComponents.value.splice(index, 1)
}

// 处理保存配置
const handleSaveConfig = async () => {
  if (formComponents.value.length === 0) {
    ElMessage.warning('请先添加组件')
    return
  }

  // 刷新分组数据
  const res = await lowCodeAPI.pageFormGroup({ systemId: appStore.systemId })
  if (res.status) {
    lowCode.setGroupSelect(res.info.records)
  }

  saveDialogVisible.value = true
}

onMounted(() => {
  eventbus.$on('handleSaveConfig', () => {
    handleSaveConfig()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('handleSaveConfig')
})

const saveFormRef = ref<InstanceType<typeof SaveForm>>()
const handleSaveForm = async () => {
  console.log(saveFormRef.value, 'saveFormRef.value')
  console.log(saveFormRef.value?.formRef, 'saveFormRef.value?.formRef')
  console.log(formComponents.value, 'formComponents.value')

  await saveFormRef.value?.formRef?.validate((valid) => {
    if (valid) {
      saveConfig(formComponents.value, formInfo.value, (info: any) => {
        saveDialogVisible.value = false
        // formInfo.value = {
        //   id: '',
        //   formName: '',
        //   formDescription: '',
        //   userId: [],
        //   permissionType: '',
        //   formAdminType: '',
        //   formAdminUserId: [],
        //   groupId: '',
        // }
        emit('saveSuccess', info)
      })
    }
  })
}

// 清空表单
const clearForm = () => {
  formComponents.value = []
  selectedComponent.value = null
  console.log('🗑️ 表单已清空')
}

// 验证表单配置
const validateFormConfig = () => {
  const errors: string[] = []

  formComponents.value.forEach((component, index) => {
    // 检查必要字段
    if (!component.label?.trim()) {
      errors.push(`第${index + 1}个组件缺少标题`)
    }

    if (!component.field?.trim()) {
      errors.push(`第${index + 1}个组件缺少字段名`)
    }

    // 检查选择类组件的选项
    if (['select', 'radio', 'checkbox'].includes(component.type)) {
      const isDictionary =
        component.props?.dataType === 'dictionary' &&
        component.props?.dictionaryId
      const options =
        component.options || component.props?.options || []
      if (!isDictionary && (!options || options.length === 0)) {
        errors.push(`第${index + 1}个组件(${component.label})缺少选项配置`)
      }
    }
  })

  return {
    isValid: errors.length === 0,
    errors,
  }
}

// 从后端格式加载
const loadFromBackendFormat = (
  backendData: DynamicFormConfig & { id: string }
) => {
  try {
    if (!backendData.controlConfigs) {
      console.error('❌ 后端数据格式错误：缺少controlConfigs')
      return false
    }

    console.log(backendData, 'backendData loadFromBackendFormat')

    const components = backendData.controlConfigs.map((control) => {
      if (
        control.controlType === 'TABLE' &&
        control.tableConfig &&
        control.tableConfig.controls
      ) {
        if (control?.controlConfig?.tableConfig) {
          delete control.controlConfig.tableConfig
        }

        return {
          ...control,
          ...control.controlConfig,
          subTableComponents: control.tableConfig.controls.map((i) => ({
            ...i,
            ...i.controlConfig,
          })),
        }
      }

      return {
        ...control,
        ...control.controlConfig,
      }
    })

    // @ts-ignore
    formComponents.value = components
    selectedComponent.value = null

    formInfo.value.id = backendData.id
    formInfo.value.formName = backendData.formName
    formInfo.value.formDescription = backendData.formDescription
    formInfo.value.groupId = String(backendData.groupId)

    if (backendData.initiatorPermissionList) {
      formInfo.value.permissionType = String(
        backendData.initiatorPermissionList[0].permissionType
      )

      if (formInfo.value.permissionType == '2') {
        // @ts-ignore
        formInfo.value.userId =
          backendData.initiatorPermissionList.map((i) => i.userId) || []
      }
    }

    if (backendData.adminPermissionList) {
      formInfo.value.formAdminType = String(
        backendData.adminPermissionList[0].permissionType
      )

      if (formInfo.value.formAdminType == '2') {
        // @ts-ignore
        formInfo.value.formAdminUserId =
          backendData.adminPermissionList.map((i) => i.userId) || []
      }
    }

    return true
  } catch (error) {
    console.error('❌ 从后端格式加载失败:', error)
    return false
  }
}

const cacheFormComponentsStr = ref('')

watch(
  [() => formComponents.value],
  (newValue, oldValue) => {
    const newStr = JSON.stringify(newValue)
    const oldStr = JSON.stringify(oldValue)
    if (oldStr == '[[]]' && newStr !== '[[]]') {
      // 首次渲染，不记录变化
      cacheFormComponentsStr.value = newStr
      lowCode.setFormComponentsChanged(false)
      return
    }

    const isChanged = newStr !== cacheFormComponentsStr.value
    lowCode.setFormComponentsChanged(isChanged)
  },
  {
    deep: true,
  }
)

// 暴露方法供父组件使用
defineExpose({
  clearForm,
  // 后端格式转换
  validateFormConfig,
  loadFromBackendFormat,
})
</script>

<style scoped lang="scss">
/* 表单设计器主容器 */
.form-designer {
  display: flex;
  height: 100%;
  background-color: var(--bg-page);
}

/* 左侧控件库 */
.component-library {
  width: 300px;
  background-color: var(--bg-page);
  border-right: 1px solid var(--border-dark);
  display: flex;
  flex-direction: column;
}

.library-header {
  padding: 1rem;
  border-bottom: 1px solid var(--border-dark);
}

.library-title {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;
}

.library-content {
  overflow-y: auto;
  padding: 1rem;
}

.component-group {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: space-between;
}

.group-title {
  font-size: var(--text-12);
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.component-item {
  padding: 0.75rem;
  border: 1px solid var(--border-dark);
  border-radius: 0.5rem;
  cursor: move;
  user-select: none;
  transition: all 0.2s ease;
  width: calc(50% - 0.5rem);

  &:hover {
    border-color: var(--primary-color);
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
}

.component-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.component-icon {
  width: 1rem;
  height: 1rem;
  color: var(--text-regular);
}

.component-label {
  font-size: var(--text-12);
  color: var(--text-primary);
}

/* 中间设计区域 */
.design-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.design-header {
  padding: 1rem;
  background-color: var(--bg-page);
  border-bottom: 1px solid var(--border-dark);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.design-title {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;

  .design-title-icon {
    margin-right: 0.5rem;
    border: 1px solid var(--border-dark);
    display: inline-block;
    border-radius: 4px;
    cursor: pointer;
    width: 24px;
    height: 24px;
    line-height: 24px;
    text-align: center;

    &.active {
      border-color: var(--primary-color);

      :deep(use) {
        fill: var(--primary-color);
      }
    }

    &:hover {
      border-color: var(--primary-color);
    }
  }
}

.header-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.test-btn {
  padding: 0.5rem 1rem;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: var(--text-12);
  cursor: pointer;
  transition: background-color 0.2s ease;
  white-space: nowrap;

  &:hover {
    opacity: 0.9;
  }

  &.save-btn {
    background-color: #10b981; // 绿色
  }

  &.load-btn {
    background-color: #3b82f6; // 蓝色
  }

  &.backend-btn {
    background-color: #8b5cf6; // 紫色
  }

  &.export-btn {
    background-color: #f59e0b; // 橙色
  }

  &.clear-btn {
    background-color: #ef4444; // 红色
  }
}

.design-content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  height: 100%;
}

.form-canvas {
  min-height: 100%;
  overflow-y: visible;
  background-color: var(--bg-page);
  border-radius: 0.5rem;
  border: 2px dashed var(--border-dark);
  padding: 1.5rem;
  transition: all 0.2s ease;
  /* 确保拖拽事件能正常工作 */
  pointer-events: auto;

  &.canvas-drag-over {
    border-color: var(--primary-color);
    background-color: var(--bg-page);
  }

  &.mobile-form-canvas {
    width: 350px;
    margin: 0 auto;
  }
}

.empty-state {
  text-align: center;
  padding: 5rem 0;
}

.empty-title {
  color: var(--text-regular);
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
}

.empty-subtitle {
  color: var(--text-regular);
  font-size: var(--text-12);
}

.form-components {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;

  .mobile-form {
    width: 100%;
    margin-bottom: 8px;
    min-height: 90px;
    .form-item {
      min-height: auto;
    }
  }

  .w-full {
    width: 100% !important;
  }

  .form-item-container-title {
    width: 100% !important;
  }

  .pc-form {
    width: calc(50% - 4px);
    margin-bottom: 8px;
    min-height: 90px;
    .form-item {
      min-height: auto;
    }
  }
}

.form-item {
  position: relative;
  padding: 10px;
  padding-top: 0;
  border: 1px solid var(--border-dark);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  position: relative;
  cursor: grab; /* 改为抓取光标 */
  user-select: none; /* 防止文本选择 */
  min-height: auto;
  height: 100%;

  // 预览模式的表单项样式
  .preview-form-item {
    opacity: 0.8; /* 视觉上显示为禁用状态 */

    // 只禁用表单控件内部的交互，但允许拖拽事件穿透到父元素
    :deep(input),
    :deep(textarea),
    :deep(select),
    :deep(.el-input__inner),
    :deep(.el-textarea__inner),
    :deep(.el-select),
    :deep(.el-date-editor),
    :deep(.el-upload),
    :deep(.el-button) {
      pointer-events: none !important;
      cursor: default !important;
      user-select: none !important;
    }

    // 确保拖拽事件能够正确传播
    &:hover {
      :deep(input),
      :deep(textarea),
      :deep(select),
      :deep(.el-input__inner),
      :deep(.el-textarea__inner),
      :deep(.el-select),
      :deep(.el-date-editor),
      :deep(.el-upload),
      :deep(.el-button) {
        pointer-events: none !important;
      }
    }

    :deep(.user-select-search-item) {
      background-color: var(--disabled-color) !important;
      pointer-events: none !important;
    }
  }

  // 拖拽时的特殊处理 - 确保拖拽事件能正确传播
  &.form-item-drag-over {
    .preview-form-item {
      :deep(input),
      :deep(textarea),
      :deep(select),
      :deep(.el-input__inner),
      :deep(.el-textarea__inner),
      :deep(.el-select),
      :deep(.el-date-editor),
      :deep(.el-upload),
      :deep(.el-button),
      :deep(.user-select-search-item) {
        pointer-events: none !important;
        cursor: copy !important;
      }
    }
  }

  &:hover {
    border-color: var(--primary-color);

    .form-item-delete {
      opacity: 1;
    }

    .form-item-open {
      opacity: 1;
    }
  }

  &.form-item-selected {
    border-color: var(--primary-color);
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  }

  &.form-item-dragging {
    opacity: 0.6;
    transform: scale(0.95);
    cursor: grabbing !important;
    z-index: 1000;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }

  &.form-item-drag-over {
    border-color: var(--primary-color) !important;
    background-color: var(--primary-color-8);
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
    transform: translateY(-2px);

    &::before {
      content: '';
      position: absolute;
      top: -4px;
      left: -2px;
      right: -2px;
      height: 4px;
      background: linear-gradient(
        90deg,
        var(--primary-color),
        var(--primary-color)
      );
      border-radius: 2px;
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
      animation: pulse-line 1.5s ease-in-out infinite;
    }

    &::after {
      content: '在此处插入';
      position: absolute;
      top: -24px;
      left: 50%;
      transform: translateX(-50%);
      background-color: var(--primary-color);
      color: white;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 10px;
      white-space: nowrap;
      z-index: 10;
    }
  }

  .radio-dictionary-default-value {
    display: flex;
    justify-content: flex-end;
    color: var(--text-placeholder);
  }
}

.form-item-header {
  position: absolute;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 20px;
  margin-bottom: 0.5rem;
  z-index: 99;
}

.form-item-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.drag-handle {
  width: 1rem;
  height: 1rem;
  color: var(--text-regular);
  cursor: grab;
  opacity: 1;
  transition: all 0.2s ease;
  padding: 2px;
  border-radius: 2px;

  &:hover {
    color: var(--text-regular);
    background-color: #f3f4f6;
  }

  &:active {
    cursor: grabbing;
    color: var(--text-primary);
  }
}

.form-item-label {
  font-size: var(--text-12);
  font-weight: 500;
  color: var(--text-primary);

  .required {
    font-size: var(--text-12);
    color: var(--error-color);
  }
}

.form-item-delete {
  opacity: 0;
  color: var(--error-color);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: var(--error-color);
  }
}

.form-item-open {
  opacity: 1;
  color: var(--icon-regular);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-right: 8px;

  .close {
    color: var(--text-placeholder);
    fill: var(--text-placeholder);
  }

  &:hover {
    color: var(--text-placeholder);
  }
}

.delete-icon {
  width: 1rem;
  height: 1rem;
}

/* 右侧属性面板 */
.properties-panel {
  width: 300px;
  background-color: var(--bg-page);
  border-left: 1px solid var(--border-dark);
  display: flex;
  flex-direction: column;
}

.properties-header {
  padding: 1rem;
  border-bottom: 1px solid var(--border-dark);
}

.properties-title {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;
}

.properties-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.no-selection {
  text-align: center;
  padding: 2.5rem 0;
  color: var(--text-regular);
}

.properties-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.property-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;

  .property-group-child {
    padding-left: 20px;
  }

  :deep(.el-form-item) {
    margin-bottom: 0;
  }

  :deep(.dialog-form-item) {
    &::after {
      display: none;
    }
  }
}

.property-label {
  display: block;
  font-size: var(--text-12);
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.property-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-dark);
  border-radius: 0.375rem;
  font-size: var(--text-12);

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
}

.property-checkbox {
  border-radius: 0.25rem;
  border: 1px solid var(--border-dark);

  &:focus {
    box-shadow: 0 0 0 2px var(--primary-color);
  }
}

.checkbox-text {
  font-size: var(--text-12);
  color: var(--text-primary);
}

/* 业务场景样式 */
.business-scenario {
  // margin-bottom: 1.5rem;
  border: 1px solid var(--border-light);
  border-radius: 0.5rem;
  overflow: hidden;

  &:last-child {
    margin-bottom: 0;
  }
}

.scenario-header {
  background-color: var(--bg-light);
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-light);
}

.scenario-title {
  font-size: var(--text-14);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.25rem 0;
}

.scenario-description {
  font-size: var(--text-12);
  color: var(--text-regular);
  margin: 0;
  line-height: 1.4;
}

/* .scenario-properties {
  padding: 1rem;
} */

/* 单选组样式 */
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* 文件示例配置 */
.file-example-config {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 选项配置 */
.options-config {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid var(--border-dark);
  border-radius: 0.375rem;
  font-size: var(--text-12);

  &:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
}

.option-remove {
  color: var(--error-color);
  background: none;
  border: none;
  cursor: pointer;

  &:hover {
    color: var(--error-color);
  }
}

.remove-icon {
  width: 1rem;
  height: 1rem;
}

.add-option-btn {
  width: 100%;
  padding: 0.75rem;
  border: 1px dashed var(--border-dark);
  border-radius: 0.375rem;
  background: none;
  color: var(--text-regular);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

// 拖拽时的样式
.dragging {
  opacity: 0.5 !important;
  transform: scale(0.95) !important;
  z-index: 1000 !important;
}

// 尾部拖拽区域样式
.drop-zone-tail {
  width: 100%;
  min-height: 60px;
  margin-top: 16px;
  border: 2px dashed var(--border-dark);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;

  // 添加平滑的出现动画
  animation: slideInUp 0.3s ease-out;
  transform-origin: bottom;

  // 过渡效果
  transition: all 0.2s ease;

  &.drop-zone-active {
    border-color: var(--primary-color);
    background-color: var(--primary-color-8);
    transform: scale(1.02);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);

    .drop-zone-content {
      color: var(--primary-color);
    }

    &::after {
      content: '松开鼠标添加到末尾';
      position: absolute;
      top: -30px;
      left: 50%;
      transform: translateX(-50%);
      background-color: var(--primary-color);
      color: white;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 12px;
      white-space: nowrap;
      z-index: 10;
      animation: bounce 0.5s ease-in-out infinite alternate;
    }
  }

  &:hover {
    border-color: var(--primary-color);

    .drop-zone-content {
      color: var(--primary-color);
    }
  }
}

.drop-zone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--text-regular);
  transition: color 0.2s ease;
}

.drop-zone-icon {
  width: 24px;
  height: 24px;
}

.drop-zone-text {
  font-size: var(--text-12);
  user-select: none;
}

// 动画效果
@keyframes pulse-line {
  0%,
  100% {
    opacity: 1;
    transform: scaleY(1);
  }
  50% {
    opacity: 0.7;
    transform: scaleY(1.2);
  }
}

@keyframes slideInUp {
  0% {
    opacity: 0;
    transform: translateY(20px) scaleY(0.8);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scaleY(1);
  }
}

@keyframes bounce {
  0% {
    transform: translateX(-50%) translateY(0);
  }
  100% {
    transform: translateX(-50%) translateY(-3px);
  }
}

// 滚动条样式
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: var(--bg-page);
}

::-webkit-scrollbar-thumb {
  background: var(--border-dark);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--border-dark);
}
</style>
