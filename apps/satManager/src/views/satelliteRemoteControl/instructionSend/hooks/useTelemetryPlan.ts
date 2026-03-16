import { useAppStore } from '@common/store'
import eventbus from '@common/utils/eventbus'
import { useInstructionSendStore } from '@satManager/store/modules/InstructionSend'
import {
  taskPlanApi,
  telemetryPlanApi,
} from '@satManager/utils/generatedRequest'
import dayjs from 'dayjs'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic/models/query-telemetry-plan-vo'

export const useTelemetryPlan = () => {
  const app = useAppStore()
  const instructionSendStore = useInstructionSendStore()
  const satellite = computed(() => app.satellite)

  const planList = ref<any[]>([])
  let timer: any = null

  const fetchPlanList = async () => {
    try {
      const { data } = await taskPlanApi.taskPlanControllerListPage({
        satelliteIds: [app.satellite?.id || ''],
        missionType: QueryTelemetryPlanVOMissionTypeEnum.TELEMETRY_PLAN,
        startTime: dayjs().add(-15, 'day').format('YYYY-MM-DD HH:mm:ss'),
        endTime: dayjs().add(15, 'day').format('YYYY-MM-DD HH:mm:ss'),
        page: {
          size: '100',
          current: '1',
        },
      })

      if (data.status) {
        planList.value = (data.info as any)?.records || []
      }
    } catch (error) {
      console.error('获取圈次列表失败', error)
      ElMessage.error('获取圈次列表失败')
    }
  }

  const getCurrentPlan = async () => {
    if (!satellite.value?.id) {
      instructionSendStore.setCurrentPlan(null)
      return
    }

    try {
      const { data } =
        await telemetryPlanApi.telemetryPlanControllerGetLastTelemetryPlan({
          satelliteId: satellite.value.id,
        })

      if (data.status && data.info) {
        await fetchPlanList()
        const currentPlan = planList.value.find(
          (item) => item.id == data.info?.id
        )

        // 未过境则每分钟请求一次
        if (!data.info.actualEndTime) {
          setTimeout(() => {
            getCurrentPlan()
          }, 1000 * 60)
        }

        instructionSendStore.setCurrentPlan(currentPlan)
        if (data.info.scheduledEndTime) {
          clearTimeout(timer)
          timer = null
        }
      } else {
        ElMessage.warning('当前卫星近期无过境圈次！')
        instructionSendStore.setCurrentPlan(null)
      }
    } catch (error) {
      console.error('获取圈次失败:', error)
      instructionSendStore.setCurrentPlan(null)
    }
  }

  const handlePlanSelected = (plan: any) => {
    console.log(plan, 'plan')
    instructionSendStore.setCurrentPlan(plan)
  }

  watch(
    () => satellite.value?.id,
    () => {
      getCurrentPlan()
    }
  )

  // 遥测入境提醒
  eventbus.$on('onTelemetryReceiveStart', () => {
    setTimeout(() => {
      getCurrentPlan()
    }, 2000)
  })

  onMounted(() => {
    timer = setTimeout(() => {
      getCurrentPlan()
    }, 1000)
  })

  onBeforeUnmount(() => {
    instructionSendStore.setCurrentPlan(null)
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    eventbus.$off('onTelemetryReceiveStart')
  })

  return {
    planList,
    getCurrentPlan,
    handlePlanSelected,
  }
}
