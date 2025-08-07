<template>
  <div
    class="flex h-full flex-1 flex-col overflow-hidden rounded-2xl border border-(--border-dark) bg-(--fill-dark) py-2"
  >
    <!-- 头部 -->
    <div class="mb-4 flex items-center justify-between gap-3 px-4">
      <Input
        style="width: 280px"
        :prefix-icon="Search"
        v-model="search"
        placeholder="请输入规则名称"
        clearable
      />
      <Button type="info" size="small" @click="openConfigDrawer()">
        新增规则
      </Button>
    </div>
    <!-- 表格 -->
    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        :data="tableData"
        :height="height"
        :max-height="height"
        border="none"
        align="center"
        :row-config="{ height: 206 }"
        :loading="tableLoading"
        :scroll-y="{ enabled: true, gt: 0 }"
        show-overflow
      >
        <vxe-column type="seq" width="90" title="序号" fixed="left" />
        <vxe-column
          field="name"
          title="规则参数"
          min-width="140"
          fixed="left"
          :show-overflow="false"
        >
          <template #default="{ row }">
            <div class="flex items-center justify-center gap-2">
              <div
                class="rounded border border-(--primary-color-8) bg-(--primary-color-9) px-3 py-1 text-xs whitespace-nowrap text-(--primary-color)"
              >
                {{ getParamType(row.paramType) }}
              </div>
              <div class="text-(--text-primary)">{{ row.paramInfo }}</div>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="规则名称" min-width="218" :show-overflow="false">
          <template #default="{ row }">
            <div class="flex flex-col items-center justify-center gap-2">
              <div
                class="flex h-[30px] w-[188px] cursor-pointer items-center justify-center gap-2 rounded border border-(--border-dark) select-none hover:bg-(--fill-darker)"
                @click="openConfigDrawer(row.paramId)"
              >
                <el-icon color="var(--text-primary)">
                  <Plus />
                </el-icon>
                <span>新增规则</span>
              </div>
              <div class="flex flex-1 flex-col gap-2 overflow-auto">
                <div
                  v-for="(item, index) in row.watchRules || []"
                  :key="index"
                  class="flex h-[30px] min-w-[188px] cursor-pointer items-center gap-2 rounded border border-(--border-dark) px-2 select-none hover:bg-(--fill-darker)"
                  @click="editFlow(item.watchRule)"
                  :loading="item.loading"
                >
                  <div
                    v-if="item.watchRule.source === 1"
                    class="w-[40px] rounded border border-(--warning-color-8) bg-(--warning-color-9) px-4 py-1 text-xs whitespace-nowrap text-(--warning-color)"
                  >
                    AI
                  </div>
                  <div
                    v-else
                    class="w-[40px] rounded border border-(--primary-color-8) bg-(--primary-color-9) py-1 text-xs whitespace-nowrap text-(--primary-color)"
                  >
                    人工
                  </div>
                  <span>{{ item.watchRule.ruleTitle }}</span>
                </div>
              </div>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="AI推荐信息" min-width="520">
          <template #default="{ row }">
            <div
              class="flex h-[200px] w-full flex-col items-center overflow-auto px-3"
            >
              <AICard
                v-for="(item, index) in row.aiWatchRules"
                :aiWatchRule="item"
                :key="index"
              />
              <!-- 空card -->
              <AIEmpyCard v-if="row.aiWatchRules.length === 0" />
            </div>
          </template>
        </vxe-column>
        <!-- <vxe-column title="AI推荐信息" min-width="160">
          <template #default="{ row }">
            <div v-if="row.anomalyResult" class="ai-message-content">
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
        </vxe-column> -->

        <!-- <vxe-column title="操作" width="180">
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
        </vxe-column> -->
      </vxe-table>
    </div>

    <BacktrackDialog />
    <AIRecommend />
  </div>
</template>

<script setup lang="ts">
import { Plus, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, onMounted, ref } from 'vue'
import { watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input, Popconfirm } from '@monorepo/ui'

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
import AICard from './AICard.vue'
import AIEmpyCard from './AIEmpyCard.vue'
import AIRecommend from './AIRecommend.vue'
import BacktrackDialog from './BacktrackDialog.vue'

const appStore = useAppStore()
const FMStore = useFaultManagementStore()
const user = useUserStore()

const search = ref('')

// 添加定时器引用
const refreshTimer = ref<number | null>(null)

const getParamIds = () => {
  const currentPkgId = FMStore.currentPkgId
  if (!currentPkgId) return []
  return (
    appStore.satelliteParamList
      .find((e) => e.v === currentPkgId)
      ?.c.map((e) => e.v) || []
  )
}

const tableContainer = ref<any>(null)
const { height } = useElementSize(tableContainer)

// 从API获取数据的方法
const tableLoading = ref(false)
const tableData = ref([])
const fetchData = async (hasLoading = true) => {
  if (!appStore.satellite?.id || !FMStore.currentPkgId) return
  if (hasLoading) {
    tableLoading.value = true
  }
  try {
    const type = 10
    const paramIds: string[] = getParamIds()
    const { status, info } = await queryRuleList({
      type,
      queryInfo: search.value,
      satelliteId: appStore.satellite.id,
      size: 1000000,
      current: 1,
      paramIds,
    })
    if (status && info) {
      tableData.value = info || []
    }
  } catch (error) {
    tableData.value = []
  } finally {
    tableLoading.value = false
  }
}

watch(
  [
    () => appStore.satellite?.id,
    () => search.value,
    () => FMStore.currentPkgId,
  ],
  ([satelliteId]) => {
    if (!satelliteId || !FMStore.currentPkgId) {
      return
    }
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
    fetchData(false)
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

const editFlow = async (watchRule: any) => {
  watchRule.loading = true
  const watchMap = cloneDeep(watchRule)
  if (watchMap.failHandleConfig) {
    watchMap.failHandleConfig = JSON.parse(watchMap.failHandleConfig)
  }
  if (watchMap.successHandleConfig) {
    watchMap.successHandleConfig = JSON.parse(watchMap.successHandleConfig)
  }
  let isAllValid = false
  try {
    const { status, info } = await analysisExp({
      exp: watchMap.formula,
      satelliteId: watchMap.satelliteId,
    })
    if (status) {
      watchMap.formulaInfo = info
      isAllValid = true
    }
  } finally {
    watchRule.loading = false
  }
  /* 只有所有的公式转JSON成功之后，才进行后续操作 */
  if (!isAllValid) {
    return
  }
  if (watchMap.formulaResult) {
    watchMap.handleConfig = watchMap.successHandleConfig
  } else {
    watchMap.handleConfig = watchMap.failHandleConfig
  }
  if (!watchMap.handleConfig) {
    ElMessage.error('规则配置参数不存在！')
    return
  }

  watchMap.verifyList = watchMap.verifyList.map((e: any) => e.userId)
  watchMap.applyList = watchMap.applyList.map((e: any) => e.userId)

  const applyStatus = watchMap.applyStatus
  if (applyStatus === 1 || applyStatus === 3) {
    FMStore.setReadonly(true)
  } else {
    FMStore.setReadonly(false)
  }

  FMStore.initData()
  FMStore.setFlowMainData({
    [watchMap.type]: watchMap,
  })
  eventbus.$emit('showApplication', true)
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

const openConfigDrawer = (typeId?: string) => {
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
    preJudge.typeId = typeId || ''
    flowMainData['101'] = preJudge
  }
  FMStore.setFlowMainData(flowMainData)
  eventbus.$emit('showApplication', true)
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
