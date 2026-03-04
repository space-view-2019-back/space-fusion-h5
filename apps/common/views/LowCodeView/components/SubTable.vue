<template>
  <div class="sub-table-container" ref="subTableContainer">
    <!-- 表格标题 -->
    <div class="sub-table-label" v-if="props.showType != 'create'">
      <span>{{ config.label }}</span>

      <!-- 表单数据录入 -->

      <!-- <span class="sub-table-label-icon">
        <Tooltip content="表单数据录入" placement="bottom">
          <Button size="small" link @click="handleShowFileToDataDialog">
            <svg-icon
              icon-class="plus"
              size="14px"
              color="var(--text-primary)"
            />
          </Button>
        </Tooltip>
      </span> -->
    </div>

    <!-- 表格容器（相对定位，用于蒙层定位） -->
    <div class="table-wrapper" ref="tableWrapper">
      <!-- 表格主体 -->
      <vxe-grid
        ref="gridRef"
        :data="tableData"
        :columns="tableColumns"
        border="none"
        :edit-rules="editRules"
        :merge-cells="cellMerge.mergeList.value"
        show-overflow
        :row-config="{
          isHover: true,
          keyField: '_id',
        }"
        @cell-click="handleRowClick"
      >
        <!-- 自定义序号列 -->
        <template #customSeq="{ $rowIndex }">
          <div v-if="props.showType == 'create'">{{ $rowIndex }}</div>
          <div v-else>{{ $rowIndex + 1 }}</div>
        </template>

        <!-- 空白填充输入框（支持模板） -->
        <template #blankFill="{ row, column }">
          <div>
            <BlankFillInput
              v-if="isTemplate(row, column)"
              v-model="row[column.field]"
              :template="row.templateMap[column.field].value"
              placeholder="请输入"
              :disabled="FormItemIsDisable(column)"
              :mode="FormItemIsDisable(column) ? 'view' : 'answer'"
              v-bind="column.params.props"
              @blank-fill-change="handleBlankFillInputChange(row, column)"
            />

            <Input
              v-model="row[column.field]"
              placeholder="请输入"
              :disabled="FormItemIsDisable(column)"
              v-bind="{
                autosize: { minRows: 1, maxRows: 12 },
                type: 'textarea',
                dataType: 'custom',
              }"
              v-else-if="!appStore.isMobile"
              @change="handleInputChange(row, column)"
            />
          </div>
        </template>

        <!-- 普通输入框 -->
        <template #input="{ row, column }">
          <div>
            <!-- 模板模式：空白填充输入 -->
            <BlankFillInput
              v-if="isTemplate(row, column)"
              v-model="row[column.field]"
              :template="row.templateMap[column.field].value"
              placeholder="请输入"
              :mode="FormItemIsDisable(column) ? 'view' : 'answer'"
              :disabled="FormItemIsDisable(column)"
              v-bind="column.params.props"
              @blank-fill-change="handleBlankFillInputChange(row, column)"
            />

            <!-- PC 端：普通输入框 -->
            <Input
              v-model="row[column.field]"
              placeholder="请输入"
              :disabled="FormItemIsDisable(column)"
              v-bind="column.params.props"
              v-else-if="!appStore.isMobile"
              @change="handleInputChange(row, column)"
            />

            <!-- 移动端：只读显示 -->
            <div v-else class="input-value-box">
              {{ row[column.field] || '-' }}
            </div>
          </div>
        </template>

        <!-- 下拉选择框 -->
        <template #select="{ row, column }">
          <div class="sub-table-select">
            <SelectV2
              v-model="row[column.field]"
              placeholder="请选择"
              :teleported="true"
              popper-class="sub-table-select-popper"
              :options="getOptions(column)"
              :disabled="FormItemIsDisable(column)"
              v-if="!appStore.isMobile"
            />
            <div v-else>
              {{
                column.params.props.options.find(
                  (item: any) => item.value === row[column.field]
                )?.label || '-'
              }}
            </div>
          </div>
        </template>

        <!-- 数字输入框 -->
        <template #inputNumber="{ row, column }">
          <div>
            <InputNumber
              v-model="row[column.field]"
              :precision="
                column.params.decimalPlaces &&
                Number(column.params.decimalPlaces)
              "
              placeholder="请输入"
              :disabled="FormItemIsDisable(column)"
              v-if="!appStore.isMobile"
            />
            <div v-else>{{ row[column.field] || '-' }}</div>
          </div>
        </template>

        <!-- 用户选择器 -->
        <template #userSelectSearch="{ row, column }">
          <div>
            <UserSelectSearch
              v-model="row[column.field]"
              :options="lowCodeStore.userSelect"
              :Base="lowCodeStore"
              :placeholder="column.params.label"
              :userDialogTitle="column.params.label"
              :inputFullWidth="true"
              :disabled="appStore.isMobile || FormItemIsDisable(column)"
              v-if="!appStore.isMobile"
            />
            <div v-else>{{ row[column.field] || '-' }}</div>
          </div>
        </template>

        <!-- 日期选择器 -->
        <template #datePicker="{ row, column }">
          <div>
            <DatePicker
              v-model="row[column.field]"
              :placeholder="column.params.label"
              v-bind="column.params.props"
              :disabled="appStore.isMobile || FormItemIsDisable(column)"
              v-if="!appStore.isMobile"
            />
            <div v-else>{{ row[column.field] || '-' }}</div>
          </div>
        </template>

        <!-- 序号列 -->
        <template #seq="data">
          <div>{{ data.$rowIndex + 1 }}</div>
        </template>

        <!-- 操作列 -->
        <template #operate="{ row }" v-if="isShowAddBtn">
          <div>
            <Button type="danger" size="small" @click="handleDelete(row)">
              删除行
            </Button>
          </div>
        </template>
      </vxe-grid>

      <!-- 合并选择蒙层 -->
      <div
        ref="overlayRef"
        class="merge-overlay"
        v-if="cellMerge.isMergeMode.value && cellMerge.gridRows.value > 0"
        @mousedown.prevent="handleOverlayMouseDown"
        @mousemove.prevent="handleOverlayMouseMove"
        @mouseup.prevent="handleOverlayMouseUp"
        @mouseleave="handleOverlayMouseLeave"
      >
        <div
          v-for="(_, rowIndex) in cellMerge.gridRows.value"
          :key="`row-${rowIndex}`"
          class="merge-overlay-row"
          :style="{
            height: rowHeights[rowIndex] ? `${rowHeights[rowIndex]}px` : '40px',
            flexGrow: 0,
            flexShrink: 0,
          }"
        >
          <div
            v-for="(colName, colIndex) in cellMerge.gridCols.value"
            :key="`cell-${rowIndex}-${colIndex}`"
            class="merge-overlay-cell"
            :class="{
              selected: cellMerge.isCellSelected(rowIndex, colIndex),
              merged: cellMerge.isCellMerged(rowIndex, colIndex),
              'starting-point': cellMerge.isCellStartingPoint(
                rowIndex,
                colIndex
              ),
              operate: colName == 'operate',
            }"
            :style="{
              width: columnWidths[colIndex]?.width
                ? `${columnWidths[colIndex].width}px`
                : 'auto',
              flexGrow: 0,
              flexShrink: 0,
            }"
            :data-row="rowIndex"
            :data-col="colIndex"
          >
            <!-- 单元格内容显示 -->
            <div class="cell-content">
              <!-- {{ cellMerge.getCellValue(rowIndex, colIndex) }} -->
            </div>

            <!-- 合并信息提示 -->
            <div
              v-if="cellMerge.getCellMergeInfo(rowIndex, colIndex)"
              class="merge-info"
            >
              {{
                `${cellMerge.getCellMergeInfo(rowIndex, colIndex).rowspan}×${
                  cellMerge.getCellMergeInfo(rowIndex, colIndex).colspan
                }`
              }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 表格底部操作栏 -->
    <div class="sub-table-footer" v-if="isShowAddBtn">
      <div class="add-row-btn" @click="addRow">
        <svg-icon icon-class="plus" size="14px" />
        添加行
      </div>
    </div>

    <!-- 行编辑对话框（移动端） -->
    <Dialog
      v-model:visible="addOrEditDialogVisible"
      :title="`编辑第${currentRow?.$rowIndex + 1}行数据`"
      append-to-body
      width="100%"
      fullscreen
    >
      <!-- 表单内容 -->
      <div>
        <Form
          ref="formRef"
          :model="rowData"
          :rules="rowDataRules"
          label-width="200px"
          label-position="left"
          v-auto-animate
          :autoItemWidth="true"
          :scrollToError="true"
          :scroll-into-view-options="{
            block: 'center',
            behavior: 'smooth',
          }"
          require-asterisk-position="left"
          class="h-full"
          :style="{
            padding: '0 10px ',
          }"
        >
          <div
            class="sub-table-form-item-dialog flex flex-wrap justify-between pl-[8px]"
          >
            <template v-for="item in infoRowControls" :key="item.id">
              <div :class="[fromClass]" class="dialog-form-blank-item">
                <!-- 模板字段 -->
                <div v-if="isFormItemTemplate(item)">
                  <div class="title">{{ item.label }}</div>
                  <div class="dialog-blank-fill-input-wrapper">
                    <BlankFillInput
                      class="dialog-blank-fill-input"
                      v-model="rowData[item.fieldName]"
                      :template="getFormItemTemplate(item)"
                      :disabled="FormItemIsDisable(item)"
                    />
                  </div>
                </div>

                <!-- 普通表单项 -->
                <CustomFormItem
                  v-else
                  v-model="rowData[item.fieldName]"
                  showType="dialog"
                  :form-type="item.type"
                  v-bind="item.props"
                  :prop="item.fieldName"
                  :label="item.label"
                  :userNicknameMap="item.userNicknameMap"
                  :isMobile="appStore.isMobile"
                  label-position="top"
                  :required="item.required"
                  :placeholder="item.placeholder"
                  :precision="item.decimalPlaces && Number(item.decimalPlaces)"
                  :disabled="FormItemIsDisable(item)"
                  :showSelectBorder="true"
                  :input-full-width="true"
                  :system-id="appStore.systemId"
                  :userDialogTitle="item.placeholder"
                />
              </div>
            </template>
          </div>
        </Form>
      </div>

      <!-- 对话框底部按钮 -->
      <template #footer>
        <div class="subTable-row-data-dialog-footer">
          <Button @click="addOrEditDialogVisible = false" size="small">
            取消
          </Button>
          <Button @click="handleSubmitRowData" type="primary" size="small">
            保存
          </Button>
        </div>
      </template>
    </Dialog>

    <!-- 文件转数据对话框 -->
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  Input,
  InputNumber,
  SelectV2,
  Tooltip,
  UserSelectSearch,
} from '@monorepo/ui'

import { useLowCode } from '../../../store'
import { useAppStore } from '../../../store/modules/app'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { parseBlankTemplate } from '../hooks'
import { useCellMerge } from '../hooks/useCellMerge'
import BlankFillInput from './BlankFillInput.vue'

// ==================== Props & Emits ====================

const props = defineProps<{
  config: any
  subDataList: any
  disabled?: boolean
  showType?: 'add' | 'edit' | 'create' // edit 审批详情页
  height?: number
  mergeCells?: any[]
  visible?: boolean
  currentNode?: any[]
  nodeId?: string
  userSetSubDataList?: any // 详情页面中回显的数据
  isEndProcess?: boolean
  isDetails?: boolean
}>()

const emits = defineEmits<{
  (e: 'changeTableData', data: any): void
}>()

// ==================== Store & Refs ====================

const lowCodeStore = useLowCode()
const appStore = useAppStore()

const subTableContainer = ref<any>(null)
const tableWrapper = ref<any>(null)
const gridRef = ref<any>(null)
const formRef = ref<any>(null)
const fileToDataDialogRef = ref<any>(null)
// ==================== 表格数据管理 ====================

const tableData = ref<any[]>([])
const baseData = ref({})
/**
 * 生成基础数据结构
 * 根据配置的 controls 生成一个空数据对象
 */
const generateBaseData = () => {
  if (!props.config.tableConfig) {
    return
  }

  const baseObj: any = {}
  props.config.tableConfig.controls.forEach((control: any) => {
    // 安全检查：确保 controlConfig 存在且有 multiple 属性
    const isMultiple = control.controlConfig?.multiple
    baseObj[control.fieldName] = isMultiple ? [] : ''
  })

  baseData.value = baseObj
}

/**
 * 生成随机 ID
 */
const generateRandomValue = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

/**
 * 获取表名
 */
const getTableName = () => {
  if (props.config.controlType == 'CUSTOM_TABLE') {
    return props.config.fieldName
  }
  return props.config.tableConfig.tableName
}

// ==================== 表格校验 ====================

/**
 * 全量校验表格数据
 */
const fullValidEvent = async () => {
  const $grid = gridRef.value
  if ($grid) {
    // 先清除所有校验错误
    await $grid.clearValidate()

    // 校验所有单元格，包括未编辑的
    const errMap = await $grid.validate(true)
    if (errMap) {
      console.log(errMap, 'errMap')
      return false
    } else {
      console.log('校验成功')
      return true
    }
  }
}

// ==================== 合并单元格管理 ====================

/**
 * 应用合并单元格配置
 */
const applyMergeCells = (delay = 100) => {
  setTimeout(() => {
    if (gridRef.value && props.mergeCells && props.mergeCells.length > 0) {
      gridRef.value.clearMergeCells()
      gridRef.value.setMergeCells(props.mergeCells)
    }
  }, delay)
}

// 涉及合并的行
const mergedRows = computed(() => {
  if (!Array.isArray(props.mergeCells)) {
    return []
  }

  const rows: any[] = []
  props.mergeCells.forEach((item: any) => {
    rows.push({
      row: item.row,
      col: item.col,
      colspan: item.colspan,
      startRow: item.row,
    })

    // 处理跨行合并
    if (item.rowspan > 1) {
      for (let i = item.row + 1; i < item.rowspan; i++) {
        rows.push({
          row: i,
          col: item.col,
          colspan: item.colspan,
          startRow: item.row,
        })
      }
    }
  })
  return rows
})

// 列的 Key
const columnKey = computed(() => {
  return props.config.tableConfig.controls.map((item: any) => item.fieldName)
})

/**
 * 获取被合并的列 key 值
 */
const getMergedColumnKey = (row: any) => {
  return {
    start: columnKey.value[row.col - 1],
    keys: columnKey.value.slice(row.col, row.colspan),
  }
}

// ==================== 数据同步 ====================

/**
 * 发送表格数据变更消息
 */
const sendMsg = () => {
  if (isUnmounted.value) return

  const key =
    props.config.controlType == 'CUSTOM_TABLE'
      ? props.config.fieldName
      : props.config.tableConfig.tableName

  emits('changeTableData', {
    tableName: key,
    tableData: tableData.value.map((item: any) => {
      // 清理临时字段
      Object.keys(item).forEach((key) => {
        if (key.includes('_KEY')) {
          delete item[key]
        }
      })

      // 处理模板数据，生成 data 属性
      if (item.templateMap) {
        Object.keys(item.templateMap).forEach((fieldName) => {
          const templateInfo = item.templateMap[fieldName]
          if (templateInfo && templateInfo.isTemplate && templateInfo.value) {
            const fieldData = item[fieldName]
            if (Array.isArray(fieldData)) {
              // 将模板中的 {{{bank}}} 占位符替换为数组中的值
              let processedValue = templateInfo.value
              fieldData.forEach((value) => {
                processedValue = processedValue.replace(
                  '{{{bank}}}',
                  value || ''
                )
              })
              item[`${fieldName}_data`] = processedValue
            }
          }
        })
      }

      return item
    }),
  })
}

// ==================== 生命周期 & 监听器 ====================

const isUnmounted = ref(false)

onMounted(() => {
  sendMsg()
  // 在数据加载后刷新合并单元格
  applyMergeCells(200)
})

// 监听 mergeCells 变化
watch(
  () => props.mergeCells,
  (newVal) => {
    if (gridRef.value && newVal && newVal.length > 0) {
      console.log('Merge cells changed:', newVal)
      applyMergeCells(50)
    }
  },
  { deep: true }
)

const initTableData = () => {
  generateBaseData()

  if (!props.subDataList) {
    return
  }

  const tableName = getTableName()
  const defaultData = [cloneDeep(baseData.value) || {}]

  // 创建模式：直接使用数据
  if (props.showType == 'create') {
    tableData.value =
      props.subDataList[props.config.tableConfig.tableName] || defaultData
    return
  }

  // 新增模式：清空模板字段
  if (props.showType == 'add') {
    const data = props.subDataList[tableName] || defaultData

    if (Array.isArray(data)) {
      tableData.value = data.map((item) => {
        const newObj: { [key: string]: any } = {}
        Object.keys(item).forEach((key) => {
          // 如果是模板字段，清空值
          if (key != 'templateMap' && parseBlankTemplate(item[key]).isValid) {
            newObj[key] = ''
          } else {
            newObj[key] = item[key]
          }
        })
        return newObj
      })
    }
    return
  }

  // 编辑模式：直接回显数据
  if (props.showType == 'edit') {
    tableData.value = props.subDataList[tableName] || defaultData
    console.log(props.subDataList, 'props.subDataList')
  }
}

watch(
  [() => props.config?.tableName],
  (newVal, oldVal) => {
    if (newVal[0] != oldVal[0]) {
      initTableData()
    }
  },
  {
    deep: true,
    immediate: true,
  }
)

// 监听配置和数据变化，更新表格数据
watch(
  [() => () => props.subDataList, () => props.visible],
  () => {
    initTableData()
  },
  {
    deep: true,
    immediate: true,
  }
)

// 监听表格数据变化
watch(
  [() => tableData.value],
  () => {
    sendMsg()
    // 数据变化后重新应用合并单元格配置
    applyMergeCells(100)
  },
  {
    deep: true,
  }
)

// ==================== 权限控制 ====================

/**
 * 判断表单项是否禁用
 */
const FormItemIsDisable = (row: any) => {
  if (props.isDetails) {
    return true
  }

  // 创建模式下不禁用
  if (props.showType == 'create') {
    return false
  }

  // 编辑模式下没有 nodeId，则禁用
  if (!props.nodeId && props.showType == 'edit') {
    return true
  }

  // 没有当前节点配置，不禁用
  if (!props.currentNode) {
    return false
  }

  // 检查节点权限配置
  const rowData = row.params
  const currentItem = props.currentNode.find(
    (i: any) =>
      i.fieldName === (rowData.fieldName || rowData.field) &&
      i.tableName === rowData.tableName
  )

  if (currentItem) {
    return currentItem.type == FormOperationPermissionEnum.READONLY
  }

  return false
}

/**
 * 判断控制项是否显示
 */
const isShowControl = (column: any) => {
  const row = props.showType == 'edit' ? column.params.props : column.params

  // 编辑状态下没有节点则默认展示
  if (!props.currentNode && props.showType == 'edit') {
    return true
  }

  // 检查节点配置
  if (props.currentNode) {
    const currentItem = props.currentNode.find(
      (i: any) => i.fieldName === row.fieldName && i.tableName === row.tableName
    )

    if (currentItem) {
      // 当前节点类型不等于隐藏，则显示
      return currentItem.type !== FormOperationPermissionEnum.HIDDEN
    }
  }

  // 默认显示
  return true
}

// ==================== 计算属性 ====================

/**
 * 是否显示添加按钮
 */
const isShowAddBtn = computed(() => {
  // 流程结束不显示
  if (props.isEndProcess) {
    return false
  }

  // TABLE 类型且未禁用时显示
  if (!props.disabled && props.config.controlType == 'TABLE') {
    return true
  }

  // CUSTOM_TABLE 或模板表格在创建模式下显示
  return (
    !props.disabled &&
    (props.config.controlType == 'CUSTOM_TABLE' ||
      props.config?.props?.type == 'templateTable') &&
    props.showType == 'create'
  )
})

/**
 * 表单项样式类
 */
const fromClass = computed(() => {
  return appStore.isMobile ? 'w-full' : 'w-[calc(50%-12px)] mb-[24px]'
})

/**
 * 表格编辑校验规则
 */
const editRules = computed(() => {
  const rules: any = {}
  props.config.tableConfig.controls.forEach((control: any) => {
    if (control.required) {
      rules[control.fieldName] = [
        {
          validator: ({ cellValue }: any) => {
            // 检查值是否为空、null、undefined或只包含空格
            if (
              cellValue === null ||
              cellValue === undefined ||
              cellValue === '' ||
              (typeof cellValue === 'string' && cellValue.trim() === '')
            ) {
              return new Error('必须填写')
            }
            return true
          },
          trigger: 'blur',
        },
      ]
    }
  })
  return rules
})

/**
 * 根据控制项类型获取最小宽度
 */
const getMinWidth = (controlConfig: any) => {
  // 安全检查：如果 controlConfig 不存在，返回默认宽度
  if (!controlConfig) {
    return 220
  }

  const widthMap: Record<string, number> = {
    datePicker: controlConfig.props?.type === 'daterange' ? 360 : 260,
    userSelectSearch: 300,
    input: controlConfig.props?.type === 'textarea' ? 300 : 220,
  }

  return widthMap[controlConfig.type] || 220
}

/**
 * 根据 controls 生成表格列配置
 */
const tableColumns = computed(() => {
  let columns = [
    {
      field: '_seq',
      title: '序号',
      width: 60,
      align: 'center' as const,
      showOverflow: true,
      slots: { default: 'customSeq' },
    },
    ...props.config.tableConfig.controls
      .filter((control: any) => control.print !== false)
      .map((control: any) => {
        // 安全获取 controlConfig
        const controlConfig = control.controlConfig || control
        return {
          field: control.fieldName,
          title: control.label,
          minWidth: getMinWidth(controlConfig),
          align: controlConfig.type === 'input' ? 'left' : ('center' as const),
          showOverflow: true,
          params: {
            ...controlConfig,
            tableName: getTableName(),
          },
          slots: { default: controlConfig.type },
        }
      })
      .filter((control: any) => isShowControl(control)),
    {
      field: 'operate',
      title: '操作',
      minWidth: 100,
      align: 'center' as const,
      showOverflow: true,
      slots: { default: 'operate' },
    },
  ]

  // 过滤操作列
  const shouldRemoveOperate =
    (props.showType != 'create' &&
      props.config.controlType == 'CUSTOM_TABLE') ||
    props.isEndProcess ||
    props.disabled

  if (shouldRemoveOperate) {
    columns = columns.filter((item: any) => item.field !== 'operate')
  }

  return columns
})

// ==================== 单元格合并功能 ====================

const cellMerge = useCellMerge({
  tableData,
  tableColumns: computed(() => tableColumns.value),
  mergeCells: computed(() => props.mergeCells),
  getTableRef: () => gridRef.value,
  onMergeChange: (newMergeCells) => {
    if (isUnmounted.value) return

    console.log('合并配置变更:', newMergeCells)
    // 触发事件通知父组件更新合并配置
    emits('changeTableData', {
      tableName: getTableName(),
      tableData: tableData.value,
      mergeCells: newMergeCells,
    })

    // 应用到表格
    nextTick(() => {
      applyMergeCells(50)
    })
  },
})

let dimensionUpdateTimer: any = ''

watch(
  [() => cellMerge.mergeList, () => props.visible],
  () => {
    // 清除之前的定时器
    if (dimensionUpdateTimer) {
      clearTimeout(dimensionUpdateTimer)
    }

    // 添加行后重新应用合并单元格配置
    dimensionUpdateTimer = setTimeout(() => {
      applyMergeCells(100)
      // 更新单元格尺寸（如果在合并模式下）
      if (cellMerge.isMergeMode.value) {
        updateCellDimensions()
      }
      dimensionUpdateTimer = null
    }, 150)
  },
  {
    deep: true,
    immediate: true,
  }
)

// 蒙层引用
const overlayRef = ref<HTMLElement>()

// 列宽信息
const columnWidths = ref<any[]>([])

// 行高信息
const rowHeights = ref<number[]>([])

// 标记是否正在更新尺寸
let isUpdatingDimensions = false

// 更新列宽和行高信息
const updateCellDimensions = () => {
  // 防止重复调用
  if (isUpdatingDimensions) {
    return
  }
  isUpdatingDimensions = true

  nextTick(() => {
    try {
      // 获取列宽
      columnWidths.value = cellMerge.getColumnWidths()

      // 获取行高和蒙层位置
      const tableRef = gridRef.value
      if (!tableRef) {
        // 使用默认高度
        rowHeights.value = Array(tableData.value?.length || 0).fill(40)
        return
      }

      // 尝试从 DOM 中获取实际行高
      const tableBody = tableRef.$el?.querySelector(
        '.vxe-table--body-wrapper tbody'
      )
      const tableBodyWrapper = tableRef.$el?.querySelector(
        '.vxe-table--body-wrapper'
      )

      if (tableBody) {
        const rows = tableBody.querySelectorAll('tr')
        rowHeights.value = Array.from(rows).map(
          (row: any) => row.offsetHeight || 40
        )

        // 调整蒙层位置和尺寸，使其与表格body对齐
        if (overlayRef.value && tableRef.$el) {
          const headerWrapper = tableRef.$el.querySelector(
            '.vxe-table--header-wrapper'
          )

          // 安全获取 header 高度
          let headerHeight = 0
          if (headerWrapper && headerWrapper.offsetHeight !== undefined) {
            headerHeight = headerWrapper.offsetHeight
          }

          overlayRef.value.style.top = `${headerHeight}px`
          overlayRef.value.style.left = `0px`

          // 设置蒙层的最大宽度和高度，与表格可见区域一致
          if (tableBodyWrapper) {
            // 计算操作列的宽度
            // let operateColumnWidth = 0
            // const allColumns = tableRef.getColumns()
            // const operateColumn = allColumns.find(
            //   (col: any) => col.field === 'operate'
            // )
            // if (operateColumn) {
            //   operateColumnWidth =
            //     operateColumn.renderWidth || operateColumn.width || 0
            // }

            // 蒙层宽度要减去操作列的宽度
            const wrapperWidth = tableBodyWrapper.clientWidth || 0
            const wrapperHeight = tableBodyWrapper.clientHeight || 0
            const overlayWidth = wrapperWidth
            overlayRef.value.style.width = `${overlayWidth}px`
            overlayRef.value.style.height = `${wrapperHeight}px`
            overlayRef.value.style.maxWidth = `${overlayWidth}px`
            overlayRef.value.style.maxHeight = `${wrapperHeight}px`
          }
        }
      } else {
        // 使用默认高度
        rowHeights.value = Array(tableData.value?.length || 0).fill(40)
      }
    } catch (error) {
      console.error('获取行高失败:', error)
      // 使用默认高度
      rowHeights.value = Array(tableData.value?.length || 0).fill(40)
    } finally {
      isUpdatingDimensions = false
    }
  })
}

// 防抖定时器

// 监听表格数据变化，更新尺寸（使用防抖）
watch(
  () => tableData.value?.length,
  () => {
    if (cellMerge.isMergeMode.value) {
      // 清除之前的定时器
      if (dimensionUpdateTimer) {
        clearTimeout(dimensionUpdateTimer)
      }
      // 使用防抖，避免频繁更新
      dimensionUpdateTimer = setTimeout(() => {
        updateCellDimensions()
        dimensionUpdateTimer = null
      }, 150)
    }
  }
)

// ==================== 表格滚动同步 ====================

// 滚动同步的 RAF ID
let scrollRafId: number | null = null

// 上次的滚动位置
let lastScrollLeft = 0
let lastScrollTop = 0

/**
 * 同步蒙层滚动（使用 RAF 优化）
 */
const syncOverlayScroll = () => {
  if (!overlayRef.value || !gridRef.value) return

  // 取消之前的 RAF
  if (scrollRafId !== null) {
    cancelAnimationFrame(scrollRafId)
  }

  scrollRafId = requestAnimationFrame(() => {
    try {
      if (!overlayRef.value || !gridRef.value) return

      // 获取表格的滚动容器
      const tableBodyWrapper = gridRef.value.$el?.querySelector(
        '.vxe-table--body-wrapper'
      )
      if (!tableBodyWrapper) return

      const scrollLeft = tableBodyWrapper.scrollLeft
      const scrollTop = tableBodyWrapper.scrollTop

      // 只在滚动位置真正变化时才更新
      if (scrollLeft !== lastScrollLeft || scrollTop !== lastScrollTop) {
        overlayRef.value.scrollLeft = scrollLeft
        overlayRef.value.scrollTop = scrollTop
        lastScrollLeft = scrollLeft
        lastScrollTop = scrollTop
      }

      scrollRafId = null
    } catch (error) {
      console.error('同步滚动失败:', error)
      scrollRafId = null
    }
  })
}

/**
 * 绑定表格滚动事件
 */
const bindScrollListener = () => {
  if (!gridRef.value) return

  try {
    const tableBodyWrapper = gridRef.value.$el?.querySelector(
      '.vxe-table--body-wrapper'
    )
    if (!tableBodyWrapper) return

    // 监听表格滚动事件（使用 passive 提升性能）
    tableBodyWrapper.addEventListener('scroll', syncOverlayScroll, {
      passive: true,
    })

    // 初始化滚动位置
    lastScrollLeft = tableBodyWrapper.scrollLeft
    lastScrollTop = tableBodyWrapper.scrollTop
  } catch (error) {
    console.error('绑定滚动监听失败:', error)
  }
}

/**
 * 解绑表格滚动事件
 */
const unbindScrollListener = () => {
  if (!gridRef.value) return

  try {
    // 取消待处理的 RAF
    if (scrollRafId !== null) {
      cancelAnimationFrame(scrollRafId)
      scrollRafId = null
    }

    const tableBodyWrapper = gridRef.value.$el?.querySelector(
      '.vxe-table--body-wrapper'
    )
    if (!tableBodyWrapper) return

    // 移除滚动事件监听
    tableBodyWrapper.removeEventListener('scroll', syncOverlayScroll)
  } catch (error) {
    console.error('解绑滚动监听失败:', error)
  }
}

// 监听合并模式变化，绑定/解绑滚动事件
watch(
  () => cellMerge.isMergeMode.value,
  (newVal) => {
    if (newVal) {
      // 清除之前的定时器
      if (dimensionUpdateTimer) {
        clearTimeout(dimensionUpdateTimer)
      }

      // 延迟一下确保表格渲染完成
      dimensionUpdateTimer = setTimeout(() => {
        // 检查必要的元素是否存在
        if (!gridRef.value || !gridRef.value.$el) {
          console.warn('表格未完全渲染，延迟初始化')
          // 再延迟一次
          dimensionUpdateTimer = setTimeout(() => {
            updateCellDimensions()
            bindScrollListener()
            requestAnimationFrame(() => {
              syncOverlayScroll()
            })
            dimensionUpdateTimer = null
          }, 200)
          return
        }

        updateCellDimensions()
        bindScrollListener()
        // 立即同步滚动条位置
        requestAnimationFrame(() => {
          syncOverlayScroll()
        })
        dimensionUpdateTimer = null
      }, 150)
    } else {
      unbindScrollListener()
      stopAutoScroll() // 停止自动滚动
      // 移除全局监听器
      document.removeEventListener('mousemove', handleGlobalMouseMove)
      document.removeEventListener('mouseup', handleGlobalMouseUp)
      // 清除定时器
      if (dimensionUpdateTimer) {
        clearTimeout(dimensionUpdateTimer)
        dimensionUpdateTimer = null
      }
    }
  }
)

// 组件卸载时清理
onUnmounted(() => {
  isUnmounted.value = true
  stopAutoScroll()
  unbindScrollListener()
  document.removeEventListener('mousemove', handleGlobalMouseMove)
  document.removeEventListener('mouseup', handleGlobalMouseUp)
})

// ==================== 行操作 ====================

/**
 * 添加新行
 */
const addRow = () => {
  tableData.value.push({
    _id: generateRandomValue(),
    ...cloneDeep(baseData.value),
  })

  // 添加行后重新应用合并单元格配置
  nextTick(() => {
    applyMergeCells(100)
    // 更新单元格尺寸（如果在合并模式下）
    if (cellMerge.isMergeMode.value) {
      updateCellDimensions()
    }
  })
}

/**
 * 删除行
 */
const handleDelete = (row: any) => {
  tableData.value = tableData.value.filter(
    (item: any) => (item._id || item.id) !== (row._id || row.id)
  )
}

// ==================== 行编辑对话框 ====================

const addOrEditDialogVisible = ref(false)
const currentRow = ref<any>()
const infoRowControls = ref<any[]>([])
const rowData = ref<any>({})
const rowDataRules = ref<any>({})
const currentMergeKey = ref<any>({})

/**
 * 处理行点击事件（移动端打开编辑对话框）
 */
const handleRowClick = (row: any) => {
  if (!appStore.isMobile) {
    return
  }

  const rowIndex = row.rowIndex
  addOrEditDialogVisible.value = true

  // 初始化行控件配置
  infoRowControls.value = props.config.tableConfig.controls.map((i: any) => {
    // 安全获取 controlConfig
    const controlConfig = i.controlConfig || i
    return {
      ...controlConfig,
      fieldName: controlConfig.fieldName || i.fieldName,
    }
  })

  // 设置校验规则
  rowDataRules.value = {}
  infoRowControls.value
    .filter((i) => i.required)
    .forEach((i: any) => {
      rowDataRules.value[i.fieldName] = [
        { required: i.required, message: i.placeholder || `请输入${i.label}` },
      ]
    })

  // 处理合并单元格的情况
  const mergedRow = mergedRows.value.filter(
    (item: any) => item.row === rowIndex
  )
  if (mergedRow.length === 1) {
    const mergeKey = getMergedColumnKey(mergedRow[0])
    currentMergeKey.value = mergeKey

    // 被列合并的不展示控件
    infoRowControls.value = infoRowControls.value.filter(
      (i: any) => !mergeKey.keys.includes(i.fieldName)
    )

    rowData.value[mergeKey.start] =
      tableData.value[mergedRow[0].startRow][mergeKey.start]
  } else {
    rowData.value = tableData.value[rowIndex]
  }

  currentRow.value = row
}

/**
 * 提交行数据
 */
const handleSubmitRowData = () => {
  formRef.value?.validate(async (valid: any) => {
    if (!valid) {
      return
    }

    // 更新当前行数据
    const cData = tableData.value.find(
      (item: any) => item._id === currentRow.value.rowid
    )

    if (cData) {
      Object.keys(rowData.value).forEach((key: any) => {
        // 不更新合并单元格相关的键
        if (
          !currentMergeKey.value.keys?.includes(key) &&
          currentMergeKey.value.start !== key
        ) {
          cData[key] = rowData.value[key]
        }
      })
    }

    // 处理合并单元格数据
    const mergedRow = mergedRows.value.filter(
      (item: any) => item.row === currentRow.value.$rowIndex
    )
    if (mergedRow.length === 1) {
      tableData.value[mergedRow[0].startRow][currentMergeKey.value.start] =
        rowData.value[currentMergeKey.value.start]
    }

    // 重置并关闭对话框
    rowData.value = {}
    addOrEditDialogVisible.value = false
  })
}

// ==================== 模板处理 ====================

/**
 * 处理输入变化（创建模式下检测模板）
 */
const handleInputChange = (row: any, column: any) => {
  if (props.showType != 'create') {
    return
  }

  const templateResult = parseBlankTemplate(row[column.field])

  // 初始化或更新 templateMap
  if (!row.templateMap) {
    row.templateMap = {}
  }

  row.templateMap[column.field] = {
    value: row[column.field],
    isTemplate: templateResult.isValid,
  }
}

/**
 * 空填处理输入变化
 */
const handleBlankFillInputChange = (row: any, column: any) => {
  // 预留扩展
}

/**
 * 判断是否为模板字段
 */
const isTemplate = (row: any, column: any): boolean => {
  // 创建模式不使用模板
  if (props.showType == 'create') {
    return false
  }

  if (row.templateMap && row.templateMap[column.field]) {
    return parseBlankTemplate(row.templateMap[column.field].value).isValid
  }

  return false
}

/**
 * 判断表单项是否为模板
 */
const isFormItemTemplate = (row: any): boolean => {
  const templateMap = tableData.value[currentRow.value?.$rowIndex]?.templateMap
  if (!templateMap) {
    return false
  }

  const targetValue = templateMap[row.fieldName]
  return targetValue?.isTemplate || false
}

/**
 * 获取表单项模板值
 */
const getFormItemTemplate = (row: any) => {
  const templateMap = tableData.value[currentRow.value?.$rowIndex]?.templateMap
  const targetValue = templateMap?.[row.fieldName]

  if (targetValue?.isTemplate) {
    return targetValue.value
  }
}

// ==================== 蒙层交互处理 ====================

// 自动滚动相关变量
let autoScrollTimer: number | null = null
const SCROLL_SPEED = 10 // 滚动速度
const EDGE_THRESHOLD = 50 // 边缘触发阈值（像素）
let currentMouseX = 0 // 当前鼠标X坐标
let currentMouseY = 0 // 当前鼠标Y坐标

/**
 * 获取单元格位置信息
 */
const getCellPosition = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  const cell = target.closest('.merge-overlay-cell') as HTMLElement

  if (!cell) return null

  const row = parseInt(cell.dataset.row || '-1')
  const col = parseInt(cell.dataset.col || '-1')

  return { row, col }
}

/**
 * 停止自动滚动
 */
const stopAutoScroll = () => {
  if (autoScrollTimer !== null) {
    cancelAnimationFrame(autoScrollTimer)
    autoScrollTimer = null
  }
}

/**
 * 处理自动滚动（使用当前记录的鼠标位置）
 */
const handleAutoScroll = () => {
  if (!gridRef.value || !overlayRef.value || !cellMerge.isDragging.value) {
    stopAutoScroll()
    return
  }

  const tableBodyWrapper = gridRef.value.$el?.querySelector(
    '.vxe-table--body-wrapper'
  )
  if (!tableBodyWrapper) return

  // 获取容器的边界信息
  const rect = overlayRef.value.getBoundingClientRect()

  // 计算鼠标相对于容器的位置
  const mouseRelativeX = currentMouseX - rect.left
  const mouseRelativeY = currentMouseY - rect.top

  // 判断是否需要滚动
  let scrollDeltaX = 0
  let scrollDeltaY = 0

  // 水平滚动检测（包括鼠标在容器外的情况）
  if (mouseRelativeX < EDGE_THRESHOLD) {
    // 靠近左边缘或在左侧外部，向左滚动
    const distance = Math.max(0, EDGE_THRESHOLD - mouseRelativeX)
    scrollDeltaX = -Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 3
    )
  } else if (mouseRelativeX > rect.width - EDGE_THRESHOLD) {
    // 靠近右边缘或在右侧外部，向右滚动
    const distance = Math.max(0, mouseRelativeX - (rect.width - EDGE_THRESHOLD))
    scrollDeltaX = Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 3
    )
  }

  // 垂直滚动检测（包括鼠标在容器外的情况）
  if (mouseRelativeY < EDGE_THRESHOLD) {
    // 靠近上边缘或在上方外部，向上滚动
    const distance = Math.max(0, EDGE_THRESHOLD - mouseRelativeY)
    scrollDeltaY = -Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 3
    )
  } else if (mouseRelativeY > rect.height - EDGE_THRESHOLD) {
    // 靠近下边缘或在下方外部，向下滚动
    const distance = Math.max(
      0,
      mouseRelativeY - (rect.height - EDGE_THRESHOLD)
    )
    scrollDeltaY = Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 3
    )
  }

  // 执行滚动
  if (scrollDeltaX !== 0 || scrollDeltaY !== 0) {
    tableBodyWrapper.scrollLeft += scrollDeltaX
    tableBodyWrapper.scrollTop += scrollDeltaY

    // 同步蒙层滚动
    if (overlayRef.value) {
      overlayRef.value.scrollLeft = tableBodyWrapper.scrollLeft
      overlayRef.value.scrollTop = tableBodyWrapper.scrollTop
    }

    // 继续自动滚动
    autoScrollTimer = requestAnimationFrame(handleAutoScroll)
  } else {
    // 不需要滚动，但仍在拖动状态，继续检测
    if (cellMerge.isDragging.value) {
      autoScrollTimer = requestAnimationFrame(handleAutoScroll)
    }
  }
}

/**
 * 全局鼠标移动处理（用于跟踪鼠标位置）
 */
const handleGlobalMouseMove = (event: MouseEvent) => {
  if (!cellMerge.isDragging.value) return

  // 更新鼠标位置
  currentMouseX = event.clientX
  currentMouseY = event.clientY

  // 尝试获取单元格位置并更新选择
  const position = getCellPosition(event)
  if (position) {
    cellMerge.updateSelection(position.row, position.col)
  }

  // 如果还没有启动自动滚动，启动它
  if (autoScrollTimer === null) {
    autoScrollTimer = requestAnimationFrame(handleAutoScroll)
  }
}

/**
 * 全局鼠标松开处理
 */
const handleGlobalMouseUp = () => {
  stopAutoScroll()
  cellMerge.endSelection()

  // 移除全局监听器
  document.removeEventListener('mousemove', handleGlobalMouseMove)
  document.removeEventListener('mouseup', handleGlobalMouseUp)
}

/**
 * 蒙层鼠标按下
 */
const handleOverlayMouseDown = (event: MouseEvent) => {
  const position = getCellPosition(event)
  if (!position) return

  cellMerge.startSelection(position.row, position.col)

  // 记录初始鼠标位置
  currentMouseX = event.clientX
  currentMouseY = event.clientY

  // 添加全局监听器（这样即使鼠标移出容器也能继续跟踪）
  document.addEventListener('mousemove', handleGlobalMouseMove)
  document.addEventListener('mouseup', handleGlobalMouseUp)
}

/**
 * 蒙层鼠标移动
 */
const handleOverlayMouseMove = (event: MouseEvent) => {
  if (!cellMerge.isDragging.value) return

  // 更新鼠标位置
  currentMouseX = event.clientX
  currentMouseY = event.clientY

  const position = getCellPosition(event)
  if (!position) return

  cellMerge.updateSelection(position.row, position.col)
}

/**
 * 蒙层鼠标松开
 */
const handleOverlayMouseUp = () => {
  stopAutoScroll()
  cellMerge.endSelection()

  // 移除全局监听器
  document.removeEventListener('mousemove', handleGlobalMouseMove)
  document.removeEventListener('mouseup', handleGlobalMouseUp)
}

/**
 * 鼠标离开蒙层（不停止滚动，因为可能还在拖动）
 */
const handleOverlayMouseLeave = () => {
  // 如果正在拖动，不做任何事，让全局监听器继续处理
  // 全局的 mouseup 会在松开时清理
}

// ==================== 工具函数 ====================

/**
 * 获取选项列表
 */
const getOptions = (column: any) => {
  return column.params?.props?.options || []
}

// ==================== 对外暴露 ====================

defineExpose({
  tableData,
  fullValidEvent,
  cellMergeInstance: cellMerge,
})
</script>

<style scoped lang="scss">
/* ==================== 子表格容器 ==================== */
.sub-table-container {
  width: 100%;
  margin-top: 24px;

  /* 表格标题 */
  .sub-table-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;

    .sub-table-label-icon {
      cursor: pointer;

      &:hover {
        color: var(--el-color-primary);
        transform: scale(1.1);
        transition: all 0.2s ease;
      }
    }
  }

  /* 表格包装器 */
  .table-wrapper {
    position: relative;
    width: 100%;
  }

  /* 单元格溢出处理 */
  :deep(.vxe-cell) {
    overflow: visible !important;
  }

  /* 移动端输入框显示样式 */
  .input-value-box {
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid var(--border-dark);
    background-color: var(--bg-page);
  }

  /* 合并蒙层 */
  .merge-overlay {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1000;
    pointer-events: auto;
    user-select: none;
    display: flex;
    flex-direction: column;
    overflow: auto;
    /* 隐藏滚动条，因为表格本身有滚动条 */
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE/Edge */

    &::-webkit-scrollbar {
      display: none; /* Chrome/Safari */
    }

    .merge-overlay-row {
      display: flex;
      min-height: 40px;
    }

    .merge-overlay-cell {
      position: relative;
      border: 1px solid rgba(64, 158, 255, 0.2);
      transition: all 0.2s ease;
      cursor: crosshair;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;

      &:hover {
        background-color: rgba(64, 158, 255, 0.1);
      }

      &.selected {
        background-color: rgba(64, 158, 255, 0.3);
        border-color: rgba(64, 158, 255, 0.6);
        z-index: 1;
      }

      &.merged {
        background-color: rgba(103, 194, 58, 0.15);

        // 已合并区域的非起始单元格不响应鼠标事件
        &:not(.starting-point) {
          pointer-events: none;
        }
      }

      &.operate {
        pointer-events: none;
      }

      &.starting-point {
        background-color: rgba(103, 194, 58, 0.3);
        border-color: rgba(103, 194, 58, 0.6);
        z-index: 2;

        &::before {
          content: '';
          position: absolute;
          top: 4px;
          left: 4px;
          width: 8px;
          height: 8px;
          background-color: rgba(103, 194, 58, 0.9);
          border-radius: 50%;
          box-shadow: 0 0 8px rgba(103, 194, 58, 0.8);
        }
      }

      .cell-content {
        padding: 4px 8px;
        font-size: 12px;
        color: rgba(0, 0, 0, 0.65);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        pointer-events: none;
        user-select: none;
      }

      .merge-info {
        position: absolute;
        top: 2px;
        right: 2px;
        padding: 2px 6px;
        background-color: rgba(103, 194, 58, 0.9);
        color: white;
        font-size: 10px;
        border-radius: 3px;
        font-weight: bold;
        z-index: 10;
        pointer-events: none;
      }
    }
  }

  /* 表格底部操作栏 */
  .sub-table-footer {
    display: flex;
    padding: 12px 16px;
    justify-content: center;
    background-color: var(--fill-dark);
    border-top: 1px solid var(--border-dark);
    border-bottom-left-radius: 6px;
    border-bottom-right-radius: 6px;

    /* 添加行按钮 */
    .add-row-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      padding: 12px;
      border: 1px dashed var(--border-dark);
      border-radius: 6px;
      background: none;
      color: var(--text-regular);
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 14px;
      user-select: none;

      &:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }

      &:active {
        transform: translateY(1px);
      }
    }
  }

  /* 下拉选择框样式 */
  .sub-table-select {
    width: 100%;
  }
}

/* ==================== VXE Table 样式覆盖 ==================== */
:deep(.vxe-table--render-wrapper) {
  border-radius: 6px !important;

  /* 表头样式 */
  .vxe-table--header-wrapper {
    margin: 0 auto;
    background: none !important;
    border-top-left-radius: 6px !important;
    border-top-right-radius: 6px !important;
  }

  .vxe-header--column {
    background: none !important;
    background-color: transparent !important;
  }

  .vxe-table--header-inner-wrapper {
    border-radius: 6px !important;
    background-color: transparent;
  }

  /* 表体样式 */
  .vxe-table--body-inner-wrapper {
    background-color: transparent;
  }

  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body-wrapper {
    color: var(--text-primary);
  }
}

/* ==================== 滚动条样式 ==================== */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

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

/* 单元格高度 */
:deep(.vxe-cell) {
  max-height: none !important;
}

/* 固定列样式 */
:deep(.vxe-table--fixed-right-wrapper),
:deep(.vxe-table--fixed-left-wrapper) {
  z-index: 100;
}
</style>

<style>
/* ==================== 对话框样式 ==================== */
.subTable-row-data-dialog-footer {
  position: absolute;
  bottom: 0;
  width: calc(100% - 32px);
  padding: 10px 0;
}

.sub-table-form-item-dialog {
  max-height: 90vh;
  overflow-y: auto;
  /* 表单项标签 */
  .el-form-item__label {
    padding: 0 !important;
  }

  /* 空白填充输入框 */
  .dialog-form-blank-item {
    .title {
      margin-bottom: 16px;
      text-indent: 10px;
    }

    .dialog-blank-fill-input-wrapper {
      margin-top: 0;
      padding: 10px;
      border-radius: 4px;
      border: 1px solid var(--border-dark);
    }
  }
}
</style>
