<template>
  <div
    class="sub-table-container"
    ref="subTableContainer"
    :style="containerStyle"
  >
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
    <div
      class="table-wrapper"
      :class="{
        showFooter: isShowAddBtn,
        detailTable: showType == 'edit',
      }"
      ref="tableWrapper"
    >
      <!-- 表格主体 -->
      <vxe-grid
        ref="gridRef"
        :data="tableData"
        :columns="tableColumns"
        border="none"
        :edit-rules="editRules"
        :height="tableHeight"
        :merge-cells="cellMerge.mergeList.value"
        :row-config="{
          isHover: true,
          keyField: '_id',
          drag: props.showType === 'create',
        }"
        @cell-click="handleRowClick"
        @row-dragend="handleRowDragEnd"
      >
        <!-- 自定义序号列 -->
        <template #customSeq="{ $rowIndex }">
          <div>{{ $rowIndex + 1 }}</div>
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
              :placeholder="
                FormItemIsDisable(column)
                  ? '-'
                  : column.params.placeholder || '请输入'
              "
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

        <!-- 复选框 -->
        <template #checkbox="{ row, column }">
          <div class="sub-table-checkbox">
            <CustomFormItem
              v-model="row[column.field]"
              form-type="checkbox"
              :options="getOptions(column)"
              :disabled="FormItemIsDisable(column)"
              showType="dialog"
              :showSelectBorder="true"
              :input-full-width="true"
              v-if="!appStore.isMobile"
            />
            <div v-else>
              {{ formatCheckboxValue(row[column.field], column) }}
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
              :multiple="column.params?.multiple"
              :disabled="FormItemIsDisable(column)"
              v-if="!appStore.isMobile"
            />
            <div v-else>
              {{ formatSelectValue(row[column.field], column.params) || '-' }}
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
          <div class="sub-table-user-select-search">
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
            <div v-else>
              {{ formatUserSelectSearchValue(row[column.field]) || '-' }}
            </div>
          </div>
        </template>

        <!-- 日期选择器 -->
        <template #datePicker="{ row, column }">
          <CustomFormItem
            v-model="row[column.field]"
            form-type="datePicker"
            :type="column.params?.props?.type"
            :format="column.params?.props?.format"
            :value-format="column.params?.props?.valueFormat"
            :placeholder="column.params.placeholder || column.params.label"
            :start-placeholder="column.params.props?.startPlaceholder"
            :end-placeholder="column.params.props?.endPlaceholder"
            :disabled="appStore.isMobile || FormItemIsDisable(column)"
            showType="dialog"
            :show-select-border="true"
            :input-full-width="true"
            v-if="!appStore.isMobile"
          />
          <div v-else>
            {{ formatDateValue(row[column.field], column.params) || '-' }}
          </div>
        </template>

        <!-- 图片上传 -->
        <template #uploadImage="{ row, column }">
          <div class="sub-table-upload-compact">
            <!-- 可编辑状态：紧凑按钮 -->
            <template v-if="!FormItemIsDisable(column) && !appStore.isMobile">
              <el-popover
                placement="bottom"
                :width="280"
                trigger="click"
                popper-class="upload-popover"
              >
                <template #reference>
                  <el-button size="small" type="primary" link>
                    <el-icon><Picture /></el-icon>
                    {{
                      row[column.field]?.length
                        ? `${row[column.field].length}张图片`
                        : '上传图片'
                    }}
                  </el-button>
                </template>
                <UploadImage
                  v-model="row[column.field]"
                  :system-id="appStore.systemId"
                  :is-mobile="false"
                  :disabled="false"
                  v-bind="column.params.props"
                />
              </el-popover>
            </template>
            <!-- 只读状态：紧凑预览 -->
            <div v-else class="compact-preview">
              <el-popover
                v-if="row[column.field] && row[column.field].length"
                placement="bottom"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-button size="small" type="primary" link>
                    <el-icon><Picture /></el-icon>
                    {{ row[column.field].length }}张图片
                  </el-button>
                </template>
                <div class="image-preview-grid">
                  <img
                    v-for="(url, index) in row[column.field]"
                    :key="index"
                    :src="url"
                    class="preview-thumb-small"
                    @click="handlePreviewImage(url)"
                  />
                </div>
              </el-popover>
              <span v-else class="empty-text">-</span>
            </div>
          </div>
        </template>

        <!-- 文件上传 -->
        <template #uploadFile="{ row, column }">
          <div class="sub-table-upload-compact">
            <!-- 可编辑状态：紧凑按钮 -->
            <template v-if="!FormItemIsDisable(column) && !appStore.isMobile">
              <el-popover
                placement="bottom"
                :width="320"
                trigger="click"
                popper-class="upload-popover"
              >
                <template #reference>
                  <el-button size="small" type="primary" link>
                    <el-icon><Document /></el-icon>
                    {{ getFileCount(row[column.field]) }}
                  </el-button>
                </template>
                <UploadList
                  :file-list="row[column.field]"
                  :system-id="appStore.systemId"
                  :is-mobile="false"
                  :disabled="false"
                  v-bind="column.params.props"
                  :max-height="150"
                  @update:file-list="handleUpdateFileList(row, column, $event)"
                />
              </el-popover>
            </template>
            <!-- 只读状态：紧凑预览 -->
            <div v-else class="compact-preview">
              <el-popover
                v-if="row[column.field] && row[column.field].length"
                placement="bottom"
                :width="240"
                trigger="hover"
              >
                <template #reference>
                  <el-button size="small" type="primary" link>
                    <el-icon><Document /></el-icon>
                    {{ getFileCount(row[column.field]) }}
                  </el-button>
                </template>
                <div class="file-preview-list-compact">
                  <div
                    v-for="(url, index) in row[column.field]"
                    :key="index"
                    class="file-item-compact"
                    @click="handlePreviewFile(url)"
                  >
                    <el-icon><Document /></el-icon>
                    <span class="file-name-compact">
                      {{ extractFilename(url) }}
                    </span>
                  </div>
                </div>
              </el-popover>
              <span v-else class="empty-text">-</span>
            </div>
          </div>
        </template>

        <!-- 序号列 -->
        <template #seq="data">
          <div>{{ data.$rowIndex + 1 }}</div>
        </template>

        <!-- 操作列 -->
        <template #operate="{ row, $rowIndex }" v-if="isShowAddBtn">
          <div class="sub-table-operate">
            <Button size="small" @click.stop="handleCopyRow(row, $rowIndex)">
              复制行
            </Button>
            <Button
              link
              type="primary"
              size="small"
              class="sub-table-move-btn"
              title="上移一行"
              aria-label="上移一行"
              :disabled="$rowIndex <= 0"
              @click.stop="handleMoveRow($rowIndex, 'up')"
            >
              <el-icon><Top /></el-icon>
            </Button>
            <Button
              link
              type="primary"
              size="small"
              class="sub-table-move-btn"
              title="下移一行"
              aria-label="下移一行"
              :disabled="$rowIndex >= tableData.length - 1"
              @click.stop="handleMoveRow($rowIndex, 'down')"
            >
              <el-icon><Bottom /></el-icon>
            </Button>
            <Button
              type="danger"
              size="small"
              :disabled="tableData.length <= 1"
              @click.stop="handleDelete(row, $rowIndex)"
            >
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
        @wheel.prevent="handleOverlayWheel"
      >
        <div
          v-for="(_, rowIndex) in cellMerge.gridRows.value"
          :key="`row-${rowIndex}`"
          class="merge-overlay-row"
          :style="{
            height: getOverlayRowHeight(rowIndex),
            flexGrow: 0,
            flexShrink: 0,
          }"
        >
          <div
            v-for="(colName, colIndex) in cellMerge.gridCols.value"
            :key="`cell-${rowIndex}-${colIndex}`"
            class="merge-overlay-cell"
            :class="{
              selected: isOverlayCellSelected(rowIndex, colIndex),
              merged: isOverlayCellMerged(rowIndex, colIndex),
              'starting-point': isOverlayCellStartingPoint(rowIndex, colIndex),
              operate: colName == 'operate',
            }"
            :style="{
              width: getOverlayColumnWidth(colIndex),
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
              v-if="getOverlayCellMergeInfo(rowIndex, colIndex)"
              class="merge-info"
            >
              {{
                `${getOverlayCellMergeInfo(rowIndex, colIndex).rowspan}×${
                  getOverlayCellMergeInfo(rowIndex, colIndex).colspan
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
                  :viewType="showType === 'edit' ? 'details' : 'add'"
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

    <!-- 图片预览对话框 -->
    <Dialog
      v-model:visible="previewVisible"
      title="图片预览"
      append-to-body
      width="600px"
      class="image-preview-dialog"
    >
      <div class="preview-image-container">
        <img :src="previewUrl" alt="预览图片" class="preview-image-full" />
      </div>
    </Dialog>

    <!-- 文件转数据对话框 -->
  </div>
</template>

<script setup lang="ts">
import { Bottom, Document, Picture, Top } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  Input,
  InputNumber,
  SelectV2,
  Tooltip,
  UploadImage,
  UploadList,
  UserSelectSearch,
} from '@monorepo/ui'

import { useLowCode } from '../../../store'
import { useAppStore } from '../../../store/modules/app'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { parseBlankTemplate, useAutoRowHeight } from '../hooks'
import { useCellMerge } from '../hooks/useCellMerge'
import {
  extractFilename,
  uploadPendingFiles,
  useUploadPreview,
} from '../hooks/useUploadPreview'
import {
  formatDateValue,
  formatSelectValue,
  formatUserSelectSearchValue,
  getCachedDictionaryOptions,
  getCheckboxColumnWidth,
  getSelectOptions,
  getSelectUseDictionary,
  isDatePickerField,
  isUserSelectSearchField,
  loadDictionaryOptions,
  parseDatePickerValue,
  parseUserSelectSearchValue,
  resolveDatePickerPropType,
  resolveSubTableColumnSlot,
} from '../utils/formatCellValue'
import BlankFillInput from './BlankFillInput.vue'

// ==================== Props & Emits ====================

const props = defineProps<{
  config: any
  subDataList: any
  disabled?: boolean
  showType?: 'add' | 'edit' | 'create' // edit 审批详情页
  height?: number | string // 支持数字或字符串如 '80vh'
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

// 容器动态样式
const containerStyle = computed(() => {
  if (props.height) {
    // 如果传入了高度，使用传入的高度
    const heightValue =
      typeof props.height === 'number' ? `${props.height}px` : props.height
    return { height: heightValue }
  }
  return {}
})

// 表格高度
const { height: tableHeight } = useElementSize(tableWrapper)

// 自动行高同步（解决 fixed 列不对齐问题）
const { syncFixedRowHeight, initResizeObserver } = useAutoRowHeight(gridRef)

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
    // 获取控件类型
    const controlType = control.controlConfig?.type || control.type
    // 上传组件始终使用数组
    if (controlType === 'uploadImage' || controlType === 'uploadFile') {
      baseObj[control.fieldName] = []
    } else if (controlType === 'checkbox') {
      baseObj[control.fieldName] = []
    } else if (controlType === 'datePicker') {
      const propType = control.controlConfig?.props?.type
      const isRange = propType === 'daterange' || propType === 'datetimerange'
      baseObj[control.fieldName] = isRange ? [] : ''
    } else if (controlType === 'userSelectSearch') {
      const isMultiple =
        control.controlConfig?.multiple ||
        control.controlConfig?.props?.multiple
      baseObj[control.fieldName] = isMultiple ? [] : ''
    } else {
      // 安全检查：确保 controlConfig 存在且有 multiple 属性
      const isMultiple = control.controlConfig?.multiple
      baseObj[control.fieldName] = isMultiple ? [] : ''
    }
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
 * 获取上传字段列表
 */
const uploadFields = computed(() => {
  if (!props.config.tableConfig?.controls) return []

  return props.config.tableConfig.controls
    .filter((control: any) => {
      const controlType = control.controlConfig?.type || control.type
      return controlType === 'uploadImage' || controlType === 'uploadFile'
    })
    .map((control: any) => ({
      fieldName: control.fieldName,
      type: control.controlConfig?.type || control.type,
    }))
})

/**
 * 处理单行数据的待上传文件
 */
const processRowPendingFiles = async (rowData: any): Promise<any> => {
  const processedData = { ...rowData }

  for (const field of uploadFields.value) {
    const fieldValue = processedData[field.fieldName]

    if (Array.isArray(fieldValue) && fieldValue.length > 0) {
      // 检查是否有待上传的文件（有 raw 但没有 url）
      const hasPendingFiles = fieldValue.some(
        (item: any) => item && item.raw && !item.url
      )

      if (hasPendingFiles) {
        // 上传待上传的文件，返回 URL 数组
        processedData[field.fieldName] = await uploadPendingFiles(
          appStore.systemId,
          fieldValue
        )
      }
    }
  }

  return processedData
}

/**
 * 发送表格数据变更消息（异步，先处理待上传文件）
 */
const sendMsg = async () => {
  if (isUnmounted.value) return

  const key =
    props.config.controlType == 'CUSTOM_TABLE'
      ? props.config.fieldName
      : props.config.tableConfig.tableName

  // 处理每行数据的待上传文件
  const processedTableData = await Promise.all(
    tableData.value.map(async (item: any, index: number) => {
      // 先处理待上传文件
      const processedItem = await processRowPendingFiles(item)

      // 清理临时字段
      Object.keys(processedItem).forEach((key) => {
        if (key.includes('_KEY')) {
          delete processedItem[key]
        }
      })

      // 处理模板数据，生成 data 属性
      if (processedItem.templateMap) {
        Object.keys(processedItem.templateMap).forEach((fieldName) => {
          const templateInfo = processedItem.templateMap[fieldName]
          if (templateInfo && templateInfo.isTemplate && templateInfo.value) {
            const fieldData = processedItem[fieldName]
            if (Array.isArray(fieldData)) {
              // 将模板中的 {{{bank}}} 占位符替换为数组中的值
              let processedValue = templateInfo.value
              fieldData.forEach((value) => {
                processedValue = processedValue.replace(
                  '{{{bank}}}',
                  value || ''
                )
              })
              processedItem[`${fieldName}_data`] = processedValue
            }
          }
        })
      }

      return processedItem
    })
  )

  // 更新本地数据（将处理后的 URL 回写到 tableData）
  processedTableData.forEach((processedItem, index) => {
    for (const field of uploadFields.value) {
      if (processedItem[field.fieldName]) {
        tableData.value[index][field.fieldName] = processedItem[field.fieldName]
      }
    }
  })

  emits('changeTableData', {
    tableName: key,
    tableData: processedTableData,
  })
}

// ==================== 生命周期 & 监听器 ====================

const isUnmounted = ref(false)

// ResizeObserver 监听行高变化
onMounted(() => {
  sendMsg()
  // 在数据加载后刷新合并单元格
  applyMergeCells(200)
  // 初始化 ResizeObserver（自动行高同步）
  nextTick(() => {
    initResizeObserver()
  })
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

const resolveTableSourceData = (sourceData: any, fallback: any[]) => {
  if (Array.isArray(sourceData) && sourceData.length > 0) {
    return sourceData
  }
  return fallback
}

const normalizeTableRowDates = (row: any) => {
  if (!props.config.tableConfig?.controls) {
    return row
  }

  const nextRow = { ...row }
  props.config.tableConfig.controls.forEach((control: any) => {
    if (isDatePickerField(control)) {
      const fieldName = control.fieldName
      if (!fieldName) return

      const propType = resolveDatePickerPropType(control)
      nextRow[fieldName] = parseDatePickerValue(nextRow[fieldName], propType)
      return
    }

    if (isUserSelectSearchField(control)) {
      const fieldName = control.fieldName
      if (!fieldName) return

      nextRow[fieldName] = parseUserSelectSearchValue(nextRow[fieldName])
    }
  })

  return nextRow
}

const mapTableRows = (rows: any[]) => {
  return rows.map((row) => normalizeTableRowDates(row))
}

const initTableData = () => {
  generateBaseData()

  if (!props.subDataList) {
    return
  }

  const tableName = getTableName()
  const defaultData = [cloneDeep(baseData.value) || {}]

  // 创建模式：直接使用数据
  if (props.showType == 'create') {
    const sourceData = resolveTableSourceData(
      props.subDataList[tableName],
      defaultData
    )

    // 如果 tableData 已有数据且长度一致，保持当前顺序（避免拖拽排序后回滚）
    // 只更新数据内容，不改变顺序
    if (
      tableData.value.length > 0 &&
      tableData.value.length === sourceData.length
    ) {
      // 按 _id 匹配更新数据内容
      tableData.value = tableData.value.map((currentRow: any) => {
        const sourceRow = sourceData.find(
          (row: any) => row._id === currentRow._id
        )
        if (sourceRow) {
          return normalizeTableRowDates({ ...sourceRow, _id: currentRow._id })
        }
        return currentRow
      })
    } else {
      tableData.value = mapTableRows(sourceData)
    }
    return
  }

  // 新增模式：清空模板字段
  if (props.showType == 'add') {
    const data = resolveTableSourceData(
      props.subDataList[tableName],
      defaultData
    )

    if (Array.isArray(data)) {
      tableData.value = mapTableRows(
        data.map((item) => {
          const newObj: { [key: string]: any } = {}
          Object.keys(item).forEach((key) => {
            if (key != 'templateMap' && parseBlankTemplate(item[key]).isValid) {
              newObj[key] = ''
            } else {
              newObj[key] = item[key]
            }
          })
          return newObj
        })
      )
    }
    return
  }

  // 编辑模式：直接回显数据
  if (props.showType == 'edit') {
    tableData.value = mapTableRows(
      resolveTableSourceData(props.subDataList[tableName], defaultData)
    )
    console.log(props.subDataList, tableName, 'props.subDataList-------------')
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
  [() => props.subDataList, () => props.visible],
  () => {
    initTableData()
    console.log(props.subDataList, '------props.subDataList-------1111111')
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
  const row = column.params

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
const getMinWidth = (control: any) => {
  if (!control) {
    return 220
  }

  const controlConfig = control.controlConfig || control
  const slotType =
    controlConfig.type ||
    (isDatePickerField(control) ? 'datePicker' : controlConfig.controlType)
  const propType = resolveDatePickerPropType(control)

  const widthMap: Record<string, number> = {
    datePicker:
      propType === 'daterange' || propType === 'datetimerange' ? 360 : 260,
    userSelectSearch: 300,
    input: controlConfig.props?.type === 'textarea' ? 300 : 220,
    uploadImage: 280,
    uploadFile: 300,
    checkbox: getCheckboxColumnWidth(control),
    select: 220,
  }

  return widthMap[slotType] || 220
}

/**
 * 根据 controls 生成表格列配置
 */
const tableColumns = computed(() => {
  console.log(props.config.tableConfig, 'props.config.tableConfig')
  let columns = [
    {
      type: 'seq',
      title: '序号',
      width: 60,
      align: 'center' as const,
      showOverflow: true,
      dragSort: props.showType === 'create',
    },
    ...props.config.tableConfig.controls
      .filter((control: any) => {
        const printable =
          control.print ?? control.visible ?? control.controlConfig?.print
        return printable !== false
      })
      .map((control: any) => {
        const controlConfig = control.controlConfig || control
        const slotType = resolveSubTableColumnSlot(control)
        const columnWidth = getMinWidth(control)
        return {
          field: control.fieldName,
          title: control.label,
          ...(slotType === 'checkbox'
            ? { width: columnWidth, minWidth: columnWidth }
            : { minWidth: columnWidth }),
          align: controlConfig.type === 'input' ? 'left' : ('center' as const),
          showOverflow: true,
          params: {
            ...controlConfig,
            ...control,
            tableName: getTableName(),
          },
          slots: { default: resolveSubTableColumnSlot(control) },
        }
      })
      .filter((control: any) => isShowControl(control)),
    {
      field: 'operate',
      title: '操作',
      minWidth: 300,
      align: 'center' as const,
      showOverflow: true,
      fixed: props.showType == 'add' ? ('right' as const) : undefined,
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

// ==================== 上传预览功能 ====================

const {
  previewVisible,
  previewUrl,
  previewType,
  handlePreviewImage,
  handlePreviewFile,
} = useUploadPreview()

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

// 持续同步定时器（用于滚动条拖拽等非事件触发的情况）
let continuousSyncTimer: number | null = null

// 上次的滚动位置
let lastScrollLeft = 0
let lastScrollTop = 0

/**
 * 获取 vxe-table 的滚动容器（vxe-table 4.x 的滚动容器是 body-inner-wrapper）
 */
const getScrollContainer = () => {
  if (!gridRef.value) return null

  // vxe-table 4.x: 滚动容器是 .vxe-table--body-inner-wrapper
  const scrollContainer = gridRef.value.$el?.querySelector(
    '.vxe-table--body-inner-wrapper'
  )

  // 兼容旧版本：如果找不到，尝试使用 body-wrapper
  if (!scrollContainer) {
    return gridRef.value.$el?.querySelector('.vxe-table--body-wrapper')
  }

  return scrollContainer
}

/**
 * 强制同步蒙层位置（不依赖事件触发）
 * 关键：确保滚动条拖拽时蒙层正确吸附
 */
const forceSyncOverlayPosition = () => {
  if (!overlayRef.value || !gridRef.value) return

  try {
    const tableBodyWrapper = getScrollContainer()
    const headerWrapper = gridRef.value.$el?.querySelector(
      '.vxe-table--header-wrapper'
    )

    if (!tableBodyWrapper) return

    // 获取当前滚动位置
    const scrollLeft = tableBodyWrapper.scrollLeft
    const scrollTop = tableBodyWrapper.scrollTop

    // 同步蒙层滚动位置（强制同步，不判断是否变化）
    overlayRef.value.scrollLeft = scrollLeft
    overlayRef.value.scrollTop = scrollTop

    // 更新记录的滚动位置
    lastScrollLeft = scrollLeft
    lastScrollTop = scrollTop

    // 同步蒙层的尺寸和位置（确保对齐）
    if (headerWrapper) {
      const headerHeight = headerWrapper.offsetHeight || 0
      overlayRef.value.style.top = `${headerHeight}px`
      overlayRef.value.style.left = '0px'

      // 使用外层容器的尺寸
      const outerWrapper = gridRef.value.$el?.querySelector(
        '.vxe-table--body-wrapper'
      )
      const wrapperWidth =
        outerWrapper?.clientWidth || tableBodyWrapper.clientWidth || 0
      const wrapperHeight =
        outerWrapper?.clientHeight || tableBodyWrapper.clientHeight || 0
      overlayRef.value.style.width = `${wrapperWidth}px`
      overlayRef.value.style.height = `${wrapperHeight}px`
    }
  } catch (error) {
    console.error('强制同步蒙层位置失败:', error)
  }
}

/**
 * 启动持续同步（在合并模式下持续监听滚动变化）
 * 关键：解决滚动条拖拽不触发 scroll 事件的问题
 */
const startContinuousSync = () => {
  if (continuousSyncTimer !== null) {
    clearInterval(continuousSyncTimer)
  }

  // 每 50ms 检查一次滚动位置（平衡性能和响应速度）
  continuousSyncTimer = setInterval(() => {
    if (!cellMerge.isMergeMode.value) {
      stopContinuousSync()
      return
    }
    forceSyncOverlayPosition()
  }, 50)
}

/**
 * 停止持续同步
 */
const stopContinuousSync = () => {
  if (continuousSyncTimer !== null) {
    clearInterval(continuousSyncTimer)
    continuousSyncTimer = null
  }
}

/**
 * 同步蒙层滚动（使用 RAF 优化）
 */
const syncOverlayScroll = () => {
  if (!overlayRef.value || !gridRef.value) return

  if (scrollRafId !== null) {
    cancelAnimationFrame(scrollRafId)
  }

  scrollRafId = requestAnimationFrame(() => {
    forceSyncOverlayPosition()
    scrollRafId = null
  })
}

/**
 * 绑定表格滚动事件
 */
const bindScrollListener = () => {
  if (!gridRef.value) return

  try {
    const tableBodyWrapper = getScrollContainer()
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

    // 停止持续同步
    stopContinuousSync()

    const tableBodyWrapper = getScrollContainer()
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

      // 延迟确保表格渲染完成
      dimensionUpdateTimer = setTimeout(() => {
        // 检查必要的元素是否存在
        if (!gridRef.value || !gridRef.value.$el) {
          console.warn('表格未完全渲染，延迟初始化')
          dimensionUpdateTimer = setTimeout(() => {
            updateCellDimensions()
            bindScrollListener()
            // 启动持续同步（关键：解决滚动条拖拽时蒙层错位）
            startContinuousSync()
            forceSyncOverlayPosition()
            dimensionUpdateTimer = null
          }, 200)
          return
        }

        updateCellDimensions()
        bindScrollListener()
        // 启动持续同步（关键：解决滚动条拖拽时蒙层错位）
        startContinuousSync()
        forceSyncOverlayPosition()
        dimensionUpdateTimer = null
      }, 150)
    } else {
      unbindScrollListener()
      stopAutoScroll()
      document.removeEventListener('mousemove', handleGlobalMouseMove)
      document.removeEventListener('mouseup', handleGlobalMouseUp)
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
  stopContinuousSync()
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

  refreshTableAfterRowChange()
}

/**
 * 行数据变更后刷新表格派生状态
 */
const refreshTableAfterRowChange = () => {
  nextTick(() => {
    applyMergeCells(100)
    if (cellMerge.isMergeMode.value) {
      updateCellDimensions()
    }
    syncFixedRowHeight()
    initResizeObserver()
  })
}

/**
 * 获取当前行在 tableData 中的有效索引
 */
const getValidRowIndex = (row: any, rowIndex?: number) => {
  if (
    typeof rowIndex === 'number' &&
    rowIndex >= 0 &&
    rowIndex < tableData.value.length
  ) {
    return rowIndex
  }

  return tableData.value.findIndex(
    (item: any) => (item._id || item.id) === (row._id || row.id)
  )
}

/**
 * 复制行
 */
const handleCopyRow = (row: any, rowIndex?: number) => {
  const currentIndex = getValidRowIndex(row, rowIndex)
  if (currentIndex === -1) {
    return
  }

  const copiedRow = cloneDeep(tableData.value[currentIndex])
  delete copiedRow.id
  delete copiedRow.rowid
  copiedRow._id = generateRandomValue()
  tableData.value.splice(currentIndex + 1, 0, copiedRow)
  refreshTableAfterRowChange()
}

/**
 * 上移/下移行
 */
const handleMoveRow = (rowIndex: number, direction: 'up' | 'down') => {
  const targetIndex = direction === 'up' ? rowIndex - 1 : rowIndex + 1
  if (
    rowIndex < 0 ||
    targetIndex < 0 ||
    rowIndex >= tableData.value.length ||
    targetIndex >= tableData.value.length
  ) {
    return
  }

  const newTableData = [...tableData.value]
  const [currentRow] = newTableData.splice(rowIndex, 1)
  newTableData.splice(targetIndex, 0, currentRow)
  tableData.value = newTableData
  refreshTableAfterRowChange()
}

/**
 * 删除行
 */
const handleDelete = (row: any, rowIndex?: number) => {
  if (tableData.value.length <= 1) {
    return
  }

  const currentIndex = getValidRowIndex(row, rowIndex)
  if (currentIndex === -1) {
    return
  }

  tableData.value.splice(currentIndex, 1)
  refreshTableAfterRowChange()
}

/**
 * 处理行拖拽结束
 * vxe-grid 的拖拽只是视觉排序，需要从表格获取实际顺序并更新 tableData
 */
const handleRowDragEnd = (event: any) => {
  console.log('行拖拽结束事件:', event)

  // 从 vxe-grid 获取当前排序后的数据
  if (gridRef.value) {
    const sortedData =
      gridRef.value.getTableData?.()?.fullData ||
      gridRef.value.getData?.() ||
      []

    if (sortedData && sortedData.length > 0) {
      // 更新 tableData 为排序后的顺序
      tableData.value = [...sortedData]
      console.log('拖拽排序后数据已更新:', tableData.value)
    }
  }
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

  // 同步固定列行高
  syncFixedRowHeight()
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
const EDGE_THRESHOLD = 80 // 边缘触发阈值（像素）- 增大触发区域
let currentMouseX = 0 // 当前鼠标X坐标
let currentMouseY = 0 // 当前鼠标Y坐标

/**
 * 根据鼠标坐标计算单元格位置（支持鼠标在蒙层外）
 * 关键：当鼠标移出蒙层区域后，也能正确计算目标单元格
 */
const calculateCellFromCoordinates = (mouseX: number, mouseY: number) => {
  if (!overlayRef.value || !gridRef.value) return null

  const tableBodyWrapper = gridRef.value.$el?.querySelector(
    '.vxe-table--body-wrapper'
  )
  if (!tableBodyWrapper) return null

  // 获取蒙层边界（不含滚动偏移）
  const overlayRect = overlayRef.value.getBoundingClientRect()

  // 获取表头高度
  const headerWrapper = gridRef.value.$el?.querySelector(
    '.vxe-table--header-wrapper'
  )
  let headerHeight = 0
  if (headerWrapper) {
    headerHeight = headerWrapper.offsetHeight || 0
  }

  // 计算鼠标相对于蒙层可视区域的位置
  const mouseRelativeX = mouseX - overlayRect.left
  const mouseRelativeY = mouseY - overlayRect.top

  // 考虑滚动偏移，计算实际内容区域位置
  const scrollLeft = overlayRef.value.scrollLeft
  const scrollTop = overlayRef.value.scrollTop

  // 实际内容区域的 X 坐标（加上滚动偏移）
  const contentX = mouseRelativeX + scrollLeft
  // 实际内容区域的 Y 坐标（加上滚动偏移）
  const contentY = mouseRelativeY + scrollTop

  // 计算列位置
  let totalWidth = 0
  let colIndex = -1
  for (let i = 0; i < columnWidths.value.length; i++) {
    const colWidth = columnWidths.value[i]?.width || 100
    if (contentX >= totalWidth && contentX < totalWidth + colWidth) {
      colIndex = i
      break
    }
    totalWidth += colWidth
  }

  // 鼠标在左侧外部 - 设置为第一列
  if (colIndex === -1 && contentX < 0) {
    colIndex = 0
  }
  // 鼠标在右侧外部 - 设置为最后一列
  if (colIndex === -1 && contentX >= totalWidth) {
    colIndex = columnWidths.value.length - 1
  }

  // 计算行位置
  let totalHeight = 0
  let rowIndex = -1
  for (let i = 0; i < rowHeights.value.length; i++) {
    const rowHeight = rowHeights.value[i] || 40
    if (contentY >= totalHeight && contentY < totalHeight + rowHeight) {
      rowIndex = i
      break
    }
    totalHeight += rowHeight
  }

  // 鼠标在上方外部 - 设置为第一行
  if (rowIndex === -1 && contentY < 0) {
    rowIndex = 0
  }
  // 鼠标在下方外部 - 设置为最后一行
  if (rowIndex === -1 && contentY >= totalHeight) {
    rowIndex = rowHeights.value.length - 1
  }

  // 验证索引有效性
  if (
    rowIndex >= 0 &&
    rowIndex < rowHeights.value.length &&
    colIndex >= 0 &&
    colIndex < columnWidths.value.length
  ) {
    return { row: rowIndex, col: colIndex }
  }

  return null
}

/**
 * 获取单元格位置信息（优先从事件目标，其次从坐标计算）
 */
const getCellPosition = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  const cell = target.closest('.merge-overlay-cell') as HTMLElement

  // 如果能从 DOM 获取，优先使用
  if (cell) {
    const row = parseInt(cell.dataset.row || '-1')
    const col = parseInt(cell.dataset.col || '-1')
    return { row, col }
  }

  // DOM 获取失败时，从坐标计算（支持鼠标在蒙层外）
  return calculateCellFromCoordinates(event.clientX, event.clientY)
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
 * 处理自动滚动（改进：鼠标在容器外也能触发滚动）
 * 关键：无论鼠标在容器内部还是外部，都能正确检测并触发滚动
 */
const handleAutoScroll = () => {
  if (!gridRef.value || !overlayRef.value || !cellMerge.isDragging.value) {
    stopAutoScroll()
    return
  }

  const tableBodyWrapper = getScrollContainer()
  if (!tableBodyWrapper) {
    stopAutoScroll()
    return
  }

  // 获取蒙层的边界信息（可视区域）
  const overlayRect = overlayRef.value.getBoundingClientRect()

  // 计算鼠标相对于蒙层可视区域的位置
  // 注意：当鼠标在蒙层外时，relativeX/Y 可能为负值或超过 width/height
  const relativeX = currentMouseX - overlayRect.left
  const relativeY = currentMouseY - overlayRect.top

  // 判断是否需要滚动
  let scrollDeltaX = 0
  let scrollDeltaY = 0

  // ===== 水平滚动检测 =====
  // 鼠标在左侧边缘或左侧外部（relativeX < EDGE_THRESHOLD 或 relativeX < 0）
  if (relativeX < EDGE_THRESHOLD) {
    // 计算滚动速度：距离边缘越远，速度越快
    const distance = Math.max(1, EDGE_THRESHOLD - Math.max(relativeX, 0))
    scrollDeltaX = -Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 4
    )
  }
  // 鼠标在右侧边缘或右侧外部
  else if (relativeX > overlayRect.width - EDGE_THRESHOLD) {
    const distance = Math.max(
      1,
      Math.min(relativeX, overlayRect.width) -
        (overlayRect.width - EDGE_THRESHOLD)
    )
    scrollDeltaX = Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 4
    )
  }

  // ===== 垂直滚动检测 =====
  // 鼠标在上侧边缘或上侧外部
  if (relativeY < EDGE_THRESHOLD) {
    const distance = Math.max(1, EDGE_THRESHOLD - Math.max(relativeY, 0))
    scrollDeltaY = -Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 4
    )
  }
  // 鼠标在下侧边缘或下侧外部
  else if (relativeY > overlayRect.height - EDGE_THRESHOLD) {
    const distance = Math.max(
      1,
      Math.min(relativeY, overlayRect.height) -
        (overlayRect.height - EDGE_THRESHOLD)
    )
    scrollDeltaY = Math.min(
      SCROLL_SPEED * (1 + distance / EDGE_THRESHOLD),
      SCROLL_SPEED * 4
    )
  }

  // 检查是否可以继续滚动（避免无效滚动）
  const canScrollX =
    (scrollDeltaX < 0 && tableBodyWrapper.scrollLeft > 0) ||
    (scrollDeltaX > 0 &&
      tableBodyWrapper.scrollLeft <
        tableBodyWrapper.scrollWidth - tableBodyWrapper.clientWidth)
  const canScrollY =
    (scrollDeltaY < 0 && tableBodyWrapper.scrollTop > 0) ||
    (scrollDeltaY > 0 &&
      tableBodyWrapper.scrollTop <
        tableBodyWrapper.scrollHeight - tableBodyWrapper.clientHeight)

  // 执行滚动
  if (
    (scrollDeltaX !== 0 && canScrollX) ||
    (scrollDeltaY !== 0 && canScrollY)
  ) {
    if (canScrollX) {
      tableBodyWrapper.scrollLeft += scrollDeltaX
    }
    if (canScrollY) {
      tableBodyWrapper.scrollTop += scrollDeltaY
    }

    // 立即同步蒙层滚动（不依赖事件）
    overlayRef.value.scrollLeft = tableBodyWrapper.scrollLeft
    overlayRef.value.scrollTop = tableBodyWrapper.scrollTop

    // 继续自动滚动
    autoScrollTimer = requestAnimationFrame(handleAutoScroll)
  } else {
    // 不需要滚动，但仍在拖动状态，继续检测（保持循环）
    if (cellMerge.isDragging.value) {
      autoScrollTimer = requestAnimationFrame(handleAutoScroll)
    } else {
      stopAutoScroll()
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

/**
 * 蒙层滚轮事件处理（将滚轮事件转发到表格滚动容器）
 * 关键：解决合并模式下蒙层遮挡导致无法滚动的问题
 */
const handleOverlayWheel = (event: WheelEvent) => {
  const scrollContainer = getScrollContainer()
  if (!scrollContainer) return

  // 将滚轮事件转发到表格滚动容器
  // deltaY > 0 表示向下滚动，deltaY < 0 表示向上滚动
  scrollContainer.scrollTop += event.deltaY
  scrollContainer.scrollLeft += event.deltaX

  // 立即同步蒙层滚动位置
  if (overlayRef.value) {
    overlayRef.value.scrollTop = scrollContainer.scrollTop
    overlayRef.value.scrollLeft = scrollContainer.scrollLeft
  }
}

const normalizeOverlayIndex = (index: string | number) => Number(index)

const getOverlayRowHeight = (rowIndex: string | number) => {
  const index = normalizeOverlayIndex(rowIndex)
  return rowHeights.value[index] ? `${rowHeights.value[index]}px` : '40px'
}

const getOverlayColumnWidth = (colIndex: string | number) => {
  const index = normalizeOverlayIndex(colIndex)
  return columnWidths.value[index]?.width
    ? `${columnWidths.value[index].width}px`
    : 'auto'
}

const isOverlayCellSelected = (
  rowIndex: string | number,
  colIndex: string | number
) => cellMerge.isCellSelected(Number(rowIndex), Number(colIndex))

const isOverlayCellMerged = (
  rowIndex: string | number,
  colIndex: string | number
) => cellMerge.isCellMerged(Number(rowIndex), Number(colIndex))

const isOverlayCellStartingPoint = (
  rowIndex: string | number,
  colIndex: string | number
) => cellMerge.isCellStartingPoint(Number(rowIndex), Number(colIndex))

const getOverlayCellMergeInfo = (
  rowIndex: string | number,
  colIndex: string | number
) => cellMerge.getCellMergeInfo(Number(rowIndex), Number(colIndex))

// ==================== 工具函数 ====================

/**
 * 获取选项列表（支持自定义与字典异步数据源）
 */
const getOptions = (column: any) => {
  const params = column.params || column
  const useDictionary = getSelectUseDictionary(params)
  if (useDictionary) {
    const cached = getCachedDictionaryOptions(useDictionary)
    if (cached.length) return cached
    loadDictionaryOptions(useDictionary)
    return []
  }
  return getSelectOptions(params)
}

/**
 * 格式化复选框显示值
 */
const formatCheckboxValue = (value: any, column: any) => {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return '-'
  }

  const values = Array.isArray(value) ? value : [value]
  const options = getOptions(column)

  return values
    .map(
      (val: any) => options.find((opt: any) => opt.value === val)?.label || val
    )
    .join(', ')
}

/**
 * 获取文件数量显示文本
 */
const getFileCount = (fileList: any[]): string => {
  if (!Array.isArray(fileList) || fileList.length === 0) {
    return '上传文件'
  }

  // 计算待上传和已上传的数量
  const pendingCount = fileList.filter(
    (item: any) => item && item.raw && !item.url
  ).length
  const uploadedCount = fileList.filter(
    (item: any) => typeof item === 'string' || (item && item.url)
  ).length

  if (pendingCount > 0) {
    return `${uploadedCount}个文件 (${pendingCount}待上传)`
  }
  return `${uploadedCount}个文件`
}

/**
 * 处理文件列表更新
 */
const handleUpdateFileList = (row: any, column: any, newList: any[]) => {
  // 直接更新行数据中的字段
  row[column.field] = newList
}

/**
 * 处理文件变化
 */
const handleFileChange = (
  _row: any,
  _column: any,
  event: { file: any; uploadList: any[] }
) => {
  // 文件列表已经在 v-model:file-list 中自动更新
  // 这里可以添加额外的处理逻辑
  console.log('文件变化:', event.file.name, event.uploadList.length)
}

// ==================== 对外暴露 ====================

/**
 * 获取当前表格数据（包括拖拽排序后的顺序）
 * vxe-grid 的拖拽只是视觉排序，需要从表格内部获取实际顺序
 */
const getSortedTableData = () => {
  if (!gridRef.value) {
    return tableData.value
  }

  // 从 vxe-grid 获取当前显示顺序的数据
  const tableInstance = gridRef.value
  const fullData =
    tableInstance.getTableData?.()?.fullData ||
    tableInstance.getData?.() ||
    tableData.value

  return fullData
}

/**
 * 处理所有待上传文件并返回处理后的数据
 * 在保存前调用此方法确保所有文件已上传
 */
const processAllPendingFiles = async () => {
  console.log('processAllPendingFiles called, tableData:', tableData.value)
  await sendMsg()
  console.log('sendMsg completed, tableData after:', tableData.value)
  return tableData.value
}

defineExpose({
  tableData,
  fullValidEvent,
  cellMergeInstance: cellMerge,
  processAllPendingFiles,
  getSortedTableData,
})
</script>

<style scoped lang="scss">
/* ==================== 子表格容器 ==================== */
.sub-table-container {
  width: 100%;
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
    height: 100%;
  }

  .showFooter {
    height: calc(100% - 110px);
  }

  .detailTable {
    height: calc(100% - 40px);
  }

  /* 单元格溢出处理 */
  :deep(.vxe-cell) {
    overflow: visible !important;
  }

  .sub-table-operate {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex-wrap: wrap;

    .sub-table-move-btn:not(.is-disabled) {
      color: var(--el-color-primary);

      :deep(.el-icon) {
        color: var(--el-color-primary);
      }
    }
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
      height: 100%;
      padding: 12px;
      border: 1px dashed var(--border-dark);
      background-color: #fff;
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

  /* 复选框样式 */
  .sub-table-checkbox {
    flex-shrink: 0;
    margin: 0 auto;

    :deep(.checkbox-container) {
      flex-wrap: nowrap;
    }
  }

  /* 下拉选择框样式 */
  .sub-table-select {
    width: 100%;
    padding-top: 12px;
  }

  .sub-table-user-select-search {
    width: 100%;
    padding-top: 12px;
  }

  /* 紧凑型上传组件样式 */
  .sub-table-upload-compact {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 32px;

    .compact-preview {
      display: flex;
      align-items: center;
    }

    .empty-text {
      color: var(--text-placeholder);
      font-size: 14px;
    }
  }
}

/* ==================== 上传弹出框样式 ==================== */
.upload-popover {
  .image-preview-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .preview-thumb-small {
      width: 50px;
      height: 50px;
      border-radius: 4px;
      object-fit: cover;
      cursor: pointer;
      border: 1px solid var(--border-dark);
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--primary-color);
        transform: scale(1.1);
      }
    }
  }

  .file-preview-list-compact {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 150px;
    overflow-y: auto;

    .file-item-compact {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      background-color: var(--fill-light);
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background-color: var(--primary-color-8);
      }

      .file-name-compact {
        flex: 1;
        font-size: 12px;
        color: var(--text-primary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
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
:deep(.vxe-table--body-inner-wrapper) {
  scrollbar-width: thin;

  overflow-x: hidden !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }
}

/* 单元格高度自动撑开 */
:deep(.vxe-body--row) {
  height: auto !important;
}

:deep(.vxe-body--column) {
  height: auto !important;
}

:deep(.vxe-cell) {
  max-height: none !important;
  height: auto !important;
  white-space: pre-wrap !important;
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

/* ==================== 图片预览对话框样式 ==================== */
.image-preview-dialog {
  .el-dialog__body {
    padding: 0;
  }

  .preview-image-container {
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: var(--fill-dark);
    border-radius: 8px;
    overflow: hidden;

    .preview-image-full {
      max-width: 100%;
      max-height: 70vh;
      object-fit: contain;
    }
  }
}
</style>
