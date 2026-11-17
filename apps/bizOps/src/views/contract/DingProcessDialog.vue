<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="1200"
    title="关联钉钉流程"
    :close-on-click-modal="false"
    destroy-on-close
    fullscreen
  >
    <template #header>
      <div class="flex h-[48px] items-center justify-between px-4">
        <div class="text-lg">关联钉钉流程</div>
        <Button type="primary" link @click="handleCreateProcess">
          {{ processType }}发起流程
        </Button>
      </div>
    </template>
    <div class="flex h-full flex-col">
      <div class="flex-1 overflow-hidden" ref="tableContainer">
        <vxe-grid v-bind="gridOptions" />
      </div>
      <div class="pagination-container">
        <Pagination
          v-model:current="current"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30]"
          @change="getDingProcessList(true)"
        />
      </div>
    </div>

    <template #footer>
      <Button type="primary" @click="dialogVisible = false">关闭</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  cancelJoinDingApi,
  ContractNatureEnum,
  joinDingApi,
} from '@bizOps/api/contract'
import { getDingProcessListApi } from '@bizOps/api/dingProcess'
import { useElementSize } from '@vueuse/core'
import { VxeGridProps } from 'vxe-table'

import { computed, h, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElButton, ElMessage, ElMessageBox, ElTag } from 'element-plus'

import { Button, Dialog, Pagination } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 全局默认参数

const dialogVisible = ref(false)
const processType = ref<
  '发票开具申请单' | '合同经费拨款请示' | '到款通知单' | ''
>('')
const contractNodeId = ref('')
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

const processTypeLinkMaps = {
  发票开具申请单:
    'dingtalk://dingtalkclient/action/openapp?app_id=-4&container_type=work_platform&corpid=ding04fe3fbe9375715235c2f4657eb6378f&ddtab=true&redirect_type=jump&redirect_url=https%3A%2F%2Faflow.dingtalk.com%2Fdingtalk%2Fmobile%2Fhomepage.htm%3Fbackcontrol%3Dfalse%26corpid%3Dding04fe3fbe9375715235c2f4657eb6378f%26dd_progress%3Dfalse%26dd_share%3Dfalse%26ddtab%3Dtrue%26showmenu%3Dfalse%23%2Fcustom%3Fpcredirect%3Dself%26processCode%3DPROC-5FYJ94FV-AZJ38GPG2T2M56AH6Z532-3VUB9YSJ-U',
  合同经费拨款请示:
    'dingtalk://dingtalkclient/action/openapp?app_id=-4&container_type=work_platform&corpid=ding04fe3fbe9375715235c2f4657eb6378f&ddtab=true&redirect_type=jump&redirect_url=https%3A%2F%2Faflow.dingtalk.com%2Fdingtalk%2Fmobile%2Fhomepage.htm%3Fbackcontrol%3Dfalse%26corpid%3Dding04fe3fbe9375715235c2f4657eb6378f%26dd_progress%3Dfalse%26dd_share%3Dfalse%26ddtab%3Dtrue%26showmenu%3Dfalse%23%2Fcustom%3Fpcredirect%3Dself%26processCode%3DPROC-00877770-790A-46C4-AA32-F45BBB721DD4',
  到款通知单:
    'dingtalk://dingtalkclient/action/openapp?app_id=-4&container_type=work_platform&corpid=ding04fe3fbe9375715235c2f4657eb6378f&ddtab=true&redirect_type=jump&redirect_url=https%3A%2F%2Faflow.dingtalk.com%2Fdingtalk%2Fmobile%2Fhomepage.htm%3Fbackcontrol%3Dfalse%26corpid%3Dding04fe3fbe9375715235c2f4657eb6378f%26dd_progress%3Dfalse%26dd_share%3Dfalse%26ddtab%3Dtrue%26showmenu%3Dfalse%23%2Fcustom%3Fpcredirect%3Dself%26processCode%3DPROC-5FYJ94FV-AZJ38GPG2T2M56AH6Z532-3VUB9YSJ-U',
}

const handleCreateProcess = () => {
  const url =
    processTypeLinkMaps[processType.value as keyof typeof processTypeLinkMaps]
  if (url) {
    window.open(url, '_blank')
  } else {
    ElMessage.error('无法打开流程')
  }
}

const handleJoinDing = async (row: any) => {
  /* 如果项目合同类型为付款合同时，绑定和 */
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
  let dingProcessInstanceId = row.id

  const { status, info } = isBindNew
    ? await cancelJoinDingApi(
        contractNodeId.value,
        dingProcessInstanceId,
        processType.value
      )
    : await joinDingApi(
        contractNodeId.value,
        dingProcessInstanceId,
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
    const { status, info } = await getDingProcessListApi({
      processType: processType.value,
      contractNodeId: contractNodeId.value,
      current: current.value,
      size: pageSize.value,
    })
    if (status) {
      dataList.value = info.records[0]?.dataList || []
      titleList.value = info.records[0]?.titleList || []
      total.value = info.total
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on(
    'openDingProcessDialog',
    async (data: {
      processType: '发票开具申请单' | '合同经费拨款请示' | '到款通知单'
      contractNodeId: string
    }) => {
      dataList.value = []
      titleList.value = []
      current.value = 1
      pageSize.value = 20
      total.value = 0
      dialogVisible.value = true
      processType.value = data.processType
      contractNodeId.value = data.contractNodeId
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
  height: calc(100vh - 144px);
  padding: 0 20px;
}
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}
</style>

<style lang="scss">
/* 提升 vxe-table tooltip 的层级，避免被 dialog 遮挡 */
.vxe-table--tooltip-wrapper {
  z-index: 9999 !important;
}
</style>
