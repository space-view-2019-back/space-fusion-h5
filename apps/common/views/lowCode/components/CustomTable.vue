<template>
  <div class="custom-table">
    <!-- 表格标题和操作按钮 -->
    <div class="table-header">
      <div class="table-title">
        <span class="title-text">{{ label }}</span>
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

              <!-- <div v-if="component.componentType === '3'">
                <CustomFormItem
                  v-if="component.type !== 'subTable'"
                  :label="component.label"
                  label-position="top"
                  :inputFullWidth="true"
                  showType="dialog"
                  :required="component.required"
                  :placeholder="component.placeholder"
                  :formType="component.type as any"
                  :system-id="appStore.systemId"
                  :is-mobile="isMobile"
                  :limit="component.props.isLimit ? component.props.limit : ''"
                />
              </div> -->

              <!-- <input
                v-if="component.type === 'input'"
                type="text"
                :placeholder="component.placeholder || '请输入'"
                class="preview-input"
                disabled
              />


              <textarea
                v-else-if="component.type === 'textarea'"
                :placeholder="component.placeholder || '请输入'"
                class="preview-textarea"
                disabled
                rows="3"
              ></textarea>


              <input
                v-else-if="component.type === 'inputNumber'"
                type="number"
                :placeholder="component.placeholder || '请输入数字'"
                class="preview-input"
                disabled
              />


              <select
                v-else-if="component.type === 'select'"
                class="preview-select"
                disabled
              >
                <option value="">
                  {{ component.placeholder || '请选择' }}
                </option>
              </select>


              <input
                v-else-if="component.type === 'datePicker'"
                type="date"
                class="preview-input"
                disabled
              />


              <div
                v-else-if="component.type === 'checkbox'"
                class="preview-checkbox"
              >
                <label class="checkbox-item">
                  <input type="checkbox" disabled />
                  <span>选项1</span>
                </label>
                <label class="checkbox-item">
                  <input type="checkbox" disabled />
                  <span>选项2</span>
                </label>
              </div>


              <div v-else-if="component.type === 'radio'" class="preview-radio">
                <label class="radio-item">
                  <input type="radio" name="radio" disabled />
                  <span>选项1</span>
                </label>
                <label class="radio-item">
                  <input type="radio" name="radio" disabled />
                  <span>选项2</span>
                </label>
              </div>


              <div v-else class="preview-placeholder">
                {{ component.type }} 控件
              </div> -->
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
  </div>
</template>

<script setup lang="ts">
import { computed, defineEmits, defineProps, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { CustomFormItem } from '../../../../../packages/ui'
import { useAppStore } from '../../../store'

// 使用 FormComponent 类型作为 TableComponent
type TableComponent = any

// 拖拽类型枚举
enum DragType {
  COMPONENT_LIBRARY = 'component-library',
  TABLE_SORT = 'table-sort',
}

const appStore = useAppStore()

// 定义 props
const props = defineProps<{
  modelValue?: TableComponent[]
  label: string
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

// 拖拽状态
const dragState = reactive({
  dragIndex: -1,
  overIndex: -1,
})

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
    (component.defaultProps.isInfo ||
      component.defaultProps.type == 'phone')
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

// 生成唯一ID
const generateId = () =>
  'component_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)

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

        const newComponent: TableComponent = {
          id: generateId(),
          type: component.type,
          label: component.label,
          placeholder: `请输入${component.label}`,
          required: false,
          props: { ...component.defaultProps },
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
          `🎯 新组件已添加到位置 ${insertIndex}，当前共 ${tableComponents.value.length} 个组件`
        )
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
        
        const newComponent: TableComponent = {
          id: generateId(),
          type: component.type,
          label: component.label,
          placeholder: `请输入${component.label}`,
          required: false,
          props: { ...component.defaultProps },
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
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-dark);
  background-color: var(--bg-light);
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

.delete-icon {
  width: 14px;
  height: 14px;
}

.component-content {
  padding-top: 8px;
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
</style>
