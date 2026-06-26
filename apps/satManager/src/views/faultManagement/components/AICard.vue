<template>
  <div class="ai-card">
    <div class="ai-card__visual">
      <div class="ai-card__icon">
        <img class="ai-card__image" :src="chatbot" alt="" />
      </div>
    </div>

    <div class="ai-card__content">
      <div class="ai-card__header">
        <div class="ai-card__title-wrap">
          <span class="ai-card__title">AI推荐</span>
          <span class="ai-card__subtitle">智能阈值建议</span>
        </div>
        <span class="ai-card__time">
          {{ aiWatchRule.watchRule.anomalyResultTime }}
        </span>
      </div>

      <div class="ai-card__metrics">
        <div class="ai-card__metric ai-card__metric--wide">
          <span class="ai-card__label">算法</span>
          <span class="ai-card__value">
            {{ getAnomalyResult('normal_range')?.algorithm_name || '--' }}
          </span>
        </div>
        <div class="ai-card__metric">
          <span class="ai-card__label">点数</span>
          <span class="ai-card__value">
            {{ getAnomalyResult('normal_range')?.data_points_count || '--' }}
          </span>
        </div>
        <div class="ai-card__metric">
          <span class="ai-card__label">下界</span>
          <span class="ai-card__value">
            {{ formatDecimal(getAnomalyResult('normal_range')?.lower_bound) }}
          </span>
        </div>
        <div class="ai-card__metric">
          <span class="ai-card__label">上界</span>
          <span class="ai-card__value">
            {{ formatDecimal(getAnomalyResult('normal_range')?.upper_bound) }}
          </span>
        </div>
      </div>

      <div class="ai-card__detail">
        <span class="ai-card__label ai-card__label--detail">时段</span>
        <span class="ai-card__detail-value">{{ getDuration }}</span>
      </div>

      <div class="ai-card__footer">
        <div class="ai-card__reason">
          <span class="ai-card__label ai-card__label--detail">描述</span>
          <span class="ai-card__reason-text">
            {{ getAnomalyResult('recommendation')?.reason || '--' }}
          </span>
        </div>
        <div class="ai-card__actions">
          <Popconfirm :title="`确认应用吗？`" @confirm="application">
            <template #reference>
              <Button
                size="small"
                type="primary"
                :loading="applicationLoading"
                v-auth="['AI应用推荐', route, satelliteId, 'paramConfig']"
              >
                应用
              </Button>
            </template>
          </Popconfirm>
          <Button
            size="small"
            type="primary"
            :loading="backtrackLoading"
            @click="backtrack"
            v-auth="['回溯', route, satelliteId, 'paramConfig']"
          >
            回溯
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useAnomalyResultApi } from '@common/api/sat-basic/WatchRuleModel'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { computed, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Popconfirm } from '@monorepo/ui'

import { queryHistoryTelemetryApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import chatbot from '@/assets/images/chatbot.png'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'

const route = useRoute()
const satelliteId = computed(() => appStore.satellite?.id)
const appStore = useAppStore()

const props = defineProps({
  aiWatchRule: {
    type: Object,
    default: () => ({}),
  },
})

const getDuration = computed(() => {
  const anomalyResult = JSON.parse(
    props.aiWatchRule?.watchRule?.anomalyResult || '{}'
  )
  const startTime = anomalyResult?.startTime
    ? dayjs(anomalyResult.startTime).format('YYYY-MM-DD HH:mm')
    : '-'
  const endTime = anomalyResult?.endTime
    ? dayjs(anomalyResult.endTime).format('YYYY-MM-DD HH:mm')
    : '-'
  return `${startTime} 至 ${endTime}`
})

const getAnomalyResult = (key: string) => {
  const anomalyResult = JSON.parse(
    props.aiWatchRule?.watchRule?.anomalyResult || '{}'
  )
  return anomalyResult[key]
}

const formatDecimal = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '--'

  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue.toFixed(4) : '--'
}

const applicationLoading = ref(false)
const application = async () => {
  const params = {
    watchRuleId: props.aiWatchRule.watchRule.id,
    normalRange: getAnomalyResult('normal_range'),
  }
  applicationLoading.value = true
  try {
    const { status } = await useAnomalyResultApi(params)
    if (status) {
      ElMessage.success('应用成功')
      eventbus.$emit('updateRuleList')
    }
  } finally {
    applicationLoading.value = false
  }
}

const backtrackLoading = ref(false)
const backtrack = async () => {
  try {
    backtrackLoading.value = true
    const typeId = props.aiWatchRule.watchRule.typeId
    const params = {
      satelliteId: props.aiWatchRule.watchRule.satelliteId,
      paramIds: [typeId],
      paramTypes: [1, 3],
      timeType: 0,
      // searchTimeRange: ['2025-08-04 00:00:00', '2025-08-05 00:00:00'],
      searchTimeRange: [
        getAnomalyResult('startTime'),
        getAnomalyResult('endTime'),
      ],
    }
    const { status, info } = await queryHistoryTelemetryApi(params)
    if (status) {
      const _info = Object.values(info)[0]
      if (!_info) {
        ElMessage.info('暂无数据')
        return
      }
      eventbus.$emit('backtrackDialog', {
        info: _info,
        row: cloneDeep(props.aiWatchRule.watchRule),
      })
    }
  } finally {
    backtrackLoading.value = false
  }
}
</script>

<style scoped lang="scss">
.ai-card {
  display: flex;
  gap: 12px;
  width: 100%;
  max-width: 800px;
  min-width: 500px;
  height: 188px;
  margin-top: 8px;
  padding: 12px;
  overflow: hidden;
  color: var(--text-primary);
  background:
    linear-gradient(135deg, rgba(39, 155, 216, 0.1), transparent 34%),
    var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 12px;
  box-shadow: 0 10px 24px rgb(0 0 0 / 8%);
}

.ai-card__visual {
  flex: 0 0 92px;
  display: flex;
}

.ai-card__icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  overflow: hidden;
  background: var(--primary-color-9);
  border: 1px solid var(--primary-color-8);
  border-radius: 10px;
}

.ai-card__image {
  z-index: 1;
  width: 58px;
}

.ai-card__content {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
}

.ai-card__header,
.ai-card__footer,
.ai-card__detail,
.ai-card__reason {
  display: flex;
  align-items: center;
  min-width: 0;
}

.ai-card__header {
  justify-content: space-between;
  gap: 12px;
}

.ai-card__title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ai-card__title {
  padding: 2px 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--primary-color);
  background: var(--primary-color-9);
  border: 1px solid var(--primary-color-8);
  border-radius: 999px;
}

.ai-card__subtitle {
  font-size: 12px;
  color: var(--text-regular);
}

.ai-card__time {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-regular);
}

.ai-card__metrics {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(76px, 0.75fr));
  gap: 8px;
}

.ai-card__metric {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
  padding: 3px 10px;
  background: var(--bg-page);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
}

.ai-card__label {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-regular);
}

.ai-card__label--detail {
  width: 32px;
  font-weight: 600;
  // color: var(--primary-color);
}

.ai-card__value,
.ai-card__detail-value,
.ai-card__reason-text {
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  color: var(--text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ai-card__value {
  font-weight: 600;
  color: var(--primary-color);
}

.ai-card__detail {
  gap: 10px;
  padding: 3px 8px;
  // background: var(--bg-page);
  border-radius: 4px;
  // border: 1px solid var(--border-dark);
}

.ai-card__detail-value {
  font-weight: 500;
  color: var(--text-primary);
}

.ai-card__footer {
  gap: 12px;
  margin-top: auto;
}

.ai-card__reason {
  flex: 1;
  gap: 10px;
  min-width: 0;
  padding: 3px 8px;
  // background: var(--bg-page);
  border-radius: 4px;
  // border: 1px solid var(--border-dark);
}

.ai-card__reason-text {
  flex: 1;
  color: var(--text-regular);
  text-align: left;
}

.ai-card__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.ai-card__actions :deep(button) {
  margin-left: 0 !important;
}
</style>
