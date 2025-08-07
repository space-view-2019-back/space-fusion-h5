<template>
  <div class="w-full">
    <vxe-grid ref="gridRef" v-bind="gridOptions">
      <template #category="{ row }">
        <div class="">
          {{ row.categoryName }}
          {{ row.categoryWeightValue ? `(${row.categoryWeightValue})` : '' }}
        </div>
      </template>
      <template #score="data">
        <div class="flex w-full items-center justify-center">
          <InputNumber
            v-model="data.row[`${data.column.params.userKey}`]"
            size="small"
            :min="data.row.scoreMin"
            :max="data.row.scoreMax"
            :placeholder="data.row.scoreMin + ' ~ ' + data.row.scoreMax"
            :controls="false"
            :disabled="
              !data.row[data.column.params.userIndex] ||
              String(status) == '2' ||
              String(status) == '5' ||
              props.showType == 'view'
            "
            @change="handleScoreChange"
          />
        </div>
      </template>
      <template #desc="data">
        <div>
          <Input
            v-model="data.row[`${data.column.params.userKey}`]"
            size="small"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 10 }"
            :disabled="
              !data.row[data.column.params.userIndex] ||
              String(status) == '2' ||
              String(status) == '5' ||
              props.showType == 'view'
            "
          />
        </div>
      </template>
    </vxe-grid>
  </div>
</template>

<script setup lang="ts">
import { computed, defineExpose, ref } from 'vue'

import {
  BaseDialog,
  Button,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  Form,
  Input,
  InputNumber,
  Tag,
  UploadList,
} from '@monorepo/ui'

const props = defineProps({
  status: {
    type: Number,
    default: 0,
  },
  rawData: {
    type: Object,
    default: () => ({
      titleList: [],
      detailList: [],
      footList: [],
    }),
  },
  showType: {
    type: String,
    default: 'edit',
  },
})

const emit = defineEmits(['scoreChange'])
const handleScoreChange = () => {
  // 提交试算
  emit('scoreChange')
}

const gridRef = ref()
const getTableData = () => {
  return gridRef.value?.getTableData()
}

// 处理表格数据
const tableData = computed(() => {
  return props.rawData.detailList.map((item: any, index: number) => ({
    ...item,
    id: index + 1,
  }))
})

const titleMap = ref({
  SELF_EVALUATION: '自评',
  SUPERVISOR_EVALUATION: '上级评价(行政)',
  BUS_SUPERVISOR_EVALUATION: '上级评价(业务)',
  ASSESS_USER_ID: '指定人',
})
// 动态生成列配置
const generateColumns = (titleList: any) => {
  const columns: any[] = []

  let userIndex = 0
  titleList.forEach((title: any) => {
    if (title.children && title.children.length > 0) {
      let _title = title.title
      if (_title.includes('(')) {
        let key = _title.split('(')[0]
        // @ts-ignore
        _title = titleMap.value[key] + ' ' + _title.split(key)[1]
      }
      // 父级列
      const parentColumn: any = {
        title: _title,
        children: [],
      }

      if (title.children) {
        userIndex += 1
      }

      title.children.forEach((child: any) => {
        const childColumn = {
          field: child.dataIndex,
          title: child.title,
          //   width: child.width,
          className: getColumnClassName(child),
          slots: { default: '' },
          params: {
            userIndex: child.dataEditableIndex,
            userKey: child.dataIndex,
          },
        }

        // 添加自定义渲染
        if (child.attachment) {
          childColumn.slots = { default: 'attachment' }
        } else if (child.dataIndex.includes('score')) {
          childColumn.slots = { default: 'score' }
          // @ts-ignore
          childColumn.width = 100
        } else if (child.dataIndex.includes('desc')) {
          childColumn.slots = { default: 'desc' }
          // @ts-ignore
          childColumn.width = 400
        } else if (child.dataIndex.includes('attachments')) {
          childColumn.slots = { default: 'attachments' }
        }

        if (!child.title.includes('附件')) {
          parentColumn.children.push(childColumn)
        }
      })
      if (!title.title.includes('附件')) {
        columns.push(parentColumn)
      }
    } else {
      // 普通列
      const column = {
        field: title.dataIndex,
        title: title.title,
        // width: title.width,
        className: getColumnClassName(title),
      }

      // 添加自定义渲染
      if (title.title === '指标名称') {
        column.className = 'category-cell'
        // @ts-ignore
        column.width = 200
      }
      if (title.title === '指标权重') {
        // @ts-ignore
        column.width = 100
        // @ts-ignore
        column.align = 'center'
      }

      if (title.title === '指标说明') {
        // @ts-ignore
        column.minWidth = 500
      }

      if (title.title == '指标分类') {
        // @ts-ignore
        column.width = 150
        // @ts-ignore
        column.slots = { default: 'category' }
      }

      if (!title.title.includes('附件') && !title.title.includes('权重ID')) {
        columns.push(column)
      }
    }
  })

  console.log(columns, '-------------1--------------------')

  return columns
}

// 获取列样式类名
const getColumnClassName = (columnConfig: any) => {
  if (columnConfig.attachment) {
    return 'attachment-cell'
  }
  if (columnConfig.dataIndex === 'score_1' || columnConfig.dataIndex === 'x3') {
    return 'score-cell'
  }
  if (columnConfig.dataIndex === 'indicatorName') {
    return 'category-cell'
  }
  return ''
}

// 计算合并单元格 - 修正版本
const mergeCells = computed(() => {
  const merges: any[] = []
  const data = tableData.value

  if (data.length === 0) return merges

  // 改为基于 categoryName 进行合并
  let currentCategory = data[0]['categoryName']
  let startRow = 0

  for (let i = 1; i <= data.length; i++) {
    // 检查 categoryName 是否相同
    if (i === data.length || data[i]['categoryName'] !== currentCategory) {
      const rowCount = i - startRow
      if (rowCount > 1) {
        merges.push({
          row: startRow,
          col: 0, // 合并第一列（categoryName 列）
          rowspan: rowCount,
          colspan: 1,
        })
      }

      if (i < data.length) {
        currentCategory = data[i]['categoryName']
        startRow = i
      }
    }
  }

  return merges
})

// Grid 配置
const gridOptions = computed(() => {
  return {
    data: tableData.value,
    columns: generateColumns(props.rawData.titleList),
    border: true,
    stripe: true,
    height: tableData.value.length > 1 ? 600 : 350,
    Align: 'center',
    mergeCells: mergeCells.value,
    rowConfig: {
      useKey: true,
      keyField: 'id',
    },
    columnConfig: {
      resizable: false,
    },
    scrollY: {
      enabled: true,
    },
  }
})

defineExpose({
  getTableData,
})
</script>

<style scoped lang="scss">
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 10px;
  }
}
</style>
