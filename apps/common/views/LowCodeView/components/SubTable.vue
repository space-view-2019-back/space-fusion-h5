<template>
  <div class="sub-table-container" ref="subTableContainer">
    <div class="sub-table-label">{{ config.label }}</div>
    <vxe-grid
      ref="gridRef"
      :data="tableData"
      :columns="tableColumns"
      border="none"
      :height="height - 100"
      stripe
      :edit-rules="editRules"
      show-overflow
      :row-config="{
        isHover: true,
        keyField: 'id',
      }"
    >
      <template #input="{ row, column }">
        <Input v-model="row[column.field]" placeholder="请输入" />
      </template>

      <template #select="{ row, column }">
        <div class="sub-table-select">
          <SelectV2
            v-model="row[column.field]"
            placeholder="请选择"
            :popper-append-to-body="true"
            popper-class="sub-table-select-popper"
            :options="column.params.props.options"
          ></SelectV2>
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
          />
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
          />
        </div>
      </template>

      <template #datePicker="{ row, column }">
        <div>
          <DatePicker
            v-model="row[column.field]"
            :placeholder="column.params.label"
            v-bind="column.params.props"
          />
        </div>
      </template>

      <template #seq="data">
        <div>{{ data.$rowIndex + 1 }}</div>
      </template>
      <template #operate="{ row }">
        <div>
          <Button type="danger" size="small" @click="handleDelete(row)">
            删除行
          </Button>
        </div>
      </template>
    </vxe-grid>
    <div class="sub-table-footer">
      <button @click="addRow" class="add-row-btn">
        <svg-icon icon-class="plus" size="14px" />
        添加行
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { computed, defineEmits, defineExpose, onMounted, ref, watch } from 'vue'

import SvgIcon from '../../../../../packages/svgIcon'
import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  Select,
  SelectOption,
  SelectV2,
  UserSelectSearch,
} from '../../../../../packages/ui'
import { useLowCode } from '../../../store'

const props = defineProps<{
  config: any
  subDataList: any
}>()

const lowCodeStore = useLowCode()

const subTableContainer = ref<any>(null)

const { height } = useElementSize(subTableContainer)

// 表格数据
const tableData = ref<any[]>([])

const baseData = ref({})
// 生成基础数据结构
const generateBaseData = () => {
  let baseObj: any = {}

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

onMounted(() => {
  sendMsg()
})

const emits = defineEmits<{
  (e: 'changeTableData', data: any): void
}>()

const sendMsg = () => {
  emits('changeTableData', {
    tableName: props.config.tableConfig.tableName,
    tableData: tableData.value.map((item: any) => {
      Object.keys(item).forEach((key) => {
        if (key.includes('_KEY')) {
          delete item[key]
        }
      })
      return item
    }),
  })
}

watch(
  [() => props.config],
  () => {
    generateBaseData()
    tableData.value = props.subDataList[props.config.tableConfig.tableName] || [
      cloneDeep(baseData.value) || {},
    ]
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
  },
  {
    deep: true,
  }
)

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

  return 220
}

// 根据 controls 生成表格列配置
const tableColumns = computed(() => {
  return [
    {
      field: '_seq',
      title: '序号',
      width: 60,
      align: 'center' as const,
      fixed: 'left' as const,
      showOverflow: true,
      slots: { default: 'seq' },
    },
    ...props.config.tableConfig.controls
      .filter((control: any) => control.print !== false)
      .map((control: any) => ({
        field: control.fieldName,
        title: control.label,
        minWidth: getMinWidth(control.controlConfig),
        align: 'center' as const,
        showOverflow: true,
        params: {
          ...control.controlConfig,
        },
        slots: { default: control.controlConfig.type }, // 使用 slots 属性指定插槽名称
      })),
    {
      field: 'operate',
      title: '操作',
      minWidth: 100,
      align: 'center' as const,
      fixed: 'right' as const,
      showOverflow: true,
      slots: { default: 'operate' },
    },
  ]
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
}

const handleDelete = (row: any) => {
  tableData.value = tableData.value.filter(
    (item: any) => (item._id || item.id) !== (row._id || row.id)
  )
}

defineExpose({
  tableData,
  fullValidEvent,
})
</script>

<style scoped lang="scss">
.sub-table-container {
  width: 100%;
  height: 30vh;
  min-height: 400px;
  margin-top: 24px;

  .sub-table-label {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 10px;
  }

  :deep(.vxe-cell) {
    overflow: visible !important;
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
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: var(--fill-dark) !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--fill-darker) !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
}
</style>
