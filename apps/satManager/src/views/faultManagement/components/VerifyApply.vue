<template>
  <div class="mt-[8px] flex h-[calc(100%-8px)] flex-col">
    <!-- 头部 -->
    <div class="mb-4 flex items-center gap-3 px-4">
      <Input
        style="width: 280px"
        :prefix-icon="Search"
        v-model="search"
        placeholder="请输入规则名称"
        size="small"
        clearable
      />
      <RadioGroup v-model="radioValue">
        <RadioButton size="small" value="1">待处理的</RadioButton>
        <RadioButton size="small" value="2">我收到的</RadioButton>
        <RadioButton size="small" value="3">我发起的</RadioButton>
      </RadioGroup>
    </div>
    <!-- 表格 -->
    <div class="flex-1 overflow-hidden">
      <vxe-table
        ref="tableRef"
        height="100%"
        border="none"
        stripe
        :auto-resize="false"
        align="center"
        :loading="tableLoading"
        :row-config="{ isHover: true }"
        @cell-click="cellClick"
      >
        <vxe-column type="seq" width="90" title="序号" />
        <vxe-column title="所属卫星">
          <template #default="{ row }">
            {{
              appStore.satelliteIdNameMap &&
              appStore.satelliteIdNameMap[row.satelliteId]?.cnName
            }}
          </template>
        </vxe-column>
        <vxe-column field="dataType" title="规则分类">
          <template #default="{ row }">
            <Tag effect="plain" size="small">
              {{ getDataType(row.dataType) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="规则名称" width="180">
          <template #default="{ row }">
            {{ getRuleTitle(row.titleInfo) }}
          </template>
        </vxe-column>
        <vxe-column title="摘要" width="240">
          <template #default="{ row }">
            <div class="abstract">
              <div class="abstract-item">
                规则参数：{{ getTitleInfo('paramInfo', row.titleInfo) }}
              </div>
              <div class="abstract-item">
                参数代号：{{ getTitleInfo('unitInfo', row.titleInfo) }}
              </div>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="操作类型" width="120">
          <template #default="{ row }">
            {{ getOperationType(row.operateType) }}
          </template>
        </vxe-column>
        <vxe-column title="触发时机">
          <template #default="{ row }">
            {{ row.formulaResult ? '满足' : '不满足' }}
          </template>
        </vxe-column>
        <vxe-column title="发起人">
          <template #default="{ row }">
            {{ userStore.idNicknameMap[row.commitUserId] }}
          </template>
        </vxe-column>
        <vxe-column field="applyStatus" title="校审状态">
          <template #default="{ row }">
            <Tag
              effect="plain"
              size="small"
              :type="getStatusType(row.applyStatus)"
            >
              {{ getApplyStatus(row.applyStatus) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="校对人" width="220">
          <template #default="{ row }">
            <div class="flex-tag">
              <Popover
                v-for="item in row.verifyList"
                :key="item.userId"
                placement="bottom"
                width="208"
                trigger="hover"
                popper-class="def-el-popover"
              >
                <template #reference>
                  <Tag
                    class="mx-1"
                    effect="plain"
                    :type="getApplyStatusType(item.status)"
                  >
                    {{ userStore.idNicknameMap[item.userId] }}
                  </Tag>
                </template>
                <div>
                  <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                  <div class="mb-1">
                    校对状态：{{ getApplyStatus(item.status) }}
                  </div>
                  <div>校对描述：{{ item.desc }}</div>
                </div>
              </Popover>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="审批人" width="220">
          <template #default="{ row }">
            <div class="flex-tag">
              <Popover
                v-for="item in row.applyList"
                :key="item.userId"
                placement="bottom"
                width="208"
                trigger="hover"
                popper-class="def-el-popover"
              >
                <template #reference>
                  <Tag
                    class="mx-1"
                    effect="plain"
                    :type="getApplyStatusType(item.status)"
                  >
                    {{ userStore.idNicknameMap[item.userId] }}
                  </Tag>
                </template>
                <div>
                  <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                  <div class="mb-1">
                    校对状态：{{ getApplyStatus(item.status) }}
                  </div>
                  <div>校对描述：{{ item.desc }}</div>
                </div>
              </Popover>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="createTime" title="发起时间" width="160" sortable />
        <vxe-column field="updateTime" title="更新时间" width="160" sortable />
        <vxe-column title="操作" width="160" v-if="radioValue == '3'">
          <template #default="{ row }">
            <span @click.stop>
              <el-popconfirm title="是否确认撤销" @confirm="cancelApply(row)">
                <template #reference>
                  <el-button
                    type="primary"
                    size="small"
                    :disabled="![1, 3].includes(row.applyStatus)"
                  >
                    撤销规则申请
                  </el-button>
                </template>
              </el-popconfirm>
            </span>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <div
      class="flex h-[48px] w-full justify-center bg-(--vxe-ui-layout-background-color)"
    >
      <Pagination
        v-model:current-page="page.currentPage"
        :page-size="page.pageSize"
        :pager-count="appStore.isMobile ? 5 : 7"
        background
        size="small"
        :layout="
          appStore.isMobile ? 'total,pager' : 'total,prev,pager,next,sizes'
        "
        :page-sizes="[10, 20, 30]"
        :total="page.total"
        @change="pageChange"
        @size-change="pageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  analysisExp,
  getApplyCenter,
} from '@common/api/sat-basic/WatchRuleModel'
import { Search } from '@element-plus/icons-vue'
import type { VxeTableInstance } from 'vxe-table'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Input,
  Pagination,
  Popover,
  RadioButton,
  RadioGroup,
  Tag,
} from '@monorepo/ui'

import type { BWatchApplyCache } from '@/api/generated/sat-basic/models/bwatch-apply-cache'
import { useAppStore, useFaultManagementStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { watchRuleApi } from '@/utils/generatedRequest'

interface RuleItem extends BWatchApplyCache {
  queryType?: string
  loading?: boolean
  formulaResult?: boolean
}

const userStore = useUserStore()
const appStore = useAppStore()
const FMStore = useFaultManagementStore()

const radioValue = ref('1')

const tableRef = ref<VxeTableInstance>()
const tableLoading = ref(false)
const page = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

const search = ref('')

const pageChange = async (val: number) => {
  page.value.currentPage = val
  await queryRuleList()
}

onMounted(() => {
  queryRuleList()
  eventbus.$on('updateRuleList', queryRuleList as any)
})

onBeforeUnmount(() => {
  eventbus.$off('updateRuleList')
})

watch(
  () => radioValue.value,
  () => {
    page.value.currentPage = 1
    search.value = ''
    queryRuleList()
  }
)

const timer = ref<ReturnType<typeof setTimeout>>()
watch(
  () => search.value,
  () => {
    timer.value && clearTimeout(timer.value)
    timer.value = setTimeout(() => {
      filterTable(search.value)
    }, 300)
  }
)

const tableData = ref<RuleItem[]>([])
const queryRuleList = async () => {
  tableData.value = []
  tableLoading.value = true
  const { status, info } = await getApplyCenter(
    radioValue.value,
    page.value.pageSize,
    page.value.currentPage
  )
  if (status) {
    const { total, records } = info as any
    tableData.value = processTableData(records)
    filterTable(search.value)
    page.value.total = total
  }
  tableLoading.value = false
}

const processTableData = (records: RuleItem[]) => {
  records.forEach((e) => {
    e.queryType = radioValue.value
  })
  return records
}

/**
 * 表格筛选（前端）
 */
const filterTable = (filterText: string) => {
  let _tableData: RuleItem[] = []
  if (filterText === '') {
    _tableData = tableData.value
  } else {
    try {
      _tableData = tableData.value.filter((e) => {
        const { ruleTitle, paramInfo, unitInfo } = JSON.parse(
          e.titleInfo || '{}'
        )
        const ruleTitleUpperCase = ruleTitle?.toUpperCase()
        const paramInfoUpperCase = paramInfo?.toUpperCase()
        const unitInfoUpperCase = unitInfo?.toUpperCase()
        const filterTextUpperCase = filterText.toUpperCase()
        return (
          ruleTitleUpperCase?.includes(filterTextUpperCase) ||
          paramInfoUpperCase?.includes(filterTextUpperCase) ||
          unitInfoUpperCase?.includes(filterTextUpperCase)
        )
      })
    } catch (error) {
      console.log(error)
    }
  }
  nextTick(() => {
    tableRef.value?.reloadData(_tableData)
  })
}

const pageSizeChange = async (val: number) => {
  page.value.pageSize = val
  await queryRuleList()
}

const getStatusType = (applyStatus?: number | string): any => {
  if (applyStatus === undefined) return 'info'
  const status =
    typeof applyStatus === 'string' ? parseInt(applyStatus) : applyStatus
  switch (status) {
    case 0:
      return 'warning'
    case 1:
      return 'info'
    case 2:
      return 'danger'
    case 3:
      return 'primary'
    case 4:
      return 'danger'
    case 5:
      return 'success'
  }
}

const getApplyStatusType = (status?: number | string): any => {
  if (status === undefined) return 'info'
  const _status = typeof status === 'string' ? parseInt(status) : status
  switch (_status) {
    case 0:
      return 'info'
    case 1:
      return 'info'
    case 2:
      return 'danger'
    case 3:
      return 'info'
    case 4:
      return 'danger'
    case 5:
      return 'success'
    case 6:
      return 'warning'
  }
}

const getApplyStatus = (applyStatus?: number | string): any => {
  if (applyStatus === undefined) return ''
  const status =
    typeof applyStatus === 'string' ? parseInt(applyStatus) : applyStatus
  switch (status) {
    case 0:
      return '待提交'
    case 1:
      return '校对中'
    case 2:
      return '校对失败'
    case 3:
      return '审核中'
    case 4:
      return '审核失败'
    case 5:
      return '审核通过'
    case 6:
      return '取消'
  }
}

const getDataType = (dataType?: number | string) => {
  if (dataType === undefined) return ''
  const _dataType = typeof dataType === 'string' ? parseInt(dataType) : dataType
  switch (_dataType) {
    case 1:
      return '指令'
    case 2:
      return '故障'
    case 3:
      return '参数'
  }
}

const getOperationType = (operateType: number | string) => {
  const type =
    typeof operateType === 'string' ? parseInt(operateType) : operateType
  switch (type) {
    case 1:
      return '添加'
    case 2:
      return '修改'
    case 3:
      return '删除'
    case 4:
      return '禁用'
    case 5:
      return '启用'
    case 6:
      return '撤销'
    case 7:
      return '审批转交'
    case 8:
      return '校验'
    case 9:
      return '审核'
  }
}

const cancelApply = async (row: RuleItem) => {
  if (
    row.applyStatus === undefined ||
    ![1, 3].includes(parseInt(row.applyStatus as string))
  ) {
    ElMessage.error('当前状态不能撤销')
    return
  }
  const promise = await watchRuleApi.watchRuleControllerCancelApply(
    row.versionId || ''
  )
  if (promise?.data?.status) {
    ElMessage.success('撤销成功')
    await queryRuleList()
  }
}

const getRuleTitle = (titleInfo?: string) => {
  if (titleInfo) {
    try {
      const { ruleTitle } = JSON.parse(titleInfo)
      return ruleTitle
    } catch (e) {
      return ''
    }
  }
}

const getTitleInfo = (key: string, titleInfo?: string) => {
  try {
    if (titleInfo) {
      const obj = JSON.parse(titleInfo)
      return obj[key]
    }
  } catch (error) {
    console.log(error)
  }
}

const cellClick = (params: any) => {
  tableLoading.value = true
  const { row } = params
  timer.value && clearTimeout(timer.value)
  timer.value = setTimeout(async () => {
    try {
      await editFlow(row)
    } catch (error) {
      console.log(error)
    } finally {
      tableLoading.value = false
    }
  }, 200)
}

const editFlow = async (row: RuleItem) => {
  tableLoading.value = true
  try {
    let detailInfoList = JSON.parse(row.detailInfo || '[]')
    const watchMap: Record<string, any> = {}
    detailInfoList.forEach((item: any) => {
      watchMap[item.type] = item
    })
    let promiseList: Promise<any>[] = []
    detailInfoList.forEach((item: any) => {
      if (item.failHandleConfig) {
        item.failHandleConfig = JSON.parse(item.failHandleConfig)
      }
      if (item.successHandleConfig) {
        item.successHandleConfig = JSON.parse(item.successHandleConfig)
      }
      if (item.formula) {
        promiseList.push(
          analysisExp({
            exp: item.formula,
            satelliteId: item.satelliteId,
          })
        )
      }
    })
    const promise = await Promise.all(promiseList)
    let isAllValid = true
    try {
      isAllValid = promise.every((e, index) => {
        if (detailInfoList[index]) {
          detailInfoList[index].formulaInfo = e?.info
        }
        return e.status
      })
    } finally {
      row.loading = false
    }
    /* 只有所有的公式转JSON成功之后，才进行后续操作 */
    if (!isAllValid) {
      ElMessage.error('存在转换失败的公式，请重试！')
      row.loading = false
      return
    }
    const flag = detailInfoList.every((item: any) => {
      if (item.formulaResult) {
        item.handleConfig = item.successHandleConfig
      } else {
        item.handleConfig = item.failHandleConfig
      }
      if (!item.handleConfig) {
        ElMessage.error('规则配置参数不存在！')
        return false
      }
      return true
    })
    if (!flag) return

    detailInfoList[0].verifyList = detailInfoList[0].verifyList.map(
      (e: any) => e.userId
    )
    detailInfoList[0].applyList = detailInfoList[0].applyList.map(
      (e: any) => e.userId
    )

    // 校审日志
    detailInfoList[0].showLogList = true

    detailInfoList[0].queryType = row.queryType
    detailInfoList[0].versionId = row.versionId
    detailInfoList[0].applyStatus = row.applyStatus
    FMStore.setReadonly(true)
    FMStore.setReadonly(true)
    FMStore.initData()
    FMStore.setFlowMainData(watchMap)
    eventbus.$emit('showApplication', true)
  } catch (error) {
    console.error(error)
  } finally {
    tableLoading.value = false
  }
}
</script>
