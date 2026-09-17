<template>
  <div class="transit-information-detail">
    <TitleBox
      iconUrl="transit3"
      titleCn="过境圈次信息"
      titleEn="Satellite list of Constellation"
    />
    <div class="providerAndDutystaff">
      <!-- 状态表格 -->
      <vxe-grid ref="vxeGridRef" v-bind="gridOptions">
        <!-- 使用类型 -->
        <template #type="{ row }">
          <span class="use-type-tag">
            {{ typeOptions.find((e) => e.id === row.type)?.name || '-' }}
          </span>
        </template>
        <template #satellite="{ row }">
          <div
            class="satellite-cell"
            :class="{ 'is-abnormal': !row.tcpConfigs[0]?.receive }"
          >
            <span class="satellite-cell__dot"></span>
            <span class="satellite-cell__name">
              {{ row.tcpConfigs[0]?.satelliteName || '暂无卫星' }}
            </span>
          </div>
        </template>
        <template #isConnect="{ row }">
          <div class="connect-status" :class="{ close: !row.connect }">
            <span class="active-status"></span>
            <span>{{ row.connect ? '已连接' : '未连接' }}</span>
          </div>
        </template>
      </vxe-grid>
      <!-- 值班人员 -->
      <DutyStaffInTransit
        :caretakerUser="currentPlan ? currentPlan.caretakerUser : null"
      />
    </div>
    <!-- 当前圈次过境进度 -->
    <transit-information
      v-if="currentPlan"
      :transitDetails="currentPlan as any"
      showTime
    />
    <RealTimeFrame
      :plan="currentPlan"
      :yAxisMaxFactor="7"
      :satelliteId="currentPlan?.satelliteId"
      class="real-time-frame"
    />
    <div class="alarm-instruction_queue">
      <div id="alarm-instruction_queue-alarm">
        <div class="alarm-instruction_queue-title">报警</div>
        <div class="scroll-container">
          <div
            id="alarm-scroll-content"
            @mouseover="isAutoFocus = false"
            @mouseout="isAutoFocus = true"
            v-if="currentPlan && keyInformations.length > 0"
          >
            <message-box
              v-for="(item, index) in keyInformations"
              :key="index"
              :keyInformation="item"
              :renderedHtml="renderedHtmlMap[index]"
              :class="{
                'last-one': index === keyInformations.length - 1,
              }"
            />
          </div>
          <div v-else class="flex h-full items-center justify-center">
            <div class="text-center">
              <p class="text-xs text-(--vxe-ui-input-placeholder-color)">
                暂无数据...
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="scroll-queue-container">
        <SendTimeline class="w-full" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CircleCheck, CircleClose } from '@element-plus/icons-vue'
import SendTimeline from '@satManager/views/satelliteRemoteControl/instructionSend/components/SendTimeline.vue'
import dayjs from 'dayjs'
import type { VxeGridInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { getRandomId, sleep } from '@monorepo/utils'

import { useInstructionSendStore } from '@/store/modules/InstructionSend'
import eventbus from '@/utils/eventbus'
import { dingApi, tcpServiceApi } from '@/utils/generatedRequest'

import { useMarkdownRenderer } from '../../hooks/useMarkdownRenderer'
import MessageBox from '../MessageBox.vue'
import RealTimeFrame from '../RealTimeFrame.vue'
import TitleBox from '../TitleBox.vue'
import TransitInformation from '../TransitInformation.vue'
import DutyStaffInTransit from './DutyStaffInTransit.vue'

interface Satellite {
  cnName: string
}

interface CurrentPlan {
  satelliteId?: string
  satellite?: Satellite
  scheduledStartTime?: string
  scheduledEndTime?: string
  caretakerUser?: any
  [key: string]: any
}

interface TypeOption {
  id: number
  name: string
}

const instructionSendStore = useInstructionSendStore()
const route = useRoute()

const isExit = ref(false)
const isAutoFocus = ref(true)
const currentPlan = ref<CurrentPlan | null>(null)
const keyInformations = ref<any[]>([])
const messageId = ref('')

const { renderedHtmlMap } = useMarkdownRenderer(keyInformations)

const gridOptions = ref<any>({
  class: 'table-provider',
  showOverflow: false,
  border: 'none',
  align: 'center',
  height: '100%',
  data: [],
  loading: false,
  columns: [
    { field: 'providerName', title: '供应商', className: 'white-front' },
    {
      field: 'type',
      title: '使用类型',
      slots: { default: 'type' },
      className: 'white-front',
    },
    {
      title: '卫星',
      width: 142,
      slots: { default: 'satellite' },
    },
    // {
    //   field: 'isReceive',
    //   title: '传输状态',
    //   width: 78,
    //   slots: { default: 'isReceive' },
    // },
    {
      field: 'isConnect',
      title: '连接状态',
      width: 110,
      slots: { default: 'isConnect' },
    },
  ],
})

/* 使用类型枚举 */
const typeOptions: TypeOption[] = [
  {
    id: 1,
    name: '遥测帧接收',
  },
  {
    id: 2,
    name: '指令发送',
  },
  {
    id: 3,
    name: '实时数传接收',
  },
]

// TODO: insQueueList 未定义，需要查找来源或移除相关逻辑
// const getAlarmList = computed(() => {
//   const satelliteName = currentPlan.value?.satellite?.cnName
//   if (satelliteName) {
//     return insQueueList.value.filter((e) => e.label.includes(satelliteName))
//   } else {
//     return insQueueList.value
//   }
// })

/**
 * 获取授权卫星列表
 */
const getListTcpServer = async () => {
  while (!isExit.value) {
    const satelliteId = currentPlan.value?.satelliteId || ''
    if (!satelliteId) {
      gridOptions.value.data = []
      gridOptions.value.loading = false
      await sleep(1000 * 1)
      continue
    }
    // TODO: 需要查找 TcpServerModel.listTcpServer 的替代方案
    const promise = await tcpServiceApi.tcpServiceControllerList({
      satelliteId,
    })
    if (promise?.data?.status) {
      gridOptions.value.data = promise.data.info
    }
    gridOptions.value.loading = false
    await sleep(1000 * 1)
  }
}

const startAutoFocusOnBottom = async () => {
  while (!isExit.value) {
    if (isAutoFocus.value) {
      const target = document.querySelector('#alarm-scroll-content .last-one')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    await sleep(1000 * 5)
  }
}

/**
 * 获取卫星汇总信息
 */
const startAutoGetUserMessage = async () => {
  const currentMessageId = getRandomId()
  messageId.value = currentMessageId
  while (!isExit.value && messageId.value === currentMessageId) {
    if (!currentPlan.value) {
      await sleep(1000 * 3)
      continue
    }
    if (currentPlan.value?.satelliteId) {
      const promise = await dingApi.dingControllerMessageList({
        satelliteIds: [currentPlan.value.satelliteId],
        menuId: route.meta.id,
      } as any)
      if (promise?.data?.status) {
        keyInformations.value = promise.data.info || []
      }
    }
    await sleep(1000 * 3)
  }
}

/**
 * 根据当前时间获取前后5分钟的时间
 */
const getTimeRange = (insertTime: string): [string, string] => {
  const startDateFormat = dayjs(insertTime)
    .subtract(5, 'minute')
    .format('YYYY-MM-DD HH:mm:ss')
  const endDateFormat = dayjs(insertTime)
    .add(5, 'minute')
    .format('YYYY-MM-DD HH:mm:ss')
  return [startDateFormat, endDateFormat]
}

onMounted(() => {
  getListTcpServer()
  eventbus.$on('setSelectedSatellite', (plan: CurrentPlan) => {
    if (plan && plan.satelliteId !== currentPlan.value?.satelliteId) {
      gridOptions.value.loading = true
    }
    currentPlan.value = plan // 注意可能为null
    instructionSendStore.setCurrentPlan(plan)
    if (!plan) {
      gridOptions.value.data = []
      gridOptions.value.loading = false
      keyInformations.value = []
    }
    startAutoGetUserMessage()
  })
  startAutoFocusOnBottom()
})

onBeforeUnmount(() => {
  isExit.value = true
  eventbus.$off('setSelectedSatellite')
})
</script>

<style lang="scss" scoped>
.transit-information-detail {
  display: flex;
  flex-direction: column;
  width: 766px;
  :deep(.title-box) {
    height: 37px;
    padding-top: 0;
    .title-box-content {
      margin-left: 0;
      .svg-icon {
        width: 24px !important;
        height: 24px !important;
        padding: 0px;
        border-radius: 0;
        background: none;
      }
      .title-cn {
        left: 24px;
        top: -7px;
      }
      .title-en {
        left: 24px;
        top: 14px;
      }
    }
  }

  // 值班人
  .providerAndDutystaff {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 150px;
    padding: 4px 0;
    // table
    .vxe-grid {
      width: 490px;
      overflow: hidden;
      border: 1px solid rgba($color: #60f1ec, $alpha: 0.18);
      border-radius: 8px;
      background:
        linear-gradient(
          180deg,
          rgba($color: #60f1ec, $alpha: 0.08) 0%,
          rgba($color: #ffffff, $alpha: 0.03) 44%,
          rgba($color: #000000, $alpha: 0.12) 100%
        ),
        rgba($color: #1b1b1b, $alpha: 0.48);
      box-shadow: inset 0 0 20px rgba($color: #60f1ec, $alpha: 0.08);
      :deep(.vxe-table--header-wrapper) {
        background-color: transparent !important;
        .vxe-header--row {
          color: rgba($color: #ffffff, $alpha: 0.82);
          font-size: 13px;
          font-weight: 500 !important;
          background: rgba($color: #60f1ec, $alpha: 0.08) !important;
        }
        .vxe-table--header-border-line {
          display: block;
          border-color: rgba($color: #60f1ec, $alpha: 0.22);
        }
      }
      :deep(.vxe-table--render-wrapper) {
        background-color: transparent !important;
        .vxe-table--layout-wrapper {
          background-color: transparent !important;
        }
        .vxe-table--main-wrapper {
          background-color: transparent !important;
        }
      }
      :deep(.vxe-table--body-wrapper) {
        background-color: transparent !important;
        .vxe-table--body {
          background-color: transparent !important;
          .vxe-body--row {
            font-size: 12px;
            color: rgba($color: #ffffff, $alpha: 0.9);
            background-color: transparent !important;
            transition: background-color 0.2s;
            &:nth-child(2n) {
              background-color: rgba($color: #ffffff, $alpha: 0.035) !important;
            }
            &:hover {
              background-color: rgba($color: #60f1ec, $alpha: 0.1) !important;
            }
            .vxe-cell {
              padding: 0 8px;
            }
          }
        }
      }
      :deep(.vxe-table--border-line) {
        border-color: rgba($color: #60f1ec, $alpha: 0.16);
      }
      :deep(.vxe-table--render-default) {
        color: #a1a1a1;
      }
      .use-type-tag,
      .satellite-cell,
      .connect-status {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 24px;
        border-radius: 999px;
      }
      .use-type-tag {
        max-width: 100%;
        padding: 0 10px;
        border: 1px solid rgba($color: #ffffff, $alpha: 0.12);
        background: rgba($color: #ffffff, $alpha: 0.06);
        color: rgba($color: #ffffff, $alpha: 0.86);
        font-size: 12px;
        white-space: nowrap;
      }
      .satellite-cell {
        max-width: 128px;
        padding: 0 8px;
        border: 1px solid rgba($color: #60f1ec, $alpha: 0.28);
        background: rgba($color: #60f1ec, $alpha: 0.1);
        color: #e8ffff;
        gap: 6px;
        &.is-abnormal {
          border-color: rgba($color: #ff6868, $alpha: 0.28);
          background: rgba($color: #f53636, $alpha: 0.1);
          color: #ffecec;
          .satellite-cell__dot {
            background: #ff6868;
            box-shadow: 0 0 8px rgba($color: #ff6868, $alpha: 0.8);
          }
        }
      }
      .satellite-cell__dot {
        flex: 0 0 auto;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #60f1ec;
        box-shadow: 0 0 8px rgba($color: #60f1ec, $alpha: 0.8);
      }
      .satellite-cell__name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .satellite-cell__icon {
        flex: 0 0 auto;
      }
      .connect-status {
        gap: 6px;
        color: #60f1ec;
        font-size: 12px;
        .active-status {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #60f1ec;
          box-shadow:
            0 0 0 3px rgba($color: #60f1ec, $alpha: 0.12),
            0 0 10px rgba($color: #60f1ec, $alpha: 0.85);
        }
      }
      .close {
        color: #ff6868;
        .active-status {
          background: #ff6868;
          box-shadow:
            0 0 0 3px rgba($color: #f53636, $alpha: 0.12),
            0 0 10px rgba($color: #ff6868, $alpha: 0.8);
        }
      }
    }

    :deep(.vxe-table--scroll-y-top-corner) {
      display: none !important;
    }

    :deep(.vxe-table--layout-wrapper) {
      position: relative;
    }

    :deep(.vxe-table--scroll-y-virtual) {
      position: absolute;
      right: 0;
    }
  }
  .real-time-frame {
    width: 100%;
    height: 200px;
    margin-top: 16px;
  }
  .alarm-instruction_queue {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    flex: 1;
    overflow: hidden;
    margin-top: 16px;
    &-title {
      font-size: 12px;
      height: 16px;
      line-height: 16px;
      color: #fff;
    }
    .scroll-queue-container {
      width: 358px;
      flex: 1;
      :deep(.send-timeline-container) {
        background: transparent !important;
      }
    }
    #alarm-instruction_queue-alarm {
      width: 284px;
      padding: 8px 8px 0;
      .scroll-container {
        height: calc(100% - 16px - 8px);
        margin: 8px 4px 0;
        overflow: auto;
      }
      :deep(.message-box) {
        margin: 0 0 12px !important;
        .time {
          margin-top: 6px;
        }
        &.last-one {
          margin-bottom: 48px !important;
          &::before {
            display: none !important;
          }
        }
      }
    }
  }
}
</style>

<style lang="scss">
.table-provider {
  .vxe-table--body-wrapper {
    scrollbar-width: 0 !important;
    &::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  }
}
</style>
