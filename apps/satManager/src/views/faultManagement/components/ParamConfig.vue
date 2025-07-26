<template>
  <div class="flex h-full flex-col">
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
      <Button
        type="primary"
        size="small"
        :icon="Plus"
        @click="openConfigDrawer"
      >
        新增规则
      </Button>
      <Button
        link
        type="primary"
        @click="aiRecommend"
        class="ai-badge !text-sm"
      >
        AI判读推荐
      </Button>
    </div>
    <!-- 表格 -->
    <div class="flex-1 overflow-hidden">
      <vxe-table
        :data="tableData"
        height="100%"
        border="none"
        ref="Table"
        stripe
        :auto-resize="false"
        align="center"
        :loading="tableLoading"
      >
        <vxe-column type="seq" width="90" title="序号" />
        <vxe-column field="name" title="规则名称" min-width="120">
          <template #default="{ row }">
            {{ getName(row) }}
          </template>
        </vxe-column>
        <vxe-column field="description" title="规则描述" width="120">
          <template #default="{ row }">
            {{ getDesc(row) }}
          </template>
        </vxe-column>
        <vxe-column field="source" title="规则来源" width="80">
          <template #default="{ row }">
            <span v-if="row.source === 1" class="ai-badge">AI</span>
            <span v-else>人工</span>
          </template>
        </vxe-column>
        <vxe-column title="规则参数" width="120">
          <template #default="{ row }">
            {{ getParam(row) }}
          </template>
        </vxe-column>
        <vxe-column title="参数类型" width="120">
          <template #default="{ row }">
            {{ getParamType(row.paramType) }}
          </template>
        </vxe-column>
        <vxe-column title="触发时机">
          <template #default="{ row }">
            {{ row.formulaResult ? '满足' : '不满足' }}
          </template>
        </vxe-column>
        <vxe-column title="AI推荐信息" min-width="160">
          <template #default="{ row }">
            <div v-if="row.anomalyResult" class="ai-message-content">
              <!-- 推荐信息 -->
              <div class="recommendation-section">
                <div
                  class="mb-1 flex items-center justify-center border-b border-(--border-lighter) pb-1"
                >
                  <span class="section-title">推荐</span>
                  <span class="ml-2 text-xs">{{ row.anomalyResultTime }}</span>
                </div>
                <div class="info-item">
                  <span class="label">算法:</span>
                  <span class="value">
                    {{ row.anomalyResult.recommendation?.algorithm || '--' }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">正态分布:</span>
                  <span
                    class="value"
                    :class="
                      row.anomalyResult.recommendation?.is_normal
                        ? 'normal'
                        : 'abnormal'
                    "
                  >
                    {{
                      row.anomalyResult.recommendation?.is_normal ? '是' : '否'
                    }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="value reason">
                    <span class="mr-2">原因:</span>
                    {{ row.anomalyResult.recommendation?.reason || '--' }}
                  </span>
                </div>
              </div>

              <!-- 正常范围信息 -->
              <div class="normal-range-section">
                <div
                  class="section-title mb-1 border-b border-(--border-lighter) pb-1"
                >
                  <span>正常范围</span>
                  <Tooltip>
                    <Button type="info" size="small" link :icon="InfoFilled" />
                    <template #content>
                      <div class="flex flex-col gap-1">
                        <div class="font-bold">附加信息：</div>
                        <div>
                          第一四分位数:
                          {{
                            row.anomalyResult.normal_range?.additional_info.q1
                          }}
                        </div>
                        <div>
                          第三四分位数:
                          {{
                            row.anomalyResult.normal_range?.additional_info.q3
                          }}
                        </div>
                        <div>
                          四分位距:
                          {{
                            row.anomalyResult.normal_range?.additional_info.iqr
                          }}
                        </div>
                        <div>
                          乘数:
                          {{
                            row.anomalyResult.normal_range?.additional_info
                              .multiplier
                          }}
                        </div>
                      </div>
                    </template>
                  </Tooltip>
                </div>
                <div class="info-item">
                  <span class="label">下界:</span>
                  <span class="value">
                    {{ row.anomalyResult.normal_range?.lower_bound || '--' }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">上界:</span>
                  <span class="value">
                    {{ row.anomalyResult.normal_range?.upper_bound || '--' }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">算法:</span>
                  <span class="value">
                    {{ row.anomalyResult.normal_range?.algorithm_name || '--' }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">数据点:</span>
                  <span class="value">
                    {{
                      row.anomalyResult.normal_range?.data_points_count || '--'
                    }}
                  </span>
                </div>
              </div>
            </div>
            <div v-else class="no-data">--</div>
          </template>
        </vxe-column>
        <vxe-column field="applyStatus" title="校审状态">
          <template #default="{ row }">
            <Tag size="small" effect="plain" :type="getStatusType(row)">
              {{ getApplyStatus(row) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="校对人" width="180">
          <template #default="{ row }">
            <div class="flex-tag">
              <Popover
                v-for="item in row?.applyCache?.verifyList"
                :key="item.userId"
                placement="top-end"
                width="260"
                trigger="hover"
                popper-class="def-el-popover"
              >
                <template #reference>
                  <Tag class="mx-1" effect="plain" type="primary">
                    {{ user.idNicknameMap[item.userId] }}
                  </Tag>
                </template>
                <div>
                  <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                  <div>校对描述：{{ item.desc }}</div>
                </div>
              </Popover>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="审批人" width="180">
          <template #default="{ row }">
            <div class="flex-tag">
              <Popover
                v-for="item in row?.applyCache?.applyList"
                :key="item.userId"
                placement="top-end"
                width="260"
                trigger="hover"
                popper-class="def-el-popover"
              >
                <template #reference>
                  <Tag class="mx-1" effect="plain" type="primary">
                    {{ user.idNicknameMap[item.userId] }}
                  </Tag>
                </template>
                <div>
                  <div class="mb-1">校对时间：{{ item.applyTime }}</div>
                  <div>校对描述：{{ item.desc }}</div>
                </div>
              </Popover>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="updateTime" title="更新时间" sortable width="150" />
        <vxe-column title="操作" width="180">
          <template #default="{ row }">
            <div class="flex flex-wrap items-center justify-center gap-2">
              <Popconfirm
                :title="`确认应用吗？`"
                @confirm="application(row)"
                v-if="row.handleFlag == 0"
              >
                <template #reference>
                  <Button link type="primary">应用</Button>
                </template>
              </Popconfirm>

              <Button
                v-if="row.handleFlag == 0"
                link
                type="primary"
                :loading="row.backtrackLoading"
                @click="backtrack(row)"
              >
                回溯
              </Button>

              <Button
                link
                type="primary"
                @click="editFlow(row)"
                :loading="row.loading"
                style="margin-left: 0px"
                v-if="
                  !(
                    row.handleFlag == 0 &&
                    row.applyStatus == 0 &&
                    row.source == 1
                  )
                "
              >
                {{ [1, 3].includes(row.applyStatus) ? '查看' : '编辑' }}
              </Button>

              <Popconfirm title="是否确认删除？" @confirm="deleteConfig(row)">
                <template #reference>
                  <Button link type="danger" :disabled="getDisabled(row)">
                    删除
                  </Button>
                </template>
              </Popconfirm>
              <Popconfirm
                :title="`确认${row.disable ? '禁用' : '启用'}吗？`"
                @confirm="changeStatus(row)"
                v-if="
                  !(
                    row.handleFlag == 0 &&
                    row.applyStatus == 0 &&
                    row.source == 1
                  )
                "
              >
                <template #reference>
                  <Button link type="warning" :disabled="getDisabled(row)">
                    {{ row.disable ? '启用' : '禁用' }}
                  </Button>
                </template>
              </Popconfirm>
            </div>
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

    <BacktrackDialog />
    <AIRecommend />
  </div>
</template>

<script setup lang="ts">
import { InfoFilled, Plus, Search } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Input,
  Pagination,
  Popconfirm,
  Popover,
  Tag,
  Tooltip,
} from '@monorepo/ui'

import {
  analysisExp,
  changeStatusApi,
  queryRuleList,
  removeRuleApi,
  useAnomalyResultApi,
} from '@/api/sat-basic/WatchRuleModel'
import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore, useFaultManagementStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { createTemplate } from '../hooks/useCreateData'
import AIRecommend from './AIRecommend.vue'
import BacktrackDialog from './BacktrackDialog.vue'

const appStore = useAppStore()
const FMStore = useFaultManagementStore()
const user = useUserStore()

const search = ref('')

const page = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

// 添加定时器引用
const refreshTimer = ref<number | null>(null)

const pageChange = (val: number) => {
  page.value.currentPage = val
  fetchData()
}

const pageSizeChange = (val: number) => {
  page.value.pageSize = val
  fetchData()
}

// 从API获取数据的方法
const tableLoading = ref(false)
const tableData = ref([])
const Table = ref<any>(null)
const fetchData = async () => {
  if (!appStore.satellite?.id) return
  tableLoading.value = true
  try {
    const type = 10
    const { status, info } = await queryRuleList({
      type,
      queryInfo: search.value,
      satelliteId: appStore.satellite.id,
      size: page.value.pageSize,
      current: page.value.currentPage,
    })
    if (status && info) {
      tableData.value = info.records || []
      page.value.total = info.total || 0
      page.value.currentPage = info.current || 1
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    tableLoading.value = false
  }
}

watch(
  [() => appStore.satellite?.id, () => search.value],
  ([satelliteId]) => {
    if (!satelliteId) return
    fetchData()
  },
  {
    immediate: true,
  }
)

onMounted(() => {
  eventbus.$on('updateRuleList', () => {
    fetchData()
  })

  // 启动定时刷新，每10秒刷新一次
  refreshTimer.value = setInterval(() => {
    fetchData()
  }, 10000)
})

onBeforeUnmount(() => {
  eventbus.$off('updateRuleList')

  // 清除定时器
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
})

const getName = (row: any) => {
  // @ts-ignore
  return Object.values(row.watchMap)[0].ruleTitle
}

const getDesc = (row: any) => {
  // @ts-ignore
  return Object.values(row.watchMap)[0].ruleDesc
}

const getParam = (row: any) => {
  // @ts-ignore
  const typeId = Object.values(row.watchMap)[0].typeId
  if (!typeId) return ''
  return appStore.packageIdNameMaps[typeId] || ''
}

const getParamType = (paramType: string) => {
  // 参数类型映射
  const paramTypeMap: { [key: number | string]: string } = {
    1: '数值类',
    2: '状态类（二元状态）',
    3: '状态类（多元状态）',
    4: '状态类（健康状态）',
    5: '状态类（无描述状态）',
    6: '内存类',
    7: '时间类',
    8: '计数类（常规计数）',
    9: '计数类（错误计数）',
    10: '系统类',
    11: '无用类',
  }

  if (!paramType) return '--'
  return paramTypeMap[paramType] || '--'
}

const getStatusType = (row: any) => {
  const applyStatus = row?.applyStatus
  switch (applyStatus) {
    case 0:
      return 'warning'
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
    default:
      return 'info'
  }
}

const getApplyStatus = (row: any) => {
  let applyStatus = row?.applyStatus
  switch (applyStatus) {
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
    default:
      return '--'
  }
}

const editFlow = async (row: any) => {
  console.log(row, 'row')
  row.loading = true
  const watchMap = cloneDeep(row.watchMap)
  const promiseList: any[] = []
  const preJudge: any = Object.values(watchMap)[0]
  Object.values(watchMap).forEach((item: any) => {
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
      // @ts-ignore
      Object.values(watchMap)[index]['formulaInfo'] = e?.info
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
  if (preJudge.formulaResult) {
    preJudge.handleConfig = preJudge.successHandleConfig
  } else {
    preJudge.handleConfig = preJudge.failHandleConfig
  }
  if (!preJudge.handleConfig) {
    ElMessage.error('规则配置参数不存在！')
    row.loading = false
    return
  }
  preJudge.verifyList = row.applyCache.verifyList.map((e: any) => e.userId)
  preJudge.applyList = row.applyCache.applyList.map((e: any) => e.userId)

  const applyStatus = row.applyStatus
  if (applyStatus === 1 || applyStatus === 3) {
    FMStore.setReadonly(true)
  } else {
    FMStore.setReadonly(false)
  }

  FMStore.initData()
  FMStore.setFlowMainData(watchMap)
  eventbus.$emit('showApplication', true)
  row.loading = false
}
const deleteConfig = async (row: any) => {
  const applyStatus = row.applyStatus
  if (applyStatus === 1 || applyStatus === 3) {
    ElMessage.error('当前规则正在校对或审核中，无法删除')
    return
  }
  const { status } = await removeRuleApi(row.versionId)
  if (status) {
    ElMessage.success('删除成功')
    await fetchData()
  }
}
const getDisabled = (row: any) => {
  const applyStatus = row.applyStatus
  if (applyStatus === 1 || applyStatus === 3) {
    return true
  }
}
const changeStatus = async (row: any) => {
  const applyStatus = row.applyStatus
  if (applyStatus === 1 || applyStatus === 3) {
    ElMessage.error('当前规则正在校对或审核中，无法修改状态')
    return
  }
  const versionId = row.versionId
  const disable = row.disable

  const { status } = await changeStatusApi(versionId, disable)
  if (status) {
    const msg = row.disable ? '启用' : '禁用'
    ElMessage.success(msg + '成功')
    await fetchData()
  }
}

const openConfigDrawer = () => {
  if (!appStore.satellite?.id) {
    ElMessage.error('当前卫星不存在')
    return
  }
  FMStore.initData()
  FMStore.setReadonly(false)
  const flowMainData: any = {}
  let preJudge: any = createTemplate()
  if (FMStore.activeTab === '参数规则') {
    preJudge.type = 101
    preJudge.satelliteId = appStore.satellite.id
    flowMainData['101'] = preJudge
  }
  FMStore.setFlowMainData(flowMainData)
  eventbus.$emit('showApplication', true)
}

const aiRecommend = async () => {
  eventbus.$emit('aiRecommendDialog', {})
}

const application = async (row: any) => {
  const params = {
    watchRuleId: row.watchRuleId,
    normalRange: row.anomalyResult.normal_range,
  }
  const { status } = await useAnomalyResultApi(params)
  if (status) {
    ElMessage.success('应用成功')
    await fetchData()
  }
}

const backtrack = async (row: any) => {
  try {
    row.backtrackLoading = true
    const { typeId } = Object.values(row.watchMap)[0] as any
    const params = {
      satelliteId: row.satelliteId,
      paramIds: [typeId],
      paramTypes: [1, 3],
      timeType: 0,
      searchTimeRange: [row.anomalyResult.startTime, row.anomalyResult.endTime],
    }
    const { status, info } = await queryHistoryTelemetryApi(params)
    if (status) {
      eventbus.$emit('backtrackDialog', {
        info: Object.values(info)[0],
        row: cloneDeep(row),
      })
    }
  } finally {
    row.backtrackLoading = false
  }
}
</script>

<style scoped>
.ai-badge {
  background: linear-gradient(
    135deg,
    #667eea 0%,
    #764ba2 25%,
    #f093fb 50%,
    #4facfe 100%
  );
  background-size: 300% 300%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  font-weight: bold;
  font-size: var(--text-16);
  letter-spacing: 1px;
  animation: gradientShift 3s ease-in-out infinite;
  position: relative;
  text-transform: uppercase;
}

/* 渐变动画 */
@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

/* AI推荐消息样式 */
.ai-message-content {
  font-size: 12px;
  line-height: 1.4;
}

.recommendation-section {
  margin-bottom: 8px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-weight: 600;
  color: var(--primary-color);
  font-size: 13px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3px;
  gap: 8px;
}

.info-item .label {
  font-weight: 500;
  flex-shrink: 0;
}

.info-item .value {
  word-break: break-word;
  text-align: right;
  flex: 1;
}

.info-item .value.normal {
  color: var(--success-color);
}

.info-item .value.abnormal {
  color: var(--error-color);
}

.info-item .value.reason {
  font-size: 12px;
  text-align: left;
}

.additional-info .info-item {
  margin-bottom: 2px;
}

.additional-info .info-item .label {
  min-width: 35px;
  font-size: 11px;
}

.additional-info .info-item .value {
  font-size: 11px;
}
</style>
