<template>
  <div
    class="mt-2 h-[188px] max-w-[800px] min-w-[500px] rounded-lg bg-(--bg-page) p-2"
  >
    <div class="flex h-full w-full gap-4 rounded-lg bg-(--fill-dark) p-2">
      <!-- 左侧图片 -->
      <div
        class="flex h-full w-[75px] items-center justify-center rounded-lg bg-(--warning-color-9)"
      >
        <img class="w-[62px]" :src="chatbot" alt="" />
      </div>
      <!-- 右侧 -->
      <div class="flex h-full flex-1 flex-col gap-1 overflow-auto">
        <!-- 第一行 -->
        <div class="flex w-full items-center justify-between">
          <span class="font-bold text-(--warning-color)">AI推荐</span>
          <span class="text-(--text-regular)">
            {{ aiWatchRule.watchRule.anomalyResultTime }}
          </span>
        </div>
        <!-- 第二行 -->
        <div class="flex w-full items-center justify-between gap-2">
          <div class="flex flex-1 items-center justify-between">
            <span class="text-(--text-primary)">算法：</span>
            <div
              class="rounded border border-(--primary-color-8) bg-(--primary-color-9) px-3 py-1 text-xs whitespace-nowrap text-(--primary-color)"
            >
              {{ getAnomalyResult('normal_range')?.algorithm_name || '--' }}
            </div>
          </div>
          <div class="flex flex-1 items-center justify-between">
            <span class="text-(--text-primary)">点数：</span>
            <div
              class="rounded border border-(--primary-color-8) bg-(--primary-color-9) px-3 py-1 text-xs whitespace-nowrap text-(--primary-color)"
            >
              {{ getAnomalyResult('normal_range')?.data_points_count || '--' }}
            </div>
          </div>
        </div>
        <!-- 第三行 -->
        <div class="flex w-full items-center justify-between gap-2">
          <div class="flex flex-1 items-center justify-between">
            <span class="text-(--text-primary)">下界：</span>
            <div
              class="rounded border border-(--primary-color-8) bg-(--primary-color-9) px-3 py-1 text-xs whitespace-nowrap text-(--primary-color)"
            >
              {{ getAnomalyResult('normal_range')?.lower_bound || '--' }}
            </div>
          </div>
          <div class="flex flex-1 items-center justify-between">
            <span class="text-(--text-primary)">上界：</span>
            <div
              class="rounded border border-(--primary-color-8) bg-(--primary-color-9) px-3 py-1 text-xs whitespace-nowrap text-(--primary-color)"
            >
              {{ getAnomalyResult('normal_range')?.upper_bound || '--' }}
            </div>
          </div>
        </div>
        <!-- 第四行 -->
        <div class="flex w-full items-center justify-between">
          <span class="text-(--text-primary)">时段：</span>
          <span>{{ getDuration }}</span>
        </div>
        <!-- 第五行 -->
        <div class="flex w-full items-center justify-between">
          <span class="text-(--text-primary)">描述：</span>
          <div
            class="ml-3 max-w-[400px] truncate overflow-hidden"
            v-tippy="getAnomalyResult('recommendation')?.reason || '--'"
          >
            {{ getAnomalyResult('recommendation')?.reason || '--' }}
          </div>
        </div>
        <!-- 第六行 -->
        <div class="mt-auto flex w-full items-center justify-between">
          <span class="text-(--text-primary)">操作：</span>
          <div class="flex flex-1 items-center justify-end">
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
