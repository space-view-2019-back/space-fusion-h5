<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="1200"
    title="关联钉钉流程"
    :close-on-click-modal="false"
    destroy-on-close
    fullscreen
  >
    <div class="h-full overflow-hidden" ref="tableContainer">
      <vxe-grid v-bind="gridOptions" />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { VxeGridProps } from 'vxe-table'

import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElButton, ElMessage, ElMessageBox, ElTag } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import {
  cancelJoinDingApi,
  ContractNatureEnum,
  joinDingApi,
} from '@/api/contract'
import { getDingProcessListApi } from '@/api/dingProcess'
import eventbus from '@/utils/eventbus'

// 全局默认参数

const dialogVisible = ref(false)
const contractNature = ref<ContractNatureEnum>(ContractNatureEnum.RECEIVABLE)
const processType = computed(() => {
  return contractNature.value === ContractNatureEnum.RECEIVABLE
    ? '发票开具申请单'
    : '合同经费拨款请示'
})
const contractNodeId = ref('')
/* 为false的时候才可以绑定，否则按钮disabled */
const completeNodeInvoice = ref(false)
// titleList 用于生成表格的列
const titleList = ref<string[]>([])
// dataList为表格的数据
const dataList = ref<any[]>([])

const tableContainer = ref<HTMLDivElement>()
const { height } = useElementSize(tableContainer)

// 将数组数据转换为对象格式
const tableData = computed(() => {
  return dataList.value.map((row) => {
    const rowData: Record<string, any> = {}
    // 从第二列开始映射数据（第一列是"绑定"列，不在数据中
    const lastIndex = titleList.value.length - 1
    titleList.value.forEach((_, index) => {
      if (index === 0) {
        rowData.id = row[index] || ''
      } else if (index === lastIndex) {
        rowData.isBind = row[index] === '是'
      } else {
        rowData[`col_${index}`] = row[index] || ''
      }
    })
    return rowData
  })
})

// 生成表格列配置
const columns = computed(() => {
  const cols: any[] = []

  // 第一列：序号列
  cols.push({
    type: 'seq',
    title: '序号',
    width: 60,
    fixed: 'left',
  })
  const lastIndex = titleList.value.length - 1

  titleList.value.forEach((title, index) => {
    if (index === lastIndex) {
      // 其他数据列
      cols.push({
        title: '绑定',
        width: 120,
        fixed: 'right',
        slots: {
          default: ({ row }: any) => {
            return h(
              ElButton,
              {
                type: row.isBind ? 'success' : 'primary',
                link: true,
                onClick: () => {
                  handleJoinDing(row)
                },
                loading: row.loading,
              },
              () => {
                return row.isBind ? '已绑定' : '未绑定'
              }
            )
          },
        },
      })
    } else if (title !== 'ID') {
      // 其他数据列
      // 判断title是否包含特定关键词，如果包含则minWidth为220，否则为150
      const shouldUseWiderWidth = ['标题', '提交部门', '名称', '号码'].some(
        (keyword) => title.includes(keyword)
      )
      cols.push({
        field: `col_${index}`,
        title: title,
        minWidth: shouldUseWiderWidth ? 220 : 150,
        showOverflow: true,
        slots: {
          default: ({ row }: any) => {
            const value = row[`col_${index}`]
            // 如果值是"是"或"否"，使用 Tag 标签显示
            if (value === '是' || value === '否') {
              return h(
                ElTag,
                {
                  type: value === '是' ? 'success' : 'info',
                  size: 'small',
                },
                () => value
              )
            }
            // 否则直接返回文本
            return value
          },
        },
      })
    }
  })

  return cols
})

const handleJoinDing = async (row: any) => {
  /* 如果合同性质为支出时，绑定和 */
  row.loading = true
  const isBindOld = row.isBind
  const id = row.id
  await getDingProcessList()
  row.loading = false
  const findRow = tableData.value.find((item) => item.id === id)
  if (!findRow) {
    ElMessage.error('数据不存在')
    return
  }
  const isBindNew = findRow.isBind

  if (isBindOld !== isBindNew) {
    const msg = isBindNew ? '已绑定' : '已取消绑定'
    ElMessage.info(msg)
    return
  }

  ElMessageBox.confirm(
    isBindNew
      ? `确定要取消绑定【${row['col_1']}】吗？`
      : `确定要绑定【${row['col_1']}】吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    handleJoinDingConfirm(row, isBindNew)
  })
}

const handleJoinDingConfirm = async (row: any, isBindNew: boolean) => {
  let dingProcessInstances = [row.id]

  const { status, info } = isBindNew
    ? await cancelJoinDingApi(
        contractNodeId.value,
        dingProcessInstances,
        processType.value
      )
    : await joinDingApi(
        contractNodeId.value,
        dingProcessInstances,
        processType.value
      )

  if (status && info) {
    ElMessage.success(isBindNew ? '取消绑定成功' : '绑定成功')
    eventbus.$emit('refreshContractDetails')
    await getDingProcessList(true)
  }
}

const gridOptions = computed<VxeGridProps>(() => ({
  data: tableData.value,
  loading: loading.value,
  columns: columns.value,
  height: height.value,
  border: 'none',
  stripe: true,
  showOverflow: true,
  columnConfig: {
    resizable: true,
  },
  scrollY: { enabled: true, gt: 20 },
  align: 'center',
  rowConfig: { useKey: true, height: 60 },
}))

const loading = ref(false)
const getDingProcessList = async (isShowLoading = false) => {
  if (isShowLoading) {
    loading.value = true
  }
  try {
    const { status, info } = await getDingProcessListApi(
      processType.value,
      contractNodeId.value
    )
    if (status) {
      dataList.value = info.dataList
      titleList.value = info.titleList
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on(
    'openDingProcessDialog',
    async (data: {
      contractNature: ContractNatureEnum
      contractNodeId: string
      completeNodeInvoice: boolean
    }) => {
      dataList.value = []
      titleList.value = []

      dialogVisible.value = true
      contractNature.value = data.contractNature
      contractNodeId.value = data.contractNodeId
      completeNodeInvoice.value = data.completeNodeInvoice
      await getDingProcessList(true)
    }
  )
})

onBeforeUnmount(() => {
  eventbus.$off('openDingProcessDialog')
})
</script>

<style scoped lang="scss"></style>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  height: calc(100vh - 96px);
  padding: 0 20px;
}
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
  }
}
</style>

<style lang="scss">
/* 提升 vxe-table tooltip 的层级，避免被 dialog 遮挡 */
.vxe-table--tooltip-wrapper {
  z-index: 9999 !important;
}
</style>
