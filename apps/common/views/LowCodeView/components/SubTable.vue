<template>
  <div class="sub-table-container" ref="subTableContainer">
    <div class="sub-table-label" v-if="props.showType != 'create'">
      {{ config.label }}
    </div>
    <vxe-grid
      ref="gridRef"
      :data="tableData"
      :columns="tableColumns"
      border="none"
      stripe
      :edit-rules="editRules"
      show-overflow
      :scroll-x="{ enabled: true, gt: 0 }"
      :row-config="{
        isHover: true,
        keyField: '_id',
      }"
      @cell-click="handleRowClick"
    >
      <template #customSeq="{ $rowIndex }">
        <div v-if="props.showType == 'create'">{{ $rowIndex }}</div>
        <div v-else>{{ $rowIndex + 1 }}</div>
      </template>

      <template #blankFill="{ row, column }">
        <div>
          <BlankFillInput
            v-if="isTemplate(row, column)"
            v-model="row[column.field]"
            :template="row.templateMap[column.field].value"
            placeholder="请输入"
            :disabled="FormItemIsDisable(column)"
            v-bind="column.params.props"
            @blankFillChange="handleBlankFillInputChange(row, column)"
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

      <template #input="{ row, column }">
        <div>
          <BlankFillInput
            v-if="isTemplate(row, column)"
            v-model="row[column.field]"
            :template="row.templateMap[column.field].value"
            placeholder="请输入"
            :disabled="FormItemIsDisable(column)"
            v-bind="column.params.props"
            @blankFillChange="handleBlankFillInputChange(row, column)"
          />

          <Input
            v-model="row[column.field]"
            placeholder="请输入"
            :disabled="FormItemIsDisable(column)"
            v-bind="column.params.props"
            v-else-if="!appStore.isMobile"
            @change="handleInputChange(row, column)"
          />

          <div v-else class="input-value-box">
            {{ row[column.field] || '-' }}
          </div>
        </div>
      </template>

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

      <template #inputNumber="{ row, column }">
        <div>
          <InputNumber
            v-model="row[column.field]"
            :precision="
              column.params.decimalPlaces && Number(column.params.decimalPlaces)
            "
            placeholder="请输入"
            :disabled="FormItemIsDisable(column)"
            v-if="!appStore.isMobile"
          />
          <div v-else>{{ row[column.field] || '-' }}</div>
        </div>
      </template>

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

      <template #seq="data">
        <div>{{ data.$rowIndex + 1 }}</div>
      </template>
      <template #operate="{ row }" v-if="isShowAddBtn">
        <div>
          <Button type="danger" size="small" @click="handleDelete(row)">
            删除行
          </Button>
        </div>
      </template>
    </vxe-grid>

    <div class="sub-table-footer" v-if="isShowAddBtn">
      <button @click="addRow" class="add-row-btn">
        <svg-icon icon-class="plus" size="14px" />
        添加行
      </button>
    </div>

    <Dialog
      v-model:visible="addOrEditDialogVisible"
      :title="`编辑第${currentRow?.$rowIndex + 1}行数据`"
      append-to-body
      width="100%"
      fullscreen
    >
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
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { computed, defineEmits, defineExpose, onMounted, ref, watch } from 'vue'

import SvgIcon from '@monorepo/svgIcon'
import {
  Button,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  Input,
  InputNumber,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import { useLowCode } from '../../../store'
import { useAppStore } from '../../../store/modules/app'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { parseBlankTemplate } from '../hooks'
import BlankFillInput from './BlankFillInput.vue'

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
}>()

const lowCodeStore = useLowCode()
const appStore = useAppStore()
const subTableContainer = ref<any>(null)

const addOrEditDialogVisible = ref(false)

const { height: tableHeight } = useElementSize(subTableContainer)

// 表格数据
const tableData = ref<any[]>([])

const baseData = ref({})
// 生成基础数据结构
const generateBaseData = () => {
  let baseObj: any = {}

  if (!props.config.tableConfig) {
    return
  }

  props.config.tableConfig.controls.forEach((control: any) => {
    baseObj[control.fieldName] = control.controlConfig.multiple ? [] : ''
  })

  baseData.value = baseObj
}

const gridRef = ref<any>(null)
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
      // 可以在这里添加错误提示
    } else {
      console.log('校验成功')
      return true
    }
  }
}

// 合并单元格配置
onMounted(() => {
  sendMsg()
  // 在数据加载后刷新合并单元格
  setTimeout(() => {
    if (gridRef.value && props.mergeCells) {
      gridRef.value.setMergeCells(props.mergeCells)
    }
  }, 100)
})

// 监听 mergeCells 变化
watch(
  () => props.mergeCells,
  (newVal) => {
    if (gridRef.value && newVal) {
      gridRef.value.clearMergeCells()
      gridRef.value.setMergeCells(newVal)
    }
  },
  { deep: true }
)

const emits = defineEmits<{
  (e: 'changeTableData', data: any): void
}>()

const sendMsg = () => {
  let key = props.config.tableConfig.tableName
  if (props.config.controlType == 'CUSTOM_TABLE') {
    key = props.config.fieldName
  }

  emits('changeTableData', {
    tableName: key,
    tableData: tableData.value.map((item: any) => {
      Object.keys(item).forEach((key) => {
        if (key.includes('_KEY')) {
          delete item[key]
        }
        // if (key.includes('_id')) {
        //   delete item[key]
        // }
      })

      // 处理模板数据，生成 data 属性
      if (item.templateMap) {
        Object.keys(item.templateMap).forEach((fieldName) => {
          const templateInfo = item.templateMap[fieldName]
          if (templateInfo && templateInfo.isTemplate && templateInfo.value) {
            const fieldData = item[fieldName] // 获取对应字段的数据数组
            if (Array.isArray(fieldData)) {
              // 将模板中的 {blank} 占位符替换为数组中的值
              let processedValue = templateInfo.value
              fieldData.forEach((value) => {
                // 替换第一个遇到的 {{{bank}}} 占位符
                processedValue = processedValue.replace(
                  '{{{bank}}}',
                  value || ''
                )
              })
              // 为该字段创建 data 属性
              item[`${fieldName}_data`] = processedValue
            }
          }
        })
      }

      return item
    }),
  })
}

watch(
  [() => props.config, () => props.subDataList, () => props.visible],
  () => {
    generateBaseData()
    if (props.subDataList) {
      if (props.showType == 'create') {
        tableData.value = props.subDataList[
          props.config.tableConfig.tableName
        ] || [cloneDeep(baseData.value) || {}]
      }

      if (props.showType == 'add') {
        console.log(props.subDataList, 'props.subDataList')

        let data: any
        if (props.config.controlType == 'CUSTOM_TABLE') {
          data = props.subDataList[props.config.fieldName] || [
            cloneDeep(baseData.value) || {},
          ]
        } else {
          data = props.subDataList[props.config.tableConfig.tableName] || [
            cloneDeep(baseData.value) || {},
          ]
        }

        if (Array.isArray(data)) {
          tableData.value = data.map((item) => {
            const newObj: { [key: string]: any } = {}
            Object.keys(item).forEach((key) => {
              if (
                key != 'templateMap' &&
                parseBlankTemplate(item[key]).isValid
              ) {
                newObj[key] = ''
              } else {
                newObj[key] = item[key]
              }
            })
            return newObj
          })
        }
      }

      if (props.showType == 'edit') {
        const data = props.subDataList[props.config.tableConfig.tableName] || [
          cloneDeep(baseData.value) || {},
        ]

        // if (Array.isArray(data)) {
        //   tableData.value = data.map((item) => {
        //     const newObj: { [key: string]: any } = {}
        //     Object.keys(item).forEach((key) => {
        //       if (
        //         key != 'templateMap' &&
        //         parseBlankTemplate(item[key]).isValid
        //       ) {
        //         newObj[key] = ''
        //       } else {
        //         newObj[key] = item[key]
        //       }
        //     })
        //     return newObj
        //   })
        // }
        // debugger

        if (props.config.controlType == 'CUSTOM_TABLE') {
          tableData.value = props.subDataList[props.config.fieldName] || [
            cloneDeep(baseData.value) || {},
          ]
        } else {
          //  编辑后回显逻辑
          tableData.value = props.subDataList[
            props.config.tableConfig.tableName
          ] || [cloneDeep(baseData.value) || {}]
        }
      }

      console.log(tableData.value, 'tableData.value')
      console.log(props.subDataList, 'props.subDataList')
      console.log('--------------------------------')
    }
  },
  {
    deep: true,
    immediate: true,
  }
)

watch(
  [() => tableData.value],
  () => {
    sendMsg()
    // 数据变化后重新应用合并单元格配置
    // setTimeout(() => {
    //   if (gridRef.value && props.mergeCells && props.mergeCells.length > 0) {
    //     gridRef.value.clearMergeCells()
    //     gridRef.value.setMergeCells(props.mergeCells)
    //   }
    // }, 50)
  },
  {
    deep: true,
  }
)

const handleBlankFillInputChange = (row: any, column: any) => {}

const FormItemIsDisable = (row: any) => {
  if (props.showType == 'create') {
    return false
  }

  if (!props.nodeId && props.showType == 'edit') {
    return true
  }

  if (!props.currentNode) {
    return false
  }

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

// 控制项是否显示
const isShowControl = (column: any) => {
  let row: any = {}
  if (props.showType == 'edit') {
    row = column.params.props
  }

  if (props.showType == 'add') {
    row = column.params
  }

  // 编辑状态下没有节点则默认展示
  if (!props.currentNode && props.showType == 'edit') {
    return true
  }

  // 新增状态下也有节点 - 发起人节点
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

const isShowAddBtn = computed(() => {
  console.log(props.config, '----props.config----')

  if (!props.disabled && props.config.controlType == 'TABLE') {
    return true
  }

  return (
    !props.disabled &&
    (props.config.controlType == 'CUSTOM_TABLE' ||
      props.config?.props?.type == 'templateTable') &&
    props.showType == 'create'
  )
})

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[24px]'
})

const editRules = computed(() => {
  const rules: any = {}
  props.config.tableConfig.controls.forEach((control: any) => {
    if (control.required) {
      rules[control.fieldName] = [
        {
          validator: ({ cellValue, row, column }: any) => {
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

const getMinWidth = (controlConfig: any) => {
  if (controlConfig.type === 'datePicker') {
    if (controlConfig.props.type === 'daterange') {
      return 360
    }
    return 260
  }

  if (controlConfig.type === 'userSelectSearch') {
    return 300
  }

  if (controlConfig.type === 'input') {
    if (controlConfig.props.type === 'textarea') {
      return 300
    }
    return 220
  }

  return 220
}

// 根据 controls 生成表格列配置
const tableColumns = computed(() => {
  let columns = [
    {
      field: '_seq',
      title: '序号',
      width: 60,
      align: 'center' as const,
      // fixed: 'left' as const,
      showOverflow: true,
      slots: { default: 'customSeq' },
    },
    ...props.config.tableConfig.controls
      .filter((control: any) => control.print !== false)
      .map((control: any) => ({
        field: control.fieldName,
        title: control.label,
        minWidth: getMinWidth(control.controlConfig),
        align:
          control.controlConfig.type === 'input' ? 'left' : ('center' as const),
        showOverflow: true,
        params: {
          ...control.controlConfig,
          tableName: props.config.tableConfig.tableName,
        },
        slots: { default: control.controlConfig.type }, // 使用 slots 属性指定插槽名称
      }))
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

  if (
    props.showType != 'create' &&
    props.config.controlType == 'CUSTOM_TABLE'
  ) {
    columns = columns.filter((item: any) => item.field !== 'operate')
  }

  if (props.disabled) {
    return columns.filter((item: any) => item.field !== 'operate')
  }
  return columns
})

// 生成随机数value
const generateRandomValue = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

const addRow = () => {
  tableData.value.push({
    _id: generateRandomValue(),
    ...cloneDeep(baseData.value),
  })

  console.log(generateRandomValue())

  console.log(tableData.value, 'tableData.value---')
}

const handleDelete = (row: any) => {
  tableData.value = tableData.value.filter(
    (item: any) => (item._id || item.id) !== (row._id || row.id)
  )
}

const currentRow = ref<any>()
const infoRowControls = ref<any[]>([])
const rowData = ref<any>({})
const rowDataRules = ref<any>({})

// 涉及合并的行
const mergedRows = computed(() => {
  let rows: any[] = []
  if (!Array.isArray(props.mergeCells)) {
    return []
  }

  ;(props.mergeCells || []).forEach((item: any) => {
    rows.push({
      row: item.row,
      col: item.col,
      colspan: item.colspan,
      startRow: item.row,
    })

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

// 列的Key
const columnKey = computed(() => {
  return props.config.tableConfig.controls.map((item: any) => item.fieldName)
})

// 获取被合并的列 key 值
const getMergedColumnKey = (row: any) => {
  // return columnKey.value.slice(row.col, row.colspan)

  return {
    start: columnKey.value[row.col - 1],
    keys: columnKey.value.slice(row.col, row.colspan),
  }
}

const currentMergeKey = ref<any>({})
const handleRowClick = (row: any) => {
  if (!appStore.isMobile) {
    return
  }
  // 当前点击的行
  const rowIndex = row.rowIndex

  addOrEditDialogVisible.value = true
  infoRowControls.value = props.config.tableConfig.controls.map((i: any) => ({
    ...i.controlConfig,
    fieldName: i.controlConfig.fieldName || i.fieldName,
  }))

  infoRowControls.value
    .filter((i) => i.required)
    .forEach((i: any) => {
      rowDataRules.value[i.fieldName] = [
        { required: i.required, message: i.placeholder || `请输入${i.label}` },
      ]
    })

  // 判断是否是有合的并行
  if (mergedRows.value.some((item: any) => item.row === rowIndex)) {
    // 当前合并行的数据
    const mergedRow = mergedRows.value.filter(
      (item: any) => item.row === rowIndex
    )

    if (mergedRow.length == 1) {
      // 当前合并行的列
      const mergeKey = getMergedColumnKey(mergedRow[0])
      currentMergeKey.value = mergeKey
      // 被列合并的不展示控件
      infoRowControls.value = infoRowControls.value.filter(
        (i: any) => !mergeKey.keys.includes(i.fieldName)
      )

      rowData.value[mergeKey.start] =
        tableData.value[mergedRow[0].startRow][mergeKey.start]
    }
  } else {
    rowData.value = tableData.value[rowIndex]
  }

  currentRow.value = row
}

const formRef = ref<any>(null)
const handleSubmitRowData = () => {
  formRef.value?.validate(async (valid: any) => {
    if (valid) {
      // 设置参数到当前行中
      const cData = tableData.value.find(
        (item: any) => item._id === currentRow.value.rowid
      )

      Object.keys(rowData.value).forEach((key: any) => {
        if (
          !currentMergeKey.value.keys?.includes(key) &&
          currentMergeKey.value.start !== key
        ) {
          cData[key] = rowData.value[key]
        }
      })

      const mergedRow = mergedRows.value.filter(
        (item: any) => item.row === currentRow.value.$rowIndex
      )
      if (mergedRow.length == 1) {
        tableData.value[mergedRow[0].startRow][currentMergeKey.value.start] =
          rowData.value[currentMergeKey.value.start]
      }

      rowData.value = {}
      addOrEditDialogVisible.value = false
    }
  })
}

const handleInputChange = (row: any, column: any) => {
  if (props.showType != 'create') {
    return
  }

  const isTemplate = parseBlankTemplate(row[column.field])

  if (row.templateMap) {
    row.templateMap[column.field] = {
      value: row[column.field],
      isTemplate: isTemplate.isValid,
    }
  } else {
    row.templateMap = {
      [column.field]: {
        value: row[column.field],
        isTemplate: isTemplate.isValid,
      },
    }
  }
}

const isTemplate = (row: any, column: any): boolean => {
  if (props.showType == 'create') {
    return false
  }

  if (row.templateMap && row.templateMap[column.field]) {
    return parseBlankTemplate(row.templateMap[column.field].value).isValid
  }

  return false
}

const isFormItemTemplate = (row: any): boolean => {
  if (!tableData.value[currentRow.value?.$rowIndex]?.templateMap) {
    return false
  }

  let targetValue =
    tableData.value[currentRow.value?.$rowIndex]?.templateMap[row.fieldName]
  if (targetValue && targetValue.isTemplate) {
    return true
  }

  return false
}

const getFormItemTemplate = (row: any) => {
  let targetValue =
    tableData.value[currentRow.value?.$rowIndex]?.templateMap[row.fieldName]
  if (targetValue && targetValue.isTemplate) {
    return targetValue.value
  }
}

const getOptions = (column: any) => {
  if (column.params?.props?.options) {
    return column.params.props.options
  }

  return []
}

defineExpose({
  tableData,
  fullValidEvent,
})
</script>

<style scoped lang="scss">
.sub-table-container {
  width: 100%;
  // height: 50vh;
  // min-height: 400px;
  margin-top: 24px;

  .sub-table-label {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;
  }

  :deep(.vxe-cell) {
    overflow: visible !important;
  }

  .input-value-box {
    border-radius: 2px;
    border: 1px solid var(--border-dark);
  }

  .sub-table-footer {
    display: flex;
    padding: 12px 16px;
    justify-content: center;
    background-color: var(--fill-dark);
    border-top: 1px solid var(--border-dark);
    border-bottom-left-radius: 6px;
    border-bottom-right-radius: 6px;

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

      &:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }

      &:active {
        transform: translateY(1px);
      }
    }
  }
  .sub-table-select {
    width: 100%;
  }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 6px !important;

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

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: 10px;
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

:deep(.vxe-cell) {
  max-height: none !important;
}

:deep(.vxe-table--fixed-right-wrapper),
:deep(.vxe-table--fixed-left-wrapper) {
  z-index: 100;
  // background-color: var(--vxe-body-row);
}
</style>

<style>
.subTable-row-data-dialog-footer {
  position: absolute;
  bottom: 0;
  width: calc(100% - 32px);
  padding: 10px 0;
}

.sub-table-form-item-dialog {
  .el-form-item__label {
    padding: 0 !important;
  }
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
