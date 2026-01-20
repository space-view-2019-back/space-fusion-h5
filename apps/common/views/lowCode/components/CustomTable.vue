<template>
  <div class="custom-table">
    <!-- 表格标题和操作按钮 -->
    <div class="table-header">
      <div class="table-title">
        <span class="title-text">{{ label }}</span>
      </div>

      <div class="default-btn" v-if="config.props.type == 'templateTable'">
        <Button size="small" @click="showSubTableDialog">表格模版配置</Button>
      </div>
    </div>

    <!-- 表格内容区域 -->
    <div
      class="table-content"
      :class="{
        'table-drag-over': isDragOver,
      }"
      @dragover.prevent="handleTableDragOver"
      @dragenter.prevent="isDragOver = true"
      @dragleave.prevent="handleTableDragLeave"
      @drop.prevent="handleTableDrop"
      @dragend="handleGlobalDragEnd"
    >
      <!-- 空状态 -->
      <div v-if="tableComponents.length === 0" class="empty-state">
        <div class="empty-drop-zone">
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
            <span class="drop-zone-text">拖动控件到这里</span>
          </div>
        </div>

        <div class="instruction-text">
          <span>拖拽左侧控件/控件组至此处</span>
        </div>
      </div>

      <!-- 有组件时的显示 -->
      <div v-else class="table-components">
        <div
          v-for="(component, index) in tableComponents"
          :key="component.id"
          class="table-item"
          :class="{
            'table-item-selected': selectedComponent?.id === component.id,
            'table-item-dragging': dragState.dragIndex === index,
            'table-item-drag-over': dragState.overIndex === index,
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
          <div class="table-item-header">
            <button class="form-item-open" @click="togglePrint(index)">
              <svg-icon icon-class="open" v-if="component.print" />
              <svg-icon
                icon-class="close2"
                v-else="component.print"
                class="close"
              />
            </button>

            <button
              class="table-item-delete"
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

          <!-- 组件内容 -->
          <div class="component-content">
            <div class="component-preview">
              <div>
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
                  :disabled="true"
                  :required="component.required"
                  :placeholder="component.placeholder"
                  :system-id="appStore.systemId"
                  label-position="top"
                  :inputFullWidth="true"
                  class="preview-form-item"
                  :class="
                    component.type == 'userSelectSearch'
                      ? 'user-select-search-item'
                      : ''
                  "
                  :limit="component.props?.isLimit ? component.props.limit : ''"
                />

                <!-- 时间段兼容性 & 支持时长展示 -->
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
            </div>
          </div>
        </div>

        <!-- 尾部拖拽区域 -->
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

    <Dialog
      v-model:visible="dialogVisible"
      title="默认表格数据"
      append-to-body
      :fullscreen="true"
      width="60%"
    >
      <div
        class="sub-table-dialog-content flex w-full justify-between"
        ref="subTableDialogContent"
      >
        <div class="flex-1 overflow-hidden">
          <div class="sub-table-header">
            <div>列</div>

            <div class="toolbar">
              <!-- 合并工具栏 -->
              <div class="merge-toolbar">
                <Button
                  :type="
                    cellMergeInstance?.isMergeMode?.value
                      ? 'primary'
                      : 'default'
                  "
                  size="small"
                  @click="cellMergeInstance?.toggleMergeMode?.()"
                >
                  {{
                    cellMergeInstance?.isMergeMode?.value
                      ? '退出合并模式'
                      : '进入合并模式'
                  }}
                </Button>

                <template v-if="cellMergeInstance?.isMergeMode?.value">
                  <Button
                    type="success"
                    size="small"
                    :disabled="
                      !cellMergeInstance?.hasSelection?.value ||
                      cellMergeInstance?.selectedCellCount?.value < 2
                    "
                    @click="cellMergeInstance?.mergeCells?.()"
                  >
                    合并单元格 ({{
                      cellMergeInstance?.selectedCellCount?.value
                    }})
                  </Button>

                  <Button
                    type="warning"
                    size="small"
                    :disabled="!cellMergeInstance?.hasSelection?.value"
                    @click="cellMergeInstance?.unMergeCells?.()"
                  >
                    取消合并
                  </Button>

                  <Button
                    type="danger"
                    size="small"
                    :disabled="
                      cellMergeInstance?.mergeList?.value?.length === 0
                    "
                    @click="cellMergeInstance?.clearAllMerges?.()"
                  >
                    清除所有合并
                  </Button>
                </template>
              </div>
              <Button
                size="small"
                @click="copyColumnTemplate"
                class="copy-column-template-btn"
              >
                复制输入模板
              </Button>

              <Button
                size="small"
                @click.stop="handleAddColumn"
                v-if="!cellMergeInstance?.isMergeMode?.value"
              >
                添加列
              </Button>
            </div>
          </div>

          <div class="content">
            <div class="sub-table-label">行</div>
            <SubTable
              ref="subTableRef"
              :config="config"
              :visible="dialogVisible"
              show-type="create"
              :subDataList="subDataList"
              :height="subTableDialogContentHeight - 40"
              :mergeCells="mergeData"
              @change-table-data="handleChangeTableData"
            />
          </div>
        </div>
        <!-- <div class="merge-container">
          <div class="merge-header">
            <div class="merge-title">
              <svg
                class="merge-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 0v10m0-10a2 2 0 012 2v6a2 2 0 01-2 2m-6 0H9"
                />
              </svg>
              <span>合并配置</span>
            </div>
            <Button
              size="small"
              type="primary"
              @click="addMergeRule"
              class="add-merge-btn"
            >
              <svg
                class="btn-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              添加规则
            </Button>
          </div>

          <div class="merge-content">
            <div v-if="mergeData.length === 0" class="merge-empty">
              <svg
                class="empty-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <p class="empty-text">暂无合并规则</p>
              <p class="empty-hint">点击"添加规则"开始配置</p>
            </div>

            <div v-else class="merge-list">
              <div class="merge-list-header">
                <div class="header-cell">行</div>
                <div class="header-cell">列</div>
                <div class="header-cell">行数</div>
                <div class="header-cell">列数</div>
                <div class="header-cell header-action">操作</div>
              </div>

              <div
                class="merge-item"
                v-for="(item, index) in mergeData"
                :key="index"
              >
                <Input
                  v-model.number="item.row"
                  type="number"
                  placeholder="0"
                  class="merge-input"
                />
                <Input
                  v-model.number="item.col"
                  type="number"
                  placeholder="0"
                  class="merge-input"
                />
                <Input
                  v-model.number="item.rowspan"
                  type="number"
                  placeholder="1"
                  class="merge-input"
                />
                <Input
                  v-model.number="item.colspan"
                  type="number"
                  placeholder="1"
                  class="merge-input"
                />
                <button
                  class="delete-merge-btn"
                  @click="removeMergeRule(index)"
                  title="删除"
                >
                  <svg
                    class="delete-merge-icon"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div> -->
      </div>

      <template #footer>
        <div>
          <Button @click="dialogVisible = false">取消</Button>
          <Button @click="handleSaveDefaultTableData" type="primary">
            保存
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onMounted, reactive, ref } from 'vue'

import { ElMessage, rowProps } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  Input,
} from '../../../../../packages/ui'
import { useAppStore, useLowCode } from '../../../store'
import SubTable from '../../LowCodeView/components/SubTable.vue'
import { fallbackCopyText } from '../../LowCodeView/hooks'

// 使用 FormComponent 类型作为 TableComponent
type TableComponent = any

// 拖拽类型枚举
enum DragType {
  COMPONENT_LIBRARY = 'component-library',
  TABLE_SORT = 'table-sort',
}

const appStore = useAppStore()
const lowCodeStore = useLowCode()

// 定义 props
const props = defineProps<{
  modelValue?: TableComponent[]
  label: string
  config: any
  isMobile: boolean
}>()

// 定义 emits
const emits = defineEmits<{
  'update:modelValue': [value: TableComponent[]]
  selectSubTableItem: [component: TableComponent]
}>()

// 双向绑定的计算属性
const tableComponents = computed({
  get: () => props.modelValue || [],
  set: (value: TableComponent[]) => {
    emits('update:modelValue', value)
  },
})

const selectedComponent = ref<TableComponent | null>(null)
const isDragOver = ref(false)
const draggedComponent = ref<any>(null)
const isDragging = ref(false)

const mergeData = ref<any>([])

// 拖拽状态
const dragState = reactive({
  dragIndex: -1,
  overIndex: -1,
})

const subDataList = computed(() => {
  return props.config.props?.defaultTableData
    ? {
        [props.config.tableConfig.tableName]:
          props.config.props?.defaultTableData,
      }
    : {}
})

onMounted(() => {
  mergeData.value = props.config.props?.defaultTableMergeCells || []
})

const defaultTableData = ref<any[]>([])
const dialogVisible = ref(false)
const subTableDialogContent = ref<any>(null)
const subTableRef = ref<any>(null)
const cellMergeInstance = computed(() => subTableRef.value?.cellMergeInstance)

const { height: subTableDialogContentHeight } = useElementSize(
  subTableDialogContent
)
const handleChangeTableData = (data: any) => {
  defaultTableData.value = data.tableData || []

  // 同步合并数据到合并配置中
  if (data.mergeCells !== undefined) {
    mergeData.value = data.mergeCells || []
    console.log('合并配置已同步:', mergeData.value)
  }

  console.log(defaultTableData.value, '==defaultTableData.value==')
}

// 生成随机id
const generateId = () =>
  'component_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)

const showSubTableDialog = () => {
  props.config.subTableComponents.forEach((item: any) => {
    if (!item.fieldName) {
      item.fieldName = generateId()
      item.controlConfig = { ...item }
    }
  })

  props.config.tableConfig = {
    tableName: props.config.tableConfig?.tableName || generateId(),
    controls: props.config.subTableComponents,
  }

  console.log(props.config, 'props.config')

  dialogVisible.value = true
}

const togglePrint = (index: number) => {
  tableComponents.value[index].print = !tableComponents.value[index].print
}

const handleSaveDefaultTableData = () => {
  console.log(defaultTableData.value, 'defaultTableData.value')
  const data = JSON.parse(JSON.stringify(defaultTableData.value))
  dialogVisible.value = false
  setTimeout(() => {
    props.config.props = {
      ...props.config.props,
      defaultTableData: data,
      defaultTableMergeCells: mergeData.value,
    }
    console.log(props.config.props, 'props.config.props ----------')
  }, 300)
}

// 添加合并规则
const addMergeRule = () => {
  mergeData.value.push({
    row: 0,
    col: 0,
    rowspan: 1,
    colspan: 1,
  })
}

// 删除合并规则
const removeMergeRule = (index: number) => {
  mergeData.value.splice(index, 1)
}

// 组件校验函数
const validateComponentForTable = (component: any): boolean => {
  // 检查是否在禁止的组件类型列表中
  if (stopComponentTypes.includes(component.type)) {
    ElMessage.warning('该组件不能添加到子表格中')
    return false
  }

  // 检查input组件的特殊类型
  if (
    component.type === 'input' &&
    (component.defaultProps.isInfo || component.defaultProps.type == 'phone')
  ) {
    ElMessage.warning('该组件不能添加到子表格中')
    return false
  }

  // 检查select组件的特殊类型
  if (
    component.type === 'select' &&
    component.defaultProps.type == 'departmentSelect'
  ) {
    ElMessage.warning('该组件不能添加到子表格中')
    return false
  }

  return true
}

// 拖拽事件处理
const handleTableDragOver = (event: DragEvent) => {
  // 阻止事件冒泡
  event.stopPropagation()

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

const handleTableDragLeave = (event: DragEvent) => {
  // 阻止事件冒泡
  event.stopPropagation()

  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = event.clientX
  const y = event.clientY

  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    isDragOver.value = false
  }
}

const handleGlobalDragEnd = () => {
  isDragging.value = false
  isDragOver.value = false
  draggedComponent.value = null
  console.log('🔄 全局拖拽结束，重置状态')
}

const isDateRange = (component: any) => {
  return (
    component.type == 'datePicker' &&
    (component.props.type == 'daterange' ||
      component.props.type == 'datetimerange')
  )
}

const validateTemplateComponentForTable = (component: any): boolean => {
  if (props.config.props.type != 'templateTable') {
    return true
  }

  // 检查是否在禁止的组件类型列表中
  if (component.type == 'input') {
    if (component.defaultProps.type != 'textarea') {
      ElMessage.warning('模板表格中只支持文本域')
      return false
    }
  } else {
    ElMessage.warning('模板表格中只支持文本域')
    return false
  }
  return true
}

const stopComponentTypes = [
  'title',
  'subTable',
  'radio',
  'checkbox',
  'uploadImage',
  'uploadFile',
]
const handleTableDrop = (event: DragEvent) => {
  // 阻止事件冒泡，防止上级组件也处理相同事件
  event.stopPropagation()

  const target = event.target as HTMLElement
  if (target && target.closest('.drop-zone-tail')) {
    console.log('🚫 拖拽事件被尾部区域处理，跳过表格处理')
    return
  }

  isDragOver.value = false
  isDragging.value = false

  // 从外部拖拽进来的组件
  if (event.dataTransfer) {
    const dragType = event.dataTransfer.getData('dragType')
    const componentData = event.dataTransfer.getData('componentData')
    if (dragType === DragType.COMPONENT_LIBRARY && componentData) {
      try {
        const component = JSON.parse(componentData)

        // 使用校验函数
        if (!validateComponentForTable(component)) {
          return
        }

        // 模板表格校验函数
        if (!validateTemplateComponentForTable(component)) {
          return
        }

        const newComponent: TableComponent = {
          id: generateId(),
          type: component.type,
          label: component.label,
          placeholder: `请输入${component.label}`,
          required: false,
          print: true,
          props: { ...component.defaultProps, print: true },
        }

        let insertIndex: number
        if (dragState.overIndex >= 0) {
          insertIndex = dragState.overIndex
        } else {
          insertIndex = tableComponents.value.length
        }

        const newComponents = [...tableComponents.value]
        newComponents.splice(insertIndex, 0, newComponent)
        tableComponents.value = newComponents
        selectedComponent.value = newComponent
        dragState.dragIndex = -1
        dragState.overIndex = -1

        console.log(
          `🎯 新组件${newComponent}已添加到位置 ${insertIndex}，当前共 ${tableComponents.value.length} 个组件`
        )

        console.log(component, 'component')
      } catch (error) {
        console.error('解析组件数据失败:', error)
      }
    }
  }
}

// 表格内排序拖拽
const onDragStart = (e: DragEvent, index: number) => {
  dragState.dragIndex = index
  if (e.dataTransfer) {
    e.dataTransfer.setData('dragType', DragType.TABLE_SORT)
    e.dataTransfer.setData('dragIndex', index.toString())
    // 设置允许的拖拽效果
    e.dataTransfer.effectAllowed = 'move'
  }
  console.log('🔄 开始拖拽排序，索引:', index)
}

const onDragOver = (e: DragEvent, index: number) => {
  e.preventDefault()
  // 阻止事件冒泡
  e.stopPropagation()

  // 检查拖拽类型
  const dragType = e.dataTransfer?.getData('dragType')

  if (dragType === DragType.COMPONENT_LIBRARY) {
    // 从控件库拖拽到表格区域
    dragState.overIndex = index
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy'
    }
    console.log('🎯 控件库拖拽悬停到表格项，索引:', index)
  } else if (dragType === DragType.TABLE_SORT || dragState.dragIndex !== -1) {
    // 表格内部排序拖拽 - 如果dragType是TABLE_SORT或者dragIndex不为-1，都认为是内部排序
    if (dragState.dragIndex !== index) {
      dragState.overIndex = index
    }
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move'
      e.dataTransfer.effectAllowed = 'move'
    }
    console.log(
      '🔄 表格排序拖拽悬停，索引:',
      index,
      '拖拽索引:',
      dragState.dragIndex,
      '悬停索引:',
      dragState.overIndex
    )
  }
}

const onDrop = (e: DragEvent, dropIndex: number) => {
  if (!e || !e.target) {
    return
  }
  e.preventDefault()
  // 阻止事件冒泡
  e.stopPropagation()

  const dragType = e.dataTransfer?.getData('dragType')

  if (dragType === DragType.COMPONENT_LIBRARY) {
    // 从控件库拖拽到表格区域
    const componentData = e.dataTransfer?.getData('componentData')
    if (componentData) {
      try {
        const component = JSON.parse(componentData)

        // 使用校验函数
        if (!validateComponentForTable(component)) {
          return
        }

        // 模板表格校验函数
        if (!validateTemplateComponentForTable(component)) {
          return
        }

        const newComponent: TableComponent = {
          id: generateId(),
          type: component.type,
          label: component.label,
          placeholder: `请输入${component.label}`,
          required: false,
          print: true,
          props: { ...component.defaultProps, print: true },
        }

        // 插入到指定位置
        const newComponents = [...tableComponents.value]
        newComponents.splice(dropIndex, 0, newComponent)
        tableComponents.value = newComponents
        selectedComponent.value = newComponent
        dragState.overIndex = -1
        isDragOver.value = false

        console.log(
          `🎯 新组件已插入到表格位置 ${dropIndex}，当前共 ${tableComponents.value.length} 个组件`
        )
      } catch (error) {
        console.error('解析组件数据失败:', error)
      }
    }
  } else if (dragType === DragType.TABLE_SORT || dragState.dragIndex !== -1) {
    // 表格内部排序拖拽 - 如果dragType是TABLE_SORT或者dragIndex不为-1，都认为是内部排序
    const dragIndex = dragState.dragIndex
    if (dragIndex !== -1 && dragIndex !== dropIndex) {
      const items = [...tableComponents.value]
      const draggedItem = items.splice(dragIndex, 1)[0]
      items.splice(dropIndex, 0, draggedItem)
      tableComponents.value = items
      console.log(
        `🔄 表格内部排序完成：从位置 ${dragIndex} 移动到位置 ${dropIndex}`
      )
    }
    dragState.dragIndex = -1
    dragState.overIndex = -1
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

const onDragEnd = () => {
  console.log('🏁 拖拽结束，重置状态')
  dragState.dragIndex = -1
  dragState.overIndex = -1
  isDragging.value = false
}

// 尾部拖拽区域处理
const handleTailDragOver = (event: DragEvent) => {
  event.preventDefault()
  event.stopPropagation()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
  isDragOver.value = true
  dragState.overIndex = -1
  console.log('🎯 悬停在尾部拖拽区域')
}

const handleTailDrop = (event: DragEvent) => {
  event.preventDefault()
  event.stopPropagation()

  isDragOver.value = false
  isDragging.value = false

  if (event.dataTransfer) {
    const dragType = event.dataTransfer.getData('dragType')
    const componentData = event.dataTransfer.getData('componentData')

    if (dragType === DragType.COMPONENT_LIBRARY && componentData) {
      try {
        const component = JSON.parse(componentData)

        // 使用校验函数
        if (!validateComponentForTable(component)) {
          return
        }

        // 模板表格校验函数
        if (!validateTemplateComponentForTable(component)) {
          return
        }

        const newComponent: TableComponent = {
          id: generateId(),
          type: component.type,
          label: component.label,
          placeholder: `请输入${component.label}`,
          required: false,
          props: { ...component.defaultProps },
        }

        tableComponents.value = [...tableComponents.value, newComponent]
        selectedComponent.value = newComponent
        dragState.dragIndex = -1
        dragState.overIndex = -1

        console.log(
          `🎯 新组件已添加到末尾，当前共 ${tableComponents.value.length} 个组件`
        )
      } catch (error) {
        console.error('解析组件数据失败:', error)
      }
    }
  }
}

// 组件操作
const selectComponent = (component: TableComponent) => {
  selectedComponent.value = component
  console.log('选中组件:', selectedComponent.value)
  emits('selectSubTableItem', selectedComponent.value)
}

const removeComponent = (index: number) => {
  if (selectedComponent.value?.id === tableComponents.value[index].id) {
    selectedComponent.value = null
  }
  const newComponents = [...tableComponents.value]
  newComponents.splice(index, 1)
  tableComponents.value = newComponents
  console.log('删除组件，索引:', index)
}

const copyColumnTemplate = () => {
  // 实现复制文本到剪贴板
  const text = '{{{bank}}}'
  if (text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
      ElMessage.success('复制成功')
    } else {
      fallbackCopyText(text)
    }
  }
}

/**
 * 添加新列
 */
const handleAddColumn = () => {
  // 防止重复触发
  if (isAddingColumn) {
    return
  }
  isAddingColumn = true

  // 获取当前列数作为新列标签
  const columnCount = props.config.tableConfig?.controls?.length || 0
  const newColumnLabel = `列${columnCount + 1}`

  // 创建新列组件（默认为 input 类型，支持模板表格的 textarea）
  let newColumnType = 'input'
  let newColumnProps: any = {
    autosize: {
      minRows: 1,
      maxRows: 12,
    },
    type: 'textarea',
    dataType: 'custom',
    print: true,
  }

  // 如果是模板表格，默认使用 textarea
  if (props.config.props?.type === 'templateTable') {
    newColumnProps.type = 'textarea'
  }

  const newFieldName = generateId()
  const newColumnId = generateId()

  // 创建完整的列对象
  const newColumn = {
    id: newColumnId,
    type: newColumnType,
    label: newColumnLabel,
    placeholder: `请输入${newColumnLabel}`,
    required: false,
    print: true,
    fieldName: newFieldName,
    // controlConfig 应该是整个列对象的副本（与 showSubTableDialog 中的逻辑一致）
    controlConfig: {
      type: newColumnType,
      label: newColumnLabel,
      placeholder: `请输入${newColumnLabel}`,
      required: false,
      props: { ...newColumnProps },
      multiple: false,
    },
    props: newColumnProps,
  }

  // 创建新列的 tableComponent 版本
  const newTableComponent: TableComponent = {
    id: newColumnId,
    type: newColumnType,
    label: newColumn.label,
    placeholder: newColumn.placeholder,
    required: false,
    print: true,
    props: { ...newColumnProps },
  }

  // 添加列配置（使用不可变更新）
  const updatedSubTableComponents = [
    ...(props.config.subTableComponents || []),
    newColumn,
  ]

  // 同时更新 tableComponents
  const updatedTableComponents = [...tableComponents.value, newTableComponent]

  // 一次性更新所有数据，避免触发多次响应式更新
  props.config.subTableComponents = updatedSubTableComponents
  tableComponents.value = updatedTableComponents

  // 更新表格配置（在新对象上更新）
  props.config.tableConfig = {
    tableName: props.config.tableConfig?.tableName || generateId(),
    controls: updatedSubTableComponents,
  }

  // 如果对话框已打开，更新默认表格数据
  if (dialogVisible.value) {
    // 为每一行数据添加新字段
    let updatedDefaultTableData: any[] = []
    if (defaultTableData.value && Array.isArray(defaultTableData.value)) {
      updatedDefaultTableData = defaultTableData.value.map((row: any) => ({
        ...row,
        [newFieldName]: '',
        _id: row._id || generateId(), // 确保每行有唯一 ID
      }))
    } else {
      // 如果没有数据，创建默认行
      updatedDefaultTableData = [
        {
          _id: generateId(),
          [newFieldName]: '',
        },
      ]
    }

    defaultTableData.value = updatedDefaultTableData

    // 更新 subDataList
    if (props.config.props) {
      props.config.props = {
        ...props.config.props,
        defaultTableData: [...updatedDefaultTableData],
      }
    }
  }

  // 重置防抖标志（延迟一下，确保不会立即再次触发）
  setTimeout(() => {
    isAddingColumn = false
  }, 500)
}

const addComponent = () => {
  // 添加默认组件
  const newComponent: TableComponent = {
    id: generateId(),
    type: 'input',
    label: '单行输入框',
    placeholder: '请输入',
    required: false,
    props: {},
  }
  tableComponents.value = [...tableComponents.value, newComponent]
  selectedComponent.value = newComponent
}

// 防止重复添加列的标志
let isAddingColumn = false

const copyTable = () => {
  console.log('复制表格')
  // 实现复制逻辑
}

const deleteTable = () => {
  console.log('删除表格')
  // 实现删除逻辑
}

// 暴露方法供父组件使用
defineExpose({
  selectedComponent,
  clearTable: () => {
    tableComponents.value = []
    selectedComponent.value = null
  },
})
</script>

<style scoped lang="scss">
.custom-table {
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background-color: var(--bg-page);
  overflow: visible;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  height: 40px;
  border-bottom: 1px solid var(--border-dark);
  background-color: var(--bg-light);

  &:hover {
    .default-btn {
      display: block;
    }
  }

  .default-btn {
    margin-right: 20px;
  }
}

.table-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.title-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--bg-hover);
  }
}

.action-icon {
  width: 14px;
  height: 14px;
  color: var(--text-regular);
}

.copy-btn:hover .action-icon {
  color: var(--primary-color);
}

.delete-btn:hover .action-icon {
  color: var(--error-color);
}

.table-content {
  min-height: 200px;
  padding: 16px;
  transition: all 0.2s ease;
  overflow: visible;

  &.table-drag-over {
    background-color: var(--primary-color-8);
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 0;
}

.empty-drop-zone {
  width: 100%;
  min-height: 80px;
  border: 2px dashed var(--border-dark);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--primary-color-8);
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    background-color: var(--primary-color-8);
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
  font-size: 14px;
  user-select: none;
}

.add-section {
  width: 100%;
  display: flex;
  justify-content: center;
}

.add-btn {
  padding: 8px 16px;
  border: 1px dashed var(--border-dark);
  border-radius: 4px;
  background: none;
  color: var(--text-regular);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

.instruction-text {
  text-align: center;
  color: var(--text-regular);
  font-size: 12px;
}

.table-components {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: auto;
}

.table-item {
  position: relative;
  padding: 12px;
  border: 1px solid var(--border-dark);
  border-radius: 6px;
  background-color: var(--bg-page);
  transition: all 0.2s ease;
  cursor: grab;
  user-select: none;

  // 预览模式的表单项样式
  .component-preview {
    // 只禁用表单控件内部的交互，但允许拖拽事件穿透到父元素
    input,
    textarea,
    select,
    .preview-input,
    .preview-textarea,
    .preview-select {
      pointer-events: none !important;
      cursor: default !important;
      user-select: none !important;
    }

    .checkbox-item,
    .radio-item {
      pointer-events: none !important;
      cursor: default !important;
      user-select: none !important;

      input[type='checkbox'],
      input[type='radio'] {
        pointer-events: none !important;
        cursor: default !important;
      }
    }
  }

  // 拖拽时的特殊处理 - 确保拖拽事件能正确传播
  &.table-item-drag-over {
    .component-preview {
      input,
      textarea,
      select,
      .preview-input,
      .preview-textarea,
      .preview-select,
      .checkbox-item,
      .radio-item {
        pointer-events: none !important;
        cursor: copy !important;
      }
    }
  }

  &:hover {
    border-color: var(--primary-color);

    .table-item-delete {
      opacity: 1;
    }
  }

  &.table-item-selected {
    border-color: var(--primary-color);
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  }

  &.table-item-dragging {
    opacity: 0.6;
    transform: scale(0.95);
    cursor: grabbing !important;
    z-index: 1000;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }

  &.table-item-drag-over {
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
}

.table-item-header {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 99;
  display: flex;
  align-items: center;
}

.table-item-delete {
  opacity: 0;
  color: var(--error-color);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;

  &:hover {
    background-color: var(--error-color-8);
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
  width: 14px;
  height: 14px;
}

.component-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.component-preview {
  width: 100%;
}

.preview-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  font-size: 14px;
  background-color: var(--bg-light);
  color: var(--text-regular);
  cursor: default;
  user-select: none;

  &:focus {
    outline: none;
  }
}

.preview-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  font-size: 14px;
  background-color: var(--bg-light);
  color: var(--text-regular);
  cursor: default;
  user-select: none;
  resize: none;
  font-family: inherit;

  &:focus {
    outline: none;
  }
}

.preview-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border-dark);
  border-radius: 4px;
  font-size: 14px;
  background-color: var(--bg-light);
  color: var(--text-regular);
  cursor: default;
  user-select: none;

  &:focus {
    outline: none;
  }
}

.preview-checkbox {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: default;
  user-select: none;
  font-size: 14px;
  color: var(--text-regular);

  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    cursor: default;
  }
}

.preview-radio {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: default;
  user-select: none;
  font-size: 14px;
  color: var(--text-regular);

  input[type='radio'] {
    width: 16px;
    height: 16px;
    cursor: default;
  }
}

.preview-placeholder {
  width: 100%;
  padding: 8px 12px;
  border: 1px dashed var(--border-dark);
  border-radius: 4px;
  font-size: 14px;
  background-color: var(--bg-light);
  color: var(--text-regular);
  text-align: center;
  user-select: none;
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
  animation: slideInUp 0.3s ease-out;
  transform-origin: bottom;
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

.sub-table-dialog-content {
  height: 85vh;
  gap: 20px;
  background: var(--bg-page);
  padding: 20px;
  border-radius: 16px;

  > .flex-1 {
    background: var(--bg-page);
    backdrop-filter: saturate(180%) blur(20px);
    border-radius: 16px;
    border: 0.5px solid rgba(0, 0, 0, 0.08);
    box-shadow:
      0 4px 16px rgba(0, 0, 0, 0.06),
      0 2px 4px rgba(0, 0, 0, 0.04);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .merge-container {
    display: flex;
    flex-direction: column;
    width: 380px;
    min-width: 380px;
    height: 100%;
    background: var(--fill-base);
    backdrop-filter: saturate(180%) blur(20px);
    border-radius: 16px;
    border: 0.5px solid rgba(0, 0, 0, 0.08);
    box-shadow:
      0 4px 16px rgba(0, 0, 0, 0.06),
      0 2px 4px rgba(0, 0, 0, 0.04);
    overflow: hidden;
  }

  .merge-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    background: var(--fill-base);
    backdrop-filter: saturate(180%) blur(20px);
    border-bottom: 0.5px solid rgba(0, 0, 0, 0.08);
    flex-shrink: 0;
  }

  .merge-title {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 17px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.02em;
    font-family:
      -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
      sans-serif;

    .merge-icon {
      width: 22px;
      height: 22px;
      color: var(--primary-color);
    }
  }

  .add-merge-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
    padding: 8px 16px;
    background: var(--primary-color);
    color: var(--text-white);
    border: none;
    border-radius: 10px;
    transition: all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1);
    box-shadow: 0 2px 8px rgba(0, 122, 255, 0.25);

    .btn-icon {
      width: 16px;
      height: 16px;
    }

    &:hover {
      background: var(--el-color-primary);
      transform: scale(1.02);
      box-shadow: 0 4px 12px rgba(0, 122, 255, 0.35);
    }

    &:active {
      transform: scale(0.98);
    }
  }

  .merge-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.15);
      border-radius: 10px;

      &:hover {
        background: rgba(0, 0, 0, 0.25);
      }
    }
  }

  .merge-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    text-align: center;

    .empty-icon {
      width: 72px;
      height: 72px;
      color: var(--text-placeholder);
      margin-bottom: 20px;
      opacity: 0.6;
    }

    .empty-text {
      font-size: 17px;
      color: var(--text-primary);
      margin: 0 0 10px 0;
      font-weight: 600;
      letter-spacing: -0.02em;
      font-family:
        -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
        sans-serif;
    }

    .empty-hint {
      font-size: 14px;
      color: var(--text-regular);
      margin: 0;
      font-weight: 400;
      font-family:
        -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Text', sans-serif;
    }
  }

  .merge-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .merge-list-header {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr 48px;
    gap: 10px;
    padding: 12px 16px;
    background: rgba(0, 0, 0, 0.03);
    border-radius: 10px;
    border: none;
    margin-bottom: 8px;

    .header-cell {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-regular);
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      font-family:
        -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
        sans-serif;
    }

    .header-action {
      text-align: center;
    }
  }

  .merge-item {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr 48px;
    gap: 10px;
    padding: 14px 16px;
    background: var(--fill-base);
    border-radius: 12px;
    // border: 0.5px solid rgba(0, 0, 0, 0.08);
    transition: all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1);
    align-items: center;
    // box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

    &:hover {
      border-color: rgba(0, 122, 255, 0.3);
      box-shadow:
        0 4px 12px rgba(0, 0, 0, 0.08),
        0 0 0 1px rgba(0, 122, 255, 0.1);

      .delete-merge-btn {
        opacity: 1;
      }
    }

    .merge-input {
      width: 100%;
      font-size: 14px;

      :deep(input) {
        text-align: center;
        font-weight: 500;
        border-radius: 8px;
        // border: 1px solid rgba(0, 0, 0, 0.08);
        font-family:
          -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
          sans-serif;
      }
    }

    .delete-merge-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      background: transparent;
      cursor: pointer;
      border-radius: 8px;
      transition: all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1);
      opacity: 0.5;
      margin: 0 auto;

      &:hover {
        opacity: 1;
        background: rgba(255, 59, 48, 0.1);
        transform: scale(1.1);

        .delete-merge-icon {
          color: var(--error-color);
        }
      }

      &:active {
        transform: scale(0.95);
      }

      .delete-merge-icon {
        width: 18px;
        height: 18px;
        color: var(--text-regular);
        transition: color 0.3s cubic-bezier(0.28, 0.11, 0.32, 1);
      }
    }
  }

  /* 合并工具栏 */
  .merge-toolbar {
    display: flex;
    gap: 8px;
    padding: 12px 24px;
    background-color: var(--fill-light);
    border-bottom: 0.5px solid rgba(0, 0, 0, 0.08);
    align-items: center;
    flex-wrap: wrap;
    transition: all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1);
    flex-shrink: 0;
  }

  .sub-table-header {
    position: relative;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    padding: 20px 24px;
    padding-left: 70px;
    color: var(--text-primary);
    background: var(--fill-light);
    border-bottom: 0.5px solid rgba(0, 0, 0, 0.08);
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1);
    flex-shrink: 0;

    > div:first-child {
      font-size: 17px;
      font-weight: 600;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      font-family:
        -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
        sans-serif;
    }

    :deep(.el-button) {
      font-size: 14px;
      font-weight: 500;
      padding: 8px 16px;
      color: var(--text-white);
      border: none;
      border-radius: 10px;
      transition: all 0.3s cubic-bezier(0.28, 0.11, 0.32, 1);

      &:hover {
        transform: scale(1.02);
      }

      &:active {
        transform: scale(0.98);
      }
    }

    .toolbar {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
  }

  .content {
    display: flex;
    flex: 1;
    background: var(--fill-base);
    overflow: hidden;

    :deep(.sub-table-container) {
      width: calc(100% - 70px) !important;
      background: var(--fill-base);
      overflow-y: auto;

      scrollbar-width: 22px;
      scrollbar-color: var(--fill-darker) var(--fill-light);

      &::-webkit-scrollbar-track {
        background: var(--fill-light) !important;
        border-radius: 4px;
      }

      &::-webkit-scrollbar-thumb {
        background: linear-gradient(
          135deg,
          var(--fill-darker) 0%,
          var(--border-dark) 100%
        ) !important;
        border-radius: 4px;
        transition: background 0.3s ease;

        &:hover {
          background: linear-gradient(
            135deg,
            var(--text-regular) 0%,
            var(--fill-darker) 100%
          ) !important;
        }
      }
    }

    .sub-table-label {
      position: relative;
      display: flex;
      padding: 20px 16px;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      height: 100%;
      min-width: 70px;
      color: var(--text-primary);
      background: var(--fill-light);
      border-right: 0.5px solid rgba(0, 0, 0, 0.08);
      writing-mode: vertical-rl;
      text-orientation: upright;
      letter-spacing: -0.02em;
      font-family:
        -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Display',
        sans-serif;
      transition: all 0.4s cubic-bezier(0.28, 0.11, 0.32, 1);
    }
  }
}

// 优化整个子表格弹窗的外层容器
:deep(.el-dialog) {
  background: var(--bg-page);
  border-radius: 16px;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.15),
    0 5px 20px rgba(0, 0, 0, 0.1);
}

:deep(.el-dialog__body) {
  padding: 0;
  background: transparent;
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

@keyframes shimmer {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@keyframes shimmer-vertical {
  0% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(100%);
  }
}
</style>
