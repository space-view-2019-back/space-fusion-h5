<template>
  <BaseDialog
    v-model:visible="dialogVisible"
    :showFullScreen="true"
    :isFullScreen="false"
    class="report-generate-dialog"
    width="60%"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">报表生成计划</div>
      </div>
    </template>

    <div class="report-generate-form" ref="formContainerRef">
      <div></div>
      <div ref="abovePanelRef">
        <div class="ai-input-row">
          <span class="param-label">智能录入:</span>
          <el-tooltip
            :content="hasSatellite ? 'AI 智能录入报表数据' : '请先选择卫星'"
            placement="top"
          >
            <span
              class="ai-btn"
              :class="{ 'ai-btn-disabled': !hasSatellite }"
              @click="handleAiInput"
            >
              <el-icon size="16">
                <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M512 64a32 32 0 0 1 32 32v192a32 32 0 0 1-64 0V96a32 32 0 0 1 32-32zm0 640a32 32 0 0 1 32 32v192a32 32 0 1 1-64 0V736a32 32 0 0 1 32-32zM195.2 195.2a32 32 0 0 1 45.248 0L376.32 331.008a32 32 0 0 1-45.248 45.248L195.2 240.448a32 32 0 0 1 0-45.248zm406.272 406.272a32 32 0 0 1 45.248 0l135.808 135.872a32 32 0 0 1-45.248 45.248l-135.808-135.872a32 32 0 0 1 0-45.248zM64 512a32 32 0 0 1 32-32h192a32 32 0 0 1 0 64H96a32 32 0 0 1-32-32zm640 0a32 32 0 0 1 32-32h192a32 32 0 1 1 0 64H736a32 32 0 0 1-32-32zM195.2 828.8a32 32 0 0 1 0-45.248l135.808-135.872a32 32 0 0 1 45.248 45.248L240.448 828.8a32 32 0 0 1-45.248 0zm406.272-406.272a32 32 0 0 1 0-45.248l135.872-135.808a32 32 0 0 1 45.248 45.248L641.472 376.32a32 32 0 0 1-45.248 0z"
                    fill="currentColor"
                  />
                  <path
                    d="M512 320a192 192 0 1 0 0 384 192 192 0 0 0 0-384zm0 64a128 128 0 1 1 0 256 128 128 0 0 1 0-256z"
                    fill="currentColor"
                    opacity="0.7"
                  />
                </svg>
              </el-icon>
              <span class="ai-btn-text">报表参数智能录入</span>
            </span>
          </el-tooltip>
        </div>

        <Form :model="formData" label-width="100px" label-position="left">
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="卫星选择:">
                <el-cascader
                  v-model="cascaderDisplayValue"
                  placeholder="请选择卫星"
                  clearable
                  filterable
                  style="width: 100%"
                  :show-all-levels="false"
                  :options="satelliteOptions"
                  :props="cascaderProps"
                  @change="handleSatelliteChange"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="报表名称:">
                <Input
                  v-model="formData.reportName"
                  placeholder="请输入报表名称"
                  clearable
                  :disabled="!hasSatellite"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="内容摘要:">
                <el-input
                  v-model="formData.contentSummary"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入内容摘要"
                  :disabled="!hasSatellite"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="查询时间范围:">
                <el-date-picker
                  v-model="timeRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  :shortcuts="timeRangeShortcuts"
                  :disabled="!hasSatellite"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="统计周期:">
                <SelectV2
                  v-model="formData.statPeriod"
                  placeholder="请选择统计周期"
                  :options="STAT_PERIOD_OPTIONS"
                  disabled
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="使用范围:">
                <SelectV2
                  v-model="formData.usageRange"
                  placeholder="请选择使用范围"
                  clearable
                  :options="USAGE_RANGE_OPTIONS"
                  :disabled="!hasSatellite"
                />
              </el-form-item>
            </el-col>

            <el-col :span="12" v-if="formData.usageRange != 'single'">
              <el-form-item label="批量卫星:">
                <Cascader
                  v-model="batchSatelliteIds"
                  placeholder="请选择卫星（可多选）"
                  clearable
                  tag-type="primary"
                  filterable
                  style="width: 100%"
                  :show-all-levels="false"
                  :options="satelliteOptions"
                  :props="{ multiple: true, emitPath: true }"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </Form>

        <div class="param-field mt-3 flex items-center">
          <span class="param-label">参数:</span>
          <Button
            plain
            size="default"
            @click="openParamDialog"
            :disabled="!hasSatellite"
          >
            {{ paramLabel }}
            <el-icon class="ml-1"><ArrowRight /></el-icon>
          </Button>
          <Input
            v-if="healthyReportStore.paramConfigs.length"
            v-model="paramSearchText"
            placeholder="搜索已选参数"
            style="width: 300px"
            clearable
            class="param-search-input ml-auto"
          />
        </div>
      </div>

      <div
        v-if="healthyReportStore.groupedParamConfigs.length"
        class="param-group-panel mt-3"
        :style="{ height: paramGroupPanelHeight + 'px' }"
      >
        <!-- 左列：包列表 -->
        <div class="pack-column">
          <template v-if="isSearchMode">
            <div
              v-for="group in filteredGroupedConfigs"
              :key="group.packageId"
              class="pack-item"
            >
              <span class="pack-name">{{ group.packageName }}</span>
              <span class="pack-count">{{ group.params.length }}参数</span>
            </div>
          </template>
          <template v-else>
            <div
              v-for="group in healthyReportStore.groupedParamConfigs"
              :key="group.packageId"
              class="pack-item"
              :class="{ active: activePackageId === group.packageId }"
              @click="activePackageId = group.packageId"
            >
              <span class="pack-name">{{ group.packageName }}</span>
              <span class="pack-count">{{ group.params.length }}参数</span>
              <el-icon
                class="pack-remove-icon"
                title="移除包"
                @click.stop="removePackage(group.packageId)"
              >
                <Close />
              </el-icon>
            </div>
          </template>
        </div>
        <!-- 右列：参数列表 -->
        <div class="param-column">
          <template v-if="activePackageParams.length">
            <div
              v-for="item in activePackageParams"
              :key="item.paramId"
              class="param-card"
            >
              <!-- 主参数行 -->
              <div class="main-param">
                <span
                  v-if="isSearchMode && item.packageName"
                  class="param-pack-tag"
                >
                  {{ item.packageName }}
                </span>
                <span class="param-badge">{{ item.paraCode }}</span>
                <span class="param-name">{{ item.paraName }}</span>
                <el-tag
                  v-if="item.relatedParams.length"
                  size="small"
                  type="success"
                >
                  {{ item.relatedParams.length }}关联
                </el-tag>
                <!-- 统计类型 -->
                <el-select
                  v-model="item.totalType"
                  size="small"
                  class="stat-type-select"
                >
                  <el-option
                    v-for="opt in TOTAL_TYPE_OPTIONS"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
                <!-- 区间类：显示 min-max -->
                <div v-if="item.totalType === 1" class="limits">
                  <el-input
                    v-model="item.min"
                    size="small"
                    class="limit-input"
                    placeholder="最小"
                  />
                  <span class="limits-sep">~</span>
                  <el-input
                    v-model="item.max"
                    size="small"
                    class="limit-input"
                    placeholder="最大"
                  />
                </div>
                <!-- 状态类：显示选项下拉，绑定 stateOption 对象（清空时整体置 null） -->
                <SelectV2
                  v-if="item.totalType === 3"
                  :model-value="item.stateOption?.value"
                  size="small"
                  clearable
                  class="state-type-select"
                  placeholder="选择状态"
                  :options="paramStateOptionsMap.get(item.paramId) || []"
                  :disabled="!paramStateOptionsMap.has(item.paramId)"
                  @update:model-value="
                    (val: string) => onStateOptionChange(item, val)
                  "
                />
                <el-icon
                  class="param-remove-icon"
                  @click.stop="removeParam(item.paramId)"
                >
                  <Close />
                </el-icon>
              </div>
              <!-- 关联参数区域 -->
              <div class="related-param">
                <div v-if="item.relatedParams.length" class="related-list">
                  <div
                    v-for="(related, index) in item.relatedParams"
                    :key="related.paramId"
                    class="related-item"
                  >
                    <span class="related-index">{{ index + 1 }}</span>
                    <span class="related-badge">{{ related.paraCode }}</span>
                    <div class="related-name flex flex-1 items-center gap-2">
                      <span
                        class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-(--el-text-color-regular)"
                      >
                        {{ related.paraName }}
                      </span>
                      <!-- 状态类 - 多选 -->
                      <SelectV2
                        :model-value="related.stateOption?.map((o) => o.value)"
                        size="small"
                        clearable
                        teleported
                        multiple
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="1"
                        class="w-[150px]!"
                        placeholder="选择状态"
                        :options="
                          paramStateOptionsMap.get(related.paramId) || []
                        "
                        :disabled="!paramStateOptionsMap.has(related.paramId)"
                        @update:model-value="
                          (val: string[]) =>
                            onRelatedStateOptionChange(
                              item.paramId,
                              related,
                              val
                            )
                        "
                      />
                    </div>
                    <el-icon
                      class="related-remove-icon"
                      @click.stop="
                        removeRelatedParam(item.paramId, related.paramId)
                      "
                    >
                      <Close />
                    </el-icon>
                  </div>
                </div>
                <div class="related-action">
                  <span
                    class="add-related-btn"
                    @click="openRelatedParamDialog(item.paramId)"
                  >
                    <el-icon size="12"><Plus /></el-icon>
                    <span>
                      {{
                        item.relatedParams.length
                          ? '添加关联参数'
                          : '设置关联参数'
                      }}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="param-empty">
            {{ isSearchMode ? '无匹配参数' : '请选择左侧包查看参数' }}
          </div>
        </div>
      </div>
    </div>

    <ParamSelectDialog
      v-model:visible="paramDialogVisible"
      :selected="selectedParamConfigsForDialog"
      @confirm="handleParamConfirm"
    />

    <AiInputDialog
      ref="aiInputRef"
      v-model:visible="aiInputDialogVisible"
      @submit="handleAiSubmit"
      @cancel="handleAiCancel"
    />

    <!-- 关联参数选择弹窗 -->
    <BaseDialog
      v-model:visible="relatedDialogVisible"
      :showFullScreen="true"
      :isFullScreen="false"
      class="related-param-dialog"
      width="50%"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-lg font-bold text-(--text-primary)">
            选择关联参数
          </div>
        </div>
      </template>
      <div
        ref="relatedSelectContainer"
        class="flex h-full w-full bg-(--fill-dark)"
      >
        <ParamSelectPanel
          :satelliteParamList="relatedSatelliteParamList"
          :currentPackage="relatedCurrentPackage"
          :paramList="relatedFilteredParamList"
          packageSearchText=""
          :paramSearchText="relatedSearchText"
          :containerHeight="relatedContainerHeight"
          :selectedCount="relatedSelectedIds.length"
          :totalCount="relatedParamTotal"
          :getPackSelectedCount="getRelatedPackSelectedCount"
          @update:param-search-text="relatedSearchText = $event"
          @switch-package="switchRelatedPackage"
          @toggle-package-all="toggleRelatedPackageAll"
          @toggle-param="toggleRelatedParam"
        />

        <!-- 已选参数列表 -->
        <div class="checked-param flex-1">
          <div class="header flex w-full items-center">
            <div class="label flex-1">已选参数</div>
            <div class="text-[#8E8E8E]">
              <span>{{ relatedSelectedIds.length }}</span>
            </div>
          </div>
          <div
            class="related-selected-list"
            :style="{ height: relatedContainerHeight - 80 + 'px' }"
          >
            <div
              v-for="param in relatedSelectedParamDetails"
              :key="param.v"
              class="related-selected-item"
            >
              <span class="related-selected-badge">
                {{ param.l.split('_')[0] }}
              </span>
              <div
                class="related-selected-name flex min-w-0 flex-1 items-center gap-2"
              >
                <span
                  class="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  {{ param.l.split('_')[1] }}
                </span>
                <SelectV2
                  :model-value="
                    (relatedStateOptionMap[param.v] || []).map((o) => o.value)
                  "
                  size="small"
                  clearable
                  teleported
                  multiple
                  collapse-tags
                  collapse-tags-tooltip
                  :max-collapse-tags="1"
                  class="w-[150px]! shrink-0"
                  placeholder="选择状态"
                  :options="paramStateOptionsMap.get(param.v) || []"
                  :disabled="!paramStateOptionsMap.has(param.v)"
                  @update:model-value="
                    (val: string[]) =>
                      onRelatedDialogStateOptionChange(param.v, val)
                  "
                />
              </div>
              <el-icon
                class="related-remove-icon"
                @click="removeRelatedSelectedParam(param.v)"
              >
                <Close />
              </el-icon>
            </div>
            <div
              v-if="!relatedSelectedParamDetails.length"
              class="flex items-center justify-center text-sm text-[#8E8E8E]"
              :style="{ height: relatedContainerHeight - 100 + 'px' }"
            >
              未选择参数
            </div>
          </div>
          <div class="footer flex justify-end gap-2 pt-1">
            <Button size="small" @click="clearAllRelatedSelected">清空</Button>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <Button @click="relatedDialogVisible = false">取消</Button>
          <Button type="primary" @click="confirmRelatedParams">确认</Button>
        </div>
      </template>
    </BaseDialog>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="handleCancel">取消</Button>
        <Button type="primary" :loading="submitting" @click="handleConfirm">
          提交计划
        </Button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import type {
  PackParam,
  ParamAssignInfo,
} from '@common/api/sat-basic/constellation'
import {
  getParamAssignInfoApi,
  QuerySourceEnum,
} from '@common/api/sat-basic/constellation'
import SatelliteAPI from '@common/api/sat-basic/Satellite'
import { ArrowRight, Close, Plus } from '@element-plus/icons-vue'
import type { ParamReportDtlDTO } from '@satManager/api/generated/sat-basic/models/param-report-dtl-dto'
import type { ParamReportQueueDTO } from '@satManager/api/generated/sat-basic/models/param-report-queue-dto'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  Cascader,
  Form,
  Input,
  SelectV2,
} from '@monorepo/ui'

import { useAppStore } from '@/store'
import { useHealthyReportStore } from '@/store'
import type {
  ParamConfigItem,
  RelatedParamItem,
  StateOption,
} from '@/store/modules/healthyReport'
import eventbus from '@/utils/eventbus'
import { paramReoirtApi } from '@/utils/generatedRequest'

import {
  STAT_PERIOD_OPTIONS,
  TOTAL_TYPE_OPTIONS,
  USAGE_RANGE_OPTIONS,
} from '../types'
import type {
  AiParseResult,
  PackageParamGroup,
  RelatedParamConfig,
  ReportPlanSearchParams,
  SelectedParamConfig,
} from '../types'
import AiInputDialog from './AiInputDialog.vue'
import ParamSelectDialog from './ParamSelectDialog.vue'
import ParamSelectPanel from './ParamSelectPanel.vue'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
}>()

const app = useAppStore()
const healthyReportStore = useHealthyReportStore()

/** 获取卫星遥测包参数并存入 store */
const fetchParamAssignInfo = async () => {
  if (!app.satellite?.id) return
  try {
    const res = await getParamAssignInfoApi(
      app.satellite.id,
      false,
      true,
      QuerySourceEnum.HISTORY_TELEMETRY
    )
    if (res.status && res.info) {
      res.info.forEach((i) => {
        i.c?.forEach((obj: PackParam) => {
          obj.optionsStr = obj.k
          obj.k = i.v
          obj.p = i.l
        })
      })
      healthyReportStore.setSatelliteParamList(
        res.info.filter((i) => i.c?.length)
      )
    }
  } catch {
    healthyReportStore.setSatelliteParamList([])
    ElMessage.error('获取卫星参数失败')
  }
}

const dialogVisible = ref(props.visible)
const paramDialogVisible = ref(false)
const aiInputDialogVisible = ref(false)
const submitting = ref(false)
const aiInputRef = ref<{
  finishThinking: (success: boolean, message?: string) => void
}>()
const isApplyingReusePlan = ref(false)
const openedByReusePlan = ref(false)

/** 是否已选择卫星 */
const hasSatellite = computed(() => !!app.satellite?.id)

/** AI 返回的区间 rang 解析为 min/max（后续由 handleConfirm 拼成 min|max） */
const parseAiIntervalRangToMinMax = (
  rang?: string
): { min: string; max: string } => {
  if (!rang) return { min: '', max: '' }
  const normalized = String(rang).trim().replace(/～/g, '~').replace(/〜/g, '~')
  if (!normalized) return { min: '', max: '' }

  // 后端格式：min|max（兜底兼容）
  if (normalized.includes('|')) {
    const [min = '', max = ''] = normalized.split('|')
    return { min: String(min).trim(), max: String(max).trim() }
  }

  // AI 常见格式：min~max
  if (normalized.includes('~')) {
    const [min = '', max = ''] = normalized.split('~')
    return { min: String(min).trim(), max: String(max).trim() }
  }

  // 最宽松的兜底：提取两个数，中间允许 ~ 或 |
  const match = normalized.match(
    /(-?\d+(?:\.\d+)?)\s*(?:~|\|)\s*(-?\d+(?:\.\d+)?)/i
  )
  if (!match) return { min: '', max: '' }
  return { min: match[1].trim(), max: match[2].trim() }
}

/** 将 rang 中的状态项解析为 { value, label } */
const toStateOptionItem = (item: unknown): StateOption | null => {
  if (!item || typeof item !== 'object' || !('value' in item) || !('label' in item)) {
    return null
  }
  return {
    value: String((item as StateOption).value),
    label: String((item as StateOption).label),
  }
}

/** AI 返回的状态 rang（预期为 JSON 串）解析为 stateOption */
const parseAiStateOption = (rang?: string): StateOption | null => {
  if (!rang) return null
  try {
    const parsed = JSON.parse(String(rang))
    if (Array.isArray(parsed)) {
      return toStateOptionItem(parsed[0])
    }
    return toStateOptionItem(parsed)
  } catch {
    // ignore
  }
  return null
}

/** 子节点状态 rang 解析为 stateOption 数组（支持单对象或数组） */
const parseRelatedStateOptions = (rang?: string): StateOption[] => {
  if (!rang) return []
  try {
    const parsed = JSON.parse(String(rang))
    if (Array.isArray(parsed)) {
      return parsed.map(toStateOptionItem).filter(Boolean) as StateOption[]
    }
    const single = toStateOptionItem(parsed)
    return single ? [single] : []
  } catch {
    return []
  }
}

const handleAiInput = () => {
  if (!hasSatellite.value) return
  aiInputDialogVisible.value = true
}

const handleAiSubmit = (aiInfo: AiParseResult) => {
  console.log('AI 解析结果:', aiInfo)
  if (aiInfo.title) {
    formData.reportName = aiInfo.title
  }
  if (aiInfo.contentSummary) {
    formData.contentSummary = aiInfo.contentSummary
  }

  // 解析 codeList 中的参数，构建 PackageParamGroup 并执行 handleParamConfirm
  const satParamList = healthyReportStore.satelliteParamList
  if (!aiInfo.codeList?.length) {
    aiInputRef.value?.finishThinking(false, '解析参数为空，请检查输入数据')
    return
  }
  if (satParamList?.length) {
    const groups: PackageParamGroup[] = []

    for (const item of aiInfo.codeList) {
      const [packageId, paramId] = item.keys
      // keys[0]=包ID, keys[1]=参数ID
      const pack = satParamList.find((p) => p.v === packageId)
      if (!pack) continue

      const param = pack.c.find((p: PackParam) => p.v === paramId)
      if (!param) continue

      const existingGroup = groups.find((g) => g.packageId === pack.v)
      const config: SelectedParamConfig = {
        paramId: param.v,
        paraName: param.l,
        paraCode: item.code,
        totalType: item.type,
        min: '',
        max: '',
        stateOption: null,
        packageId: pack.v,
        packageName: pack.l,
        paramList: [],
      }

      // 回填 AI rang
      if (item.type === 1) {
        // 区间类：AI 返回 "0~50" => min/max
        const { min, max } = parseAiIntervalRangToMinMax(item.rang)
        config.min = min
        config.max = max
      } else if (item.type === 2) {
        // 计数类：如果 AI 返回 rang，则直接当作 min 值
        config.min = item.rang ? String(item.rang).trim() : ''
      } else if (item.type === 3) {
        // 状态类：如果 AI 返回 rang（JSON），尝试回填 stateOption
        config.stateOption = parseAiStateOption(item.rang)
      }

      if (existingGroup) {
        existingGroup.params.push(config)
      } else {
        groups.push({
          packageId: pack.v,
          packageName: pack.l,
          params: [config],
        })
      }
    }

    if (groups.length) {
      handleParamConfirm(groups)
      aiInputRef.value?.finishThinking(true, 'AI 录入成功')
      return
    }
  }

  aiInputRef.value?.finishThinking(false, 'AI 解析参数为空，请检查输入数据')
}

const handleAiCancel = () => {
  // 取消思考状态
}

const normalizePreviewType = (type: ParamReportDtlDTO['type'] | number) =>
  Number(type)

const normalizeBatchSatelliteIds = (
  ids?: ParamReportQueueDTO['batchSatelliteIds']
): string[] => {
  if (!ids) return []
  if (Array.isArray(ids)) return ids as string[]
  return Array.from(ids as Set<string>)
}

const formData = reactive<ReportPlanSearchParams>({
  reportName: undefined,
  contentSummary: undefined,
  satelliteId: [],
  creator: undefined,
  params: [],
  statPeriod: '1m',
  usageRange: 'single',
  startTime: undefined,
  endTime: undefined,
})

const timeRange = ref<[string, string] | null>(null)

/** 查询时间范围快捷选项 */
const timeRangeShortcuts = [
  {
    text: '1月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setMonth(start.getMonth() - 1)
      return [start, end]
    },
  },
  {
    text: '3月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setMonth(start.getMonth() - 3)
      return [start, end]
    },
  },
  {
    text: '6月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setMonth(start.getMonth() - 6)
      return [start, end]
    },
  },
  {
    text: '1年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setFullYear(start.getFullYear() - 1)
      return [start, end]
    },
  },
  {
    text: '2年',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setFullYear(start.getFullYear() - 2)
      return [start, end]
    },
  },
]

/** 动态高度：测量表单容器和上方区域 */
const formContainerRef = ref<HTMLElement>()
const abovePanelRef = ref<HTMLElement>()
const { height: formContainerHeight } = useElementSize(formContainerRef)
const { height: abovePanelHeight } = useElementSize(abovePanelRef)

/** 面板高度 = 容器总高 - 表单/按钮区域 - 间距偏移 */
const paramGroupPanelHeight = computed(() => {
  if (!formContainerHeight.value || !abovePanelHeight.value) return 200
  // 减去上方区域高度、padding(24+8)和mt-3(12px)
  return Math.max(formContainerHeight.value - abovePanelHeight.value - 44, 120)
})

/** 批量卫星多选路径列表 [constellationId, satelliteId][] */
const batchSatelliteIds = ref<string[][]>([])

/** 当前选中的包 ID */
const activePackageId = ref<string>('')

/** 参数搜索关键词 */
const paramSearchText = ref('')

/** 是否处于搜索模式 */
const isSearchMode = computed(() => !!paramSearchText.value)

/** 跨包筛选后的分组列表 */
const filteredGroupedConfigs = computed(() => {
  const all = healthyReportStore.groupedParamConfigs
  if (!paramSearchText.value) return all
  return all
    .map((group) => ({
      ...group,
      params: group.params.filter(
        (p) =>
          PinyinMatch.match(p.paraName, paramSearchText.value) ||
          PinyinMatch.match(p.paraCode, paramSearchText.value)
      ),
    }))
    .filter((group) => group.params.length > 0)
})

/** 搜索时取消包选中，搜索清空时恢复首个包 */
watch(isSearchMode, (searching) => {
  if (searching) {
    activePackageId.value = ''
  } else if (healthyReportStore.groupedParamConfigs.length) {
    activePackageId.value = healthyReportStore.groupedParamConfigs[0].packageId
  }
})

/** 解析 optionsStr（如 "0-禁止|1-使能"）为 SelectV2 选项 */
const parseOptionsStr = (optionsStr?: string) => {
  if (!optionsStr) return []
  return optionsStr
    .split('|')
    .map((item) => {
      const sepIdx = item.indexOf('-')
      if (sepIdx === -1) return { value: item, label: item }
      return {
        value: item.substring(0, sepIdx),
        label: item.substring(sepIdx + 1),
      }
    })
    .filter((item) => item.value)
}

/** 参数 ID → 状态类选项映射 */
const paramStateOptionsMap = computed(() => {
  const map = new Map<string, { value: string; label: string }[]>()
  healthyReportStore.satelliteParamList.forEach((pack) => {
    pack.c.forEach((param: any) => {
      if (param.optionsStr) {
        map.set(param.v, parseOptionsStr(param.optionsStr))
      }
    })
  })
  return map
})

/** 状态类选项变更处理：val 为空时清空整个 stateOption 对象 */
// 这里入参可能来自 store（ParamConfigItem.min/max 为 string|number），因此只约束用到的字段。
const onStateOptionChange = (
  item: { paramId: string; stateOption: any },
  val: string
) => {
  if (!val) {
    item.stateOption = null
  } else {
    const options = paramStateOptionsMap.value.get(item.paramId) || []
    const selected = options.find((o) => o.value === val)
    item.stateOption = selected
      ? { value: selected.value, label: selected.label }
      : null
  }
}

/** 根据已选 value 数组构建 stateOption 列表 */
const buildStateOptionItems = (paramId: string, val: string[]) => {
  if (!val || !val.length) return []
  const options = paramStateOptionsMap.value.get(paramId) || []
  return val
    .map((v) => {
      const opt = options.find((o) => o.value === v)
      return opt ? { value: opt.value, label: opt.label } : null
    })
    .filter(Boolean) as StateOption[]
}

/** 关联参数的状态类多选变更处理：val 为已选 value 数组 */
const onRelatedStateOptionChange = (
  rowParamId: string,
  related: RelatedParamItem,
  val: string[]
) => {
  const updated = healthyReportStore.paramConfigs.map((config) => {
    if (config.paramId === rowParamId) {
      return {
        ...config,
        relatedParams: config.relatedParams.map((r) => {
          if (r.paramId === related.paramId) {
            return {
              ...r,
              stateOption: buildStateOptionItems(r.paramId, val),
            }
          }
          return r
        }),
      }
    }
    return config
  })
  healthyReportStore.setParamConfigs(updated)
}

/** 右列参数列表：搜索时展示所有包的匹配结果，否则展示选中包的参数 */
const activePackageParams = computed(() => {
  if (isSearchMode.value) {
    return filteredGroupedConfigs.value.flatMap((g) =>
      g.params.map((p) => ({ ...p, packageName: g.packageName }))
    )
  }
  const group = healthyReportStore.groupedParamConfigs.find(
    (g) => g.packageId === activePackageId.value
  )
  return group?.params || []
})

/** 卫星选项：标准化 cascader 数据，确保 children 含 value 字段 */
const satelliteOptions = computed(() =>
  app.satelliteGroupCascader.map((group) => ({
    value: group.value,
    label: group.label,
    children: group.children.map((sat) => ({
      ...sat,
      value: sat.id,
    })),
  }))
)

/** cascader 配置：emitPath=false 只返回叶子值（卫星ID），单选 */
const cascaderProps = {
  emitPath: false,
}

/** cascader 显示值：与 app.satellite 同步 */
const cascaderDisplayValue = ref(app.satellite?.id || '')

/** 从 cascader 选项中根据 id 查找卫星对象及其所属星座 */
const findSatelliteById = (id: string) => {
  for (const group of app.satelliteGroupCascader) {
    const found = group.children.find((sat) => sat.id === id)
    if (found) return { satellite: found, constellation: group.label }
  }
  return undefined
}

const getSatellitePathById = (satelliteId: string) => {
  const group = app.satelliteGroupCascader.find((item) =>
    item.children.some((sat) => sat.id === satelliteId)
  )
  return group ? [group.value, satelliteId] : null
}

const buildBatchSatellitePaths = (satelliteIds: string[]) =>
  satelliteIds
    .map((satelliteId) => getSatellitePathById(satelliteId))
    .filter(Boolean) as string[][]

const syncSatelliteSelection = (satelliteId: string) => {
  const result = findSatelliteById(satelliteId)
  if (!result) return false

  app.setSatellite(result.satellite as any)
  localStorage.setItem(
    'constellation-satellite',
    JSON.stringify({
      constellation: result.constellation,
      satellite: {
        ...result.satellite,
        constellation: result.constellation,
      },
    })
  )

  cascaderDisplayValue.value = satelliteId
  formData.satelliteId = [satelliteId]
  return true
}

const findPackAndParam = (packageId: string, paramId: string) => {
  const targetPack =
    healthyReportStore.satelliteParamList.find(
      (pack) => pack.v === packageId
    ) ||
    healthyReportStore.satelliteParamList.find((pack) =>
      pack.c.some((param: PackParam) => param.v === paramId)
    )

  if (!targetPack) return { pack: null, param: null }

  const targetParam =
    targetPack.c.find((param: PackParam) => param.v === paramId) || null

  return {
    pack: targetPack,
    param: targetParam,
  }
}

const buildRelatedParamsFromPreview = (
  joinParamList?: ParamReportDtlDTO[],
  fallbackPackageId?: string,
  parentTotalType?: number
): RelatedParamConfig[] => {
  if (!joinParamList?.length) return []

  return joinParamList
    .map((related) => {
      const { param } = findPackAndParam(
        related.pkgId || fallbackPackageId || '',
        related.paramId
      )

      const totalType =
        related.type !== undefined && related.type !== null
          ? normalizePreviewType(related.type)
          : parentTotalType ?? 3
      const parsedStateOptions = parseRelatedStateOptions(related.rang)
      let stateOption: StateOption[] = []
      if (parsedStateOptions.length) {
        const fromMap = buildStateOptionItems(
          related.paramId,
          parsedStateOptions.map((o) => o.value)
        )
        stateOption = fromMap.length ? fromMap : parsedStateOptions
      }

      return {
        paramId: related.paramId,
        paraCode:
          related.paraCode || param?.l?.split('_')[0] || param?.paraCode || '',
        paraName: param?.l || related.paraName || '',
        totalType,
        stateOption,
      }
    })
    .filter((item) => item.paramId)
}

const buildParamGroupsFromPreview = (
  previewData: ParamReportQueueDTO
): PackageParamGroup[] => {
  if (!previewData.paramReportDtls?.length) return []

  const groups: PackageParamGroup[] = []

  for (const item of previewData.paramReportDtls) {
    const { pack, param } = findPackAndParam(item.pkgId, item.paramId)
    if (!pack || !param) continue

    const totalType = normalizePreviewType(item.type)
    const existingGroup = groups.find((group) => group.packageId === pack.v)
    const config: SelectedParamConfig = {
      paramId: param.v,
      paraName: param.l || item.paraName || '',
      paraCode: item.paraCode || param.l?.split('_')[0] || '',
      totalType,
      min: '',
      max: '',
      stateOption: null,
      packageId: pack.v,
      packageName: pack.l,
      paramList: buildRelatedParamsFromPreview(
        item.joinParamList,
        pack.v,
        totalType
      ),
    }

    if (totalType === 1) {
      const { min, max } = parseAiIntervalRangToMinMax(item.rang)
      config.min = min
      config.max = max
    } else if (totalType === 2) {
      config.min = item.rang ? String(item.rang).trim() : ''
    } else if (totalType === 3) {
      config.stateOption = parseAiStateOption(item.rang)
    }

    if (existingGroup) {
      existingGroup.params.push(config)
    } else {
      groups.push({
        packageId: pack.v,
        packageName: pack.l,
        params: [config],
      })
    }
  }

  return groups
}

const applyBasicInfoFromPreview = (previewData: ParamReportQueueDTO) => {
  formData.reportName = previewData.reportName || undefined
  formData.contentSummary = previewData.reportDesc || undefined
  formData.usageRange =
    Number(previewData.reportType) === 1 ? 'batch' : 'single'

  const previewTimeRange =
    previewData.timeRange || previewData.timeRanges?.[0] || null
  timeRange.value =
    previewTimeRange?.startTime && previewTimeRange?.endTime
      ? [previewTimeRange.startTime, previewTimeRange.endTime]
      : null
  formData.startTime = previewTimeRange?.startTime || undefined
  formData.endTime = previewTimeRange?.endTime || undefined

  batchSatelliteIds.value = buildBatchSatellitePaths(
    normalizeBatchSatelliteIds(previewData.batchSatelliteIds)
  )
}

const applyReusePlanPreviewData = async (previewData: ParamReportQueueDTO) => {
  isApplyingReusePlan.value = true

  try {
    const satelliteChanged = previewData.satelliteId !== app.satellite?.id

    if (previewData.satelliteId) {
      syncSatelliteSelection(previewData.satelliteId)
    }

    if (
      previewData.satelliteId &&
      (satelliteChanged || !healthyReportStore.satelliteParamList.length)
    ) {
      await fetchParamAssignInfo()
    }

    applyBasicInfoFromPreview(previewData)

    const groups = buildParamGroupsFromPreview(previewData)
    if (groups.length) {
      handleParamConfirm(groups)
    } else {
      healthyReportStore.clearParamConfigs()
      formData.params = []
      activePackageId.value = ''
    }
  } finally {
    isApplyingReusePlan.value = false
  }
}

/** 监听 app.satellite 变化，同步 cascader 显示值 */
watch(
  () => app.satellite?.id,
  (id) => {
    cascaderDisplayValue.value = id || ''
  }
)

/** cascader change 事件：异步确认，取消时回退显示值 */
const handleSatelliteChange = (val: string | undefined) => {
  if (!val) {
    formData.satelliteId = []
    return
  }
  setTimeout(() => {
    const result = findSatelliteById(val)
    if (result) {
      // 异步保存选中卫星到 localStorage

      app.setSatellite(result.satellite as any)
      localStorage.setItem(
        'constellation-satellite',
        JSON.stringify({
          constellation: result.constellation,
          satellite: {
            ...result.satellite,
            constellation: result.constellation,
          },
        })
      )

      formData.satelliteId = [val]
      healthyReportStore.setParamConfigs([])
      formData.params = []
      activePackageId.value = ''
    }
  }, 300)
}

const paramLabel = computed(() => {
  const count = healthyReportStore.paramConfigs.length || 0
  return count > 0 ? `已选 ${count} 个参数` : '选择参数'
})

watch(
  () => props.visible,
  (val) => {
    dialogVisible.value = val
    if (val && openedByReusePlan.value) {
      openedByReusePlan.value = false
      return
    }
    if (val && app.satellite?.id) {
      fetchParamAssignInfo()
    }
  }
)

// 弹窗打开时，卫星切换后重新请求参数
watch(
  () => app.satellite?.id,
  () => {
    if (dialogVisible.value && app.satellite?.id) {
      if (isApplyingReusePlan.value) return
      healthyReportStore.clearParamConfigs()
      formData.params = []
      activePackageId.value = ''
      fetchParamAssignInfo()
      // 批量模式下切换卫星，清空旧选择并重新请求
      if (formData.usageRange === 'batch') {
        batchSatelliteIds.value = []
        fetchBatchSatelliteIds()
      }
    }
  }
)

watch(dialogVisible, (val) => {
  if (!val) {
    resetGenerateForm()
  }
  emit('update:visible', val)
})

const handleOpenGenerateDialog = async (previewData?: ParamReportQueueDTO) => {
  openedByReusePlan.value = !!previewData
  dialogVisible.value = true

  if (previewData) {
    await applyReusePlanPreviewData(previewData)
    return
  }

  if (app.satellite?.id) {
    await fetchParamAssignInfo()
  }
}

onMounted(() => {
  eventbus.$on('openReportGenerateDialog', handleOpenGenerateDialog)
})

onUnmounted(() => {
  eventbus.$off('openReportGenerateDialog')
})

/** 请求批量卫星 ID 并构建 Cascader 路径 */
const fetchBatchSatelliteIds = async () => {
  if (!app.satellite?.id) return
  try {
    const res = await SatelliteAPI.batchSatelliteIds(app.satellite.id)
    console.log(res, 'res')

    const ids = (res.info ?? []).filter(
      (id: string) => id !== app.satellite?.id
    )
    // 构建 [constellationId, satelliteId] 完整路径，供 Cascader 回显
    const paths = ids
      .map((satId) => {
        const group = app.satelliteGroupCascader.find((g) =>
          g.children.some((s) => s.id === satId)
        )
        return group ? [group.value, satId] : null
      })
      .filter(Boolean) as string[][]
    batchSatelliteIds.value = paths
  } catch {
    ElMessage.error('获取批量卫星 ID 失败')
  }
}

/** 使用范围切换为批量时，自动请求批量卫星 ID 并默认勾选 */
watch(
  () => formData.usageRange,
  async (val) => {
    if (val === 'batch') {
      // 已有勾选项则不重复请求
      if (batchSatelliteIds.value.length) return
      fetchBatchSatelliteIds()
    }
  }
)

const openParamDialog = () => {
  paramDialogVisible.value = true
}

const selectedParamConfigsForDialog = computed<SelectedParamConfig[]>(() => {
  return healthyReportStore.paramConfigs.map((config) => ({
    paramId: config.paramId,
    paraCode: config.paraCode,
    paraName: config.paraName,
    totalType: config.totalType,
    min: config.min === '' ? '' : String(config.min),
    max: config.max === '' ? '' : String(config.max),
    stateOption: config.stateOption
      ? {
          value: config.stateOption.value,
          label: config.stateOption.label,
        }
      : null,
    packageId: config.packageId,
    packageName: config.packageName,
    paramList: (config.relatedParams || config.paramList || []).map((item) => ({
      paramId: item.paramId,
      paraCode: item.paraCode,
      paraName: item.paraName,
      totalType: item.totalType ?? config.totalType,
      stateOption: item.stateOption || [],
    })),
  }))
})

/** 将 SelectedParamConfig 转换为 Store 的 ParamConfigItem */
const toParamConfigItems = (
  configs: SelectedParamConfig[]
): ParamConfigItem[] => {
  return configs.map((c) => ({
    paramId: c.paramId,
    paraCode: c.paraCode,
    paraName: c.paraName,
    totalType: c.totalType,
    min: c.min === '' || c.totalType === 3 ? c.min : Number(c.min),
    max: c.max === '' ? '' : Number(c.max),
    stateOption: c.stateOption,
    packageId: c.packageId,
    packageName: c.packageName,
    relatedParams: c.paramList.map((r) => ({
      paramId: r.paramId,
      paraCode: r.paraCode,
      paraName: r.paraName,
      totalType: r.totalType ?? c.totalType,
      stateOption: r.stateOption || [],
    })),
  }))
}

const handleParamConfirm = (groups: PackageParamGroup[]) => {
  const flatConfigs: SelectedParamConfig[] = groups.flatMap((g) => g.params)
  healthyReportStore.setParamConfigs(toParamConfigItems(flatConfigs))
  formData.params = flatConfigs.map((c) => c.paramId)
  // 默认选中第一个包
  activePackageId.value = groups[0]?.packageId || ''
}

const resetGenerateForm = () => {
  formData.reportName = undefined
  formData.contentSummary = undefined
  formData.satelliteId = []
  formData.creator = undefined
  formData.params = []
  formData.statPeriod = '1m'
  formData.usageRange = 'single'
  formData.startTime = undefined
  formData.endTime = undefined

  timeRange.value = null
  batchSatelliteIds.value = []
  paramSearchText.value = ''
  activePackageId.value = ''
  paramDialogVisible.value = false
  aiInputDialogVisible.value = false
  relatedDialogVisible.value = false

  currentEditingRowParamId.value = ''
  relatedSelectedIds.value = []
  relatedSatelliteParamList.value = []
  relatedCurrentPackage.value = null
  relatedParamList.value = []
  relatedSearchText.value = ''

  healthyReportStore.clearParamConfigs()
}

const handleCancel = () => {
  dialogVisible.value = false
}

const removeParam = (paramId: string) => {
  const remaining = healthyReportStore.paramConfigs.filter(
    (p) => p.paramId !== paramId
  )
  healthyReportStore.setParamConfigs(remaining)
  formData.params = formData.params?.filter((id) => id !== paramId)
  // 若当前包已清空，切换到第一个非空包
  if (
    activePackageId.value &&
    !healthyReportStore.groupedParamConfigs.find(
      (g) => g.packageId === activePackageId.value
    )
  ) {
    activePackageId.value =
      healthyReportStore.groupedParamConfigs[0]?.packageId || ''
  }
}

const removePackage = (packageId: string) => {
  const remaining = healthyReportStore.paramConfigs.filter(
    (p) => p.packageId !== packageId
  )
  healthyReportStore.setParamConfigs(remaining)
  formData.params = remaining.map((item) => item.paramId)
  if (activePackageId.value === packageId) {
    activePackageId.value =
      healthyReportStore.groupedParamConfigs[0]?.packageId || ''
  }
}

// ==================== 关联参数弹窗 ====================

/** 根据 paramId 从遥测包中查找原始 PackParam */
const findPackParamById = (paramId: string): PackParam | null => {
  for (const pack of healthyReportStore.satelliteParamList) {
    const found = pack.c.find((item) => item.v === paramId)
    if (found) return found
  }
  return null
}

const relatedDialogVisible = ref(false)
const currentEditingRowParamId = ref<string>('')
const relatedSelectedIds = ref<string[]>([])
/** 关联弹窗内子参数的状态选项（paramId → stateOption） */
const relatedStateOptionMap = ref<Record<string, StateOption[]>>({})

/** 关联弹窗内子参数状态多选变更 */
const onRelatedDialogStateOptionChange = (paramId: string, val: string[]) => {
  relatedStateOptionMap.value = {
    ...relatedStateOptionMap.value,
    [paramId]: buildStateOptionItems(paramId, val),
  }
}

// 关联弹窗使用独立的遥测包数据（深拷贝，避免状态污染）
const relatedSatelliteParamList = ref<ParamAssignInfo[]>([])
const relatedCurrentPackage = ref<ParamAssignInfo | null>(null)

/** 关联弹窗的参数列表 */
const relatedParamList = ref<any[]>([])
const relatedSearchText = ref('')

/** 关联弹窗参数总数 */
const relatedParamTotal = computed(() => {
  return relatedSatelliteParamList.value.reduce(
    (sum, pack) => sum + (pack.c?.length || 0),
    0
  )
})

/** 关联弹窗搜索过滤后的参数列表 */
const relatedFilteredParamList = computed(() => {
  if (!relatedSearchText.value) return relatedParamList.value
  const keyword = relatedSearchText.value.toLowerCase()
  return relatedParamList.value.filter((item: any) =>
    item.l.toLowerCase().includes(keyword)
  )
})

/** 切换关联弹窗的遥测包 */
const switchRelatedPackage = (pack: ParamAssignInfo) => {
  relatedCurrentPackage.value = pack
  relatedParamList.value = pack.c.map((item: any) => ({
    ...item,
    checked: relatedSelectedIds.value.includes(item.v),
  }))
}

/** 关联弹窗选中/取消参数 */
const toggleRelatedParam = (param: any, checked: boolean) => {
  if (checked) {
    if (!relatedSelectedIds.value.includes(param.v)) {
      relatedSelectedIds.value.push(param.v)
      if (!relatedStateOptionMap.value[param.v]) {
        relatedStateOptionMap.value = {
          ...relatedStateOptionMap.value,
          [param.v]: [],
        }
      }
    }
  } else {
    relatedSelectedIds.value = relatedSelectedIds.value.filter(
      (id) => id !== param.v
    )
    const { [param.v]: _, ...rest } = relatedStateOptionMap.value
    relatedStateOptionMap.value = rest
  }
}

/** 关联弹窗：已选参数详情列表 */
const relatedSelectedParamDetails = computed(() => {
  return relatedSelectedIds.value
    .map((id) => findPackParamById(id))
    .filter((p): p is PackParam => p !== null)
})

/** 关联弹窗：移除某个已选参数 */
const removeRelatedSelectedParam = (paramId: string) => {
  relatedSelectedIds.value = relatedSelectedIds.value.filter(
    (id) => id !== paramId
  )
  const { [paramId]: _, ...rest } = relatedStateOptionMap.value
  relatedStateOptionMap.value = rest
  // 同步更新当前参数列表的 checked 状态
  relatedParamList.value = relatedParamList.value.map((item: any) => ({
    ...item,
    checked: relatedSelectedIds.value.includes(item.v),
  }))
}

/** 关联弹窗：清空所有已选参数 */
const clearAllRelatedSelected = () => {
  relatedSelectedIds.value = []
  relatedStateOptionMap.value = {}
  relatedParamList.value = relatedParamList.value.map((item: any) => ({
    ...item,
    checked: false,
  }))
}

/** 关联弹窗：计算某包下已选参数数 */
const getRelatedPackSelectedCount = (packV: string) => {
  const pack = relatedSatelliteParamList.value.find((i) => i.v === packV)
  if (!pack) return 0
  return pack.c.filter((item) => relatedSelectedIds.value.includes(item.v))
    .length
}

/** 关联弹窗：全选/取消全选某个包 */
const toggleRelatedPackageAll = (pack: any, checked: boolean) => {
  if (checked) {
    const newIds = pack.c
      .map((item: any) => item.v)
      .filter((id: string) => !relatedSelectedIds.value.includes(id))
    relatedSelectedIds.value = [...relatedSelectedIds.value, ...newIds]
    const nextMap = { ...relatedStateOptionMap.value }
    newIds.forEach((id: string) => {
      if (!nextMap[id]) nextMap[id] = []
    })
    relatedStateOptionMap.value = nextMap
  } else {
    const packIds = pack.c.map((item: any) => item.v)
    relatedSelectedIds.value = relatedSelectedIds.value.filter(
      (id) => !packIds.includes(id)
    )
    const nextMap = { ...relatedStateOptionMap.value }
    packIds.forEach((id: string) => {
      delete nextMap[id]
    })
    relatedStateOptionMap.value = nextMap
  }
  // 同步更新关联弹窗参数列表的 checked 状态
  if (relatedCurrentPackage.value?.v === pack.v) {
    relatedParamList.value = pack.c.map((item: any) => ({
      ...item,
      checked: relatedSelectedIds.value.includes(item.v),
    }))
  }
}

/** 打开关联参数弹窗 */
const openRelatedParamDialog = (rowParamId: string) => {
  currentEditingRowParamId.value = rowParamId
  relatedSearchText.value = ''
  // 初始化已选关联参数 ID
  const row = healthyReportStore.paramConfigs.find(
    (c) => c.paramId === rowParamId
  )
  relatedSelectedIds.value = row?.relatedParams?.map((p) => p.paramId) || []
  relatedStateOptionMap.value = Object.fromEntries(
    (row?.relatedParams || []).map((p) => [
      p.paramId,
      p.stateOption ? [...p.stateOption] : [],
    ])
  )

  // 深拷贝遥测包数据，重置 checked 状态，确保关联面板独立
  relatedSatelliteParamList.value = healthyReportStore.satelliteParamList.map(
    (pack: ParamAssignInfo) => ({
      ...pack,
      checked: false,
      c: pack.c.map((item: PackParam) => ({
        ...item,
        checked: relatedSelectedIds.value.includes(item.v),
      })),
    })
  )

  // 初始化关联弹窗参数列表
  if (relatedSatelliteParamList.value.length) {
    const firstPack = relatedSatelliteParamList.value[0]
    relatedCurrentPackage.value = firstPack
    relatedParamList.value = firstPack.c.map((item: any) => ({
      ...item,
      checked: relatedSelectedIds.value.includes(item.v),
    }))
  }

  relatedDialogVisible.value = true
}

const relatedSelectContainer = ref<HTMLElement>()
const { height: relatedContainerHeight } = useElementSize(
  relatedSelectContainer
)

/** 确认关联参数选择（子节点继承父节点统计类型，保留已有 stateOption） */
const confirmRelatedParams = () => {
  const parentConfig = healthyReportStore.paramConfigs.find(
    (c) => c.paramId === currentEditingRowParamId.value
  )
  const parentTotalType = parentConfig?.totalType ?? 1
  const existingRelatedParams = parentConfig?.relatedParams || []

  const configs = relatedSelectedIds.value
    .filter((id) => id !== currentEditingRowParamId.value) // 排除主参数自身
    .map((id) => {
      const param = findPackParamById(id)
      // 保留已有关联参数的 stateOption
      const existing = existingRelatedParams.find((r) => r.paramId === id)
      return {
        paramId: id,
        paraName: param?.l || '',
        paraCode: param?.l?.split('_')[0] || '',
        totalType: parentTotalType,
        stateOption:
          relatedStateOptionMap.value[id] ?? existing?.stateOption ?? [],
      }
    })

  // 更新 store 中的 relatedParams
  const updated = healthyReportStore.paramConfigs.map((config) => {
    if (config.paramId === currentEditingRowParamId.value) {
      return {
        ...config,
        relatedParams: configs,
      }
    }
    return config
  })
  healthyReportStore.setParamConfigs(updated)
  relatedDialogVisible.value = false
}

/** 从 store 中移除关联参数 */
const removeRelatedParam = (rowParamId: string, relatedParamId: string) => {
  const updated = healthyReportStore.paramConfigs.map((config) => {
    if (config.paramId === rowParamId) {
      return {
        ...config,
        relatedParams: config.relatedParams.filter(
          (p) => p.paramId !== relatedParamId
        ),
      }
    }
    return config
  })
  healthyReportStore.setParamConfigs(updated)
}

/** 将时间范围按月拆分为多段，用于报表参数 timeRanges。第一段保留原始开始日期，后续段从每月 1 号开始 */
const splitTimeRangesByMonth = (
  startStr: string,
  endStr: string
): { startTime: string; endTime: string }[] => {
  const start = new Date(startStr)
  const end = new Date(endStr)
  const ranges: { startTime: string; endTime: string }[] = []

  const fmt = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  let cursor = new Date(start)
  // 第一段保留原始开始日期
  const firstMonthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
  ranges.push({
    startTime: fmt(cursor),
    endTime: fmt(firstMonthEnd < end ? firstMonthEnd : end),
  })

  // 后续段从每月 1 号开始
  cursor = new Date(start.getFullYear(), start.getMonth() + 1, 1)
  while (cursor <= end) {
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
    ranges.push({
      startTime: fmt(cursor),
      endTime: fmt(monthEnd < end ? monthEnd : end),
    })
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
  }

  return ranges
}

const validateRequiredFields = () => {
  if (!app.satellite?.id) {
    ElMessage.warning('请选择卫星')
    return false
  }

  if (!formData.reportName?.trim()) {
    ElMessage.warning('请输入报表名称')
    return false
  }

  if (!formData.contentSummary?.trim()) {
    ElMessage.warning('请输入内容摘要')
    return false
  }

  if (!timeRange.value?.[0] || !timeRange.value?.[1]) {
    ElMessage.warning('请选择查询时间范围')
    return false
  }

  if (!formData.statPeriod) {
    ElMessage.warning('请选择统计周期')
    return false
  }

  if (!formData.usageRange) {
    ElMessage.warning('请选择使用范围')
    return false
  }

  if (formData.usageRange !== 'single' && !batchSatelliteIds.value.length) {
    ElMessage.warning('请选择批量卫星')
    return false
  }

  return true
}

const handleConfirm = async () => {
  if (!validateRequiredFields()) return

  submitting.value = true
  if (timeRange.value) {
    formData.startTime = timeRange.value[0]
    formData.endTime = timeRange.value[1]
  } else {
    formData.startTime = undefined
    formData.endTime = undefined
  }

  // 构建 paramReportDtls
  const paramReportDtls = healthyReportStore.paramConfigs.map((config) => {
    let rang = ''
    if (config.totalType === 1) {
      // 区间类：最小值|最大值
      rang = `${config.min}${config.max}` ? `${config.min}|${config.max}` : ''
    } else if (config.totalType === 3) {
      // 状态类：选中的状态值（从 stateOption 对象获取）
      rang = config.stateOption ? JSON.stringify(config.stateOption) : ''
    } else {
      // 计数类：值
      rang = String(config.min ?? '')
    }

    return {
      type: String(config.totalType) as '1' | '2' | '3',
      paramId: config.paramId,
      paraName:
        config.paraName.split('_')[config.paraName.split('_').length - 1] || '',
      paraCode: config.paraName.split('_')[0] || '',
      rang,
      pkgId: config.packageId || '',
      joinParamList: config.relatedParams.map((p) => {
        // 子参数固定展示状态类多选：有 stateOption 时 type=3，否则继承父节点类型
        const hasStateOption = p.stateOption?.length
        const relatedTotalType = hasStateOption
          ? 3
          : (p.totalType ?? config.totalType)
        let relatedRang = ''
        if (relatedTotalType === 1) {
          // 区间类（子节点暂无 min/max 字段，留空）
          relatedRang = ''
        } else if (relatedTotalType === 3) {
          // 状态类：多选选中项数组
          relatedRang = p.stateOption?.length
            ? JSON.stringify(p.stateOption)
            : ''
        } else {
          // 计数类（子节点暂无独立值，留空）
          relatedRang = ''
        }
        return {
          type: String(relatedTotalType) as '1' | '2' | '3',
          paramId: p.paramId,
          paraName: p.paraName,
          paraCode: p.paraCode,
          rang: relatedRang,
          pkgId: config.packageId || '',
        }
      }),
    }
  })

  // 按月分割时间范围
  const timeRanges =
    formData.startTime && formData.endTime
      ? splitTimeRangesByMonth(formData.startTime, formData.endTime)
      : []

  // 批量卫星 ID
  const batchIds =
    formData.usageRange === 'batch'
      ? batchSatelliteIds.value.map((path) => path[path.length - 1])
      : []

  const payload = {
    satelliteId: app.satellite?.id || '',
    paramReportDtls,
    timeRanges,
    timeRange: {
      startTime: formData.startTime || '',
      endTime: formData.endTime || '',
    },
    reportType: formData.usageRange === 'batch' ? 1 : 0,
    reportName: formData.reportName || '',
    reportDesc: formData.contentSummary || '',
    batchSatelliteIds: [...new Set(batchIds)],
  }

  try {
    ElMessage.info('正在提交报表生成计划...')
    const res =
      // @ts-ignore
      await paramReoirtApi.paramReportControllerAddReportQueue(payload)
    if (res.data?.status) {
      ElMessage.success('报表生成计划提交成功')
      eventbus.$emit('refreshReportList')
      dialogVisible.value = false
    } else {
      ElMessage.error(res.data?.msg || '提交失败')
    }
  } catch {
    ElMessage.error('提交报表生成计划失败')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped lang="scss">
:deep(.report-generate-dialog) {
  .report-generate-form {
    padding: 24px 24px 8px;
    height: 100%;
  }

  .el-form-item {
    margin-bottom: 18px !important;
  }

  .left-container {
    display: none !important;
  }

  .p-dialog-content {
    padding: 0 !important;
    border-radius: 8px !important;
  }
}

.ai-input-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;

  .param-label {
    width: 100px;
    font-size: 14px;
    color: var(--el-text-color-regular);
  }
}

.param-field {
  .param-label {
    width: 100px;
    font-size: 14px;
    color: var(--el-text-color-regular);
  }

  .param-search-input {
    width: 180px;
  }
}

.param-group-panel {
  display: flex;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  background: var(--fill-dark);

  .pack-column {
    width: 140px;
    flex-shrink: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    background: var(--bg-page);
    width: 280px;

    &::-webkit-scrollbar {
      width: 4px;
    }
  }

  .pack-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;

    &:hover {
      background: rgba(var(--el-color-primary-rgb), 0.04);
    }

    &.active {
      background: rgba(var(--el-color-primary-rgb), 0.08);

      &::after {
        background: var(--el-color-primary);
      }

      .pack-name {
        color: var(--el-color-primary);
        font-weight: 600;
      }
    }

    .pack-name {
      font-size: 13px;
      line-height: 1.4;
      color: var(--el-text-color-regular);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }

    .pack-count {
      font-size: 11px;
      color: var(--el-text-color-placeholder);
      background: rgba(var(--el-color-primary-rgb), 0.06);
      padding: 1px 6px;
      border-radius: 10px;
      white-space: nowrap;
    }

    .pack-remove-icon {
      color: var(--el-text-color-placeholder);
      cursor: pointer;
      font-size: 13px;
      border-radius: 50%;
      padding: 2px;
      opacity: 0;
      transition: all 0.2s ease;

      &:hover {
        color: var(--el-color-danger);
        background: rgba(var(--el-color-danger-rgb), 0.12);
      }
    }

    &:hover .pack-remove-icon {
      opacity: 1;
    }
  }

  .param-column {
    flex: 1;
    height: 100%;
    overflow-y: auto;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    scrollbar-width: thin;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: var(--border-dark);
      border-radius: 3px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }
  }

  .param-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 80px;
    width: 100%;
    font-size: 13px;
    color: var(--el-text-color-placeholder);
  }

  .param-card {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    min-height: 80px;
    background: var(--bg-page);
    border: 1px solid var(--border-dark);
    border-radius: 6px;
    transition: all 0.2s;

    &:hover {
      border-color: var(--el-color-primary-light-5);
      background: rgba(var(--el-color-primary-rgb), 0.02);
    }

    .main-param {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 10px;
      flex-wrap: wrap;
    }

    .param-pack-tag {
      font-size: 11px;
      color: var(--el-color-warning);
      background: rgba(var(--el-color-warning-rgb), 0.1);
      padding: 1px 6px;
      border-radius: 3px;
    }

    .param-badge {
      font-size: 11px;
      font-weight: 500;
      color: var(--el-color-primary);
      background: rgba(var(--el-color-primary-rgb), 0.08);
      padding: 1px 6px;
      border-radius: 3px;
      letter-spacing: 0.5px;
      flex-shrink: 0;
    }

    .param-name {
      font-size: 12px;
      color: var(--el-text-color-primary);
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    :deep(.stat-type-select) {
      width: 80px !important;
      flex-shrink: 0;
    }

    :deep(.state-type-select) {
      width: 100px !important;
      flex-shrink: 0;
    }

    .limits {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;

      .limit-input {
        width: 100px !important;
      }

      .limits-sep {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }

    .param-remove-icon {
      font-size: 12px;
      color: var(--el-text-color-placeholder);
      cursor: pointer;
      transition: color 0.2s;
      flex-shrink: 0;
      margin-left: auto;

      &:hover {
        color: var(--el-color-danger);
      }
    }

    .related-param {
      padding: 4px;
      background: rgba(0, 0, 0, 0.03);
      border-top: 1px solid var(--border-dark);

      .related-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .related-item {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        font-size: 11px;

        &:hover {
          background-color: var(--bg-page);
        }

        .related-index {
          min-width: 16px;
          text-align: center;
          font-size: 10px;
          font-weight: 600;
          color: var(--el-text-color-secondary);
          background: rgba(0, 0, 0, 0.06);
          border-radius: 999px;
          line-height: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .related-badge {
          font-size: 10px;
          color: var(--el-color-success);
          background: rgba(var(--el-color-success-rgb), 0.1);
          padding: 0 4px;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .related-name {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: var(--el-text-color-regular);
        }

        .related-remove-icon {
          font-size: 10px;
          color: var(--el-text-color-placeholder);
          cursor: pointer;
          flex-shrink: 0;

          &:hover {
            color: var(--el-color-danger);
          }
        }
      }

      .related-action {
        display: flex;
        justify-content: flex-end;
        margin-top: 2px;

        .add-related-btn {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 8px;
          font-size: 11px;
          color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
          border: 1px dashed var(--el-color-primary-light-5);
          border-radius: 3px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;

          &:hover {
            background: var(--el-color-primary-light-8);
            border-color: var(--el-color-primary-light-3);
          }
        }
      }
    }
  }
}

.ai-btn-wrapper {
  display: flex;
  align-items: center;
}

.ai-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #fff;
  transition: all 0.25s;

  &:hover {
    filter: brightness(1.15);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(99, 102, 241, 0.35);
  }

  &:active {
    transform: translateY(0);
  }

  &.ai-btn-disabled {
    background: linear-gradient(135deg, #9ca3af 0%, #a1a1aa 100%);
    cursor: not-allowed;
    opacity: 0.6;

    &:hover {
      filter: none;
      transform: none;
      box-shadow: none;
    }
  }
}

.ai-btn-text {
  letter-spacing: 0.5px;
}
</style>

<style lang="scss">
.related-param-dialog {
  .p-dialog-content {
    padding: 16px !important;
    background: var(--bg-page) !important;
    border-radius: 4px;
  }

  .right-header {
    background: var(--fill-dark) !important;
  }

  .left-container {
    display: none !important;
  }

  .checked-param {
    padding: 0 8px;
    border-left: 1px solid var(--border-dark);

    .header {
      height: 40px;
      padding: 0 8px;
      line-height: 40px;
    }

    .related-selected-list {
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 4px 8px;

      .related-selected-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        background: var(--bg-page);
        border-radius: 4px;
        border: 1px solid var(--border-dark);

        .related-selected-badge {
          font-size: 11px;
          font-weight: 500;
          color: var(--el-color-primary);
          background: rgba(var(--el-color-primary-rgb), 0.08);
          padding: 1px 6px;
          border-radius: 3px;
          flex-shrink: 0;
        }

        .related-selected-name {
          flex: 1;
          font-size: 12px;
          color: var(--el-text-color-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .related-remove-icon {
          font-size: 12px;
          color: var(--el-text-color-placeholder);
          cursor: pointer;
          flex-shrink: 0;

          &:hover {
            color: var(--el-color-danger);
          }
        }
      }
    }
  }
}
</style>
