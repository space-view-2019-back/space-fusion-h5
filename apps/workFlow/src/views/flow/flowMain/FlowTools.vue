<template>
  <!-- 透视功能切换 -->
  <div class="flow-tools-top-left">
    <div class="mb-2 text-sm">
      当前流程：
      <span class="!text-(--primary-color)">
        {{ workFlowStore.getConfig!.name }}
      </span>
    </div>
    <div style="position: relative">
      <el-select :model-value="perspectiveMode" @change="changeMode">
        <el-option :key="1" label="普通模式" :value="false" />
        <el-option :key="2" label="透视模式" :value="true" />
      </el-select>
    </div>
    <!-- 只有在主流程和关联流程时显示，关联节点时不显示 -->
    <el-checkbox-group
      v-if="
        ['flowMainData', 'flowChildData'].includes(workFlowStore.currentFlow)
      "
      disabled
      :model-value="workFlowStore.defaultConfig?.holidayCfg || []"
    >
      <el-checkbox :value="HolidayEnum.Holiday">节假日</el-checkbox>
      <el-checkbox :value="HolidayEnum.Weekend">周末</el-checkbox>
    </el-checkbox-group>
    <div class="flow-tools-top-left-description-list">
      <div>
        <span>自然日</span>
        <span class="description-underline">
          {{ workFlowStore.getFlowData?.dayCount ?? '/' }}
        </span>
        <span>天</span>
      </div>
      <div>
        <span>工作日</span>
        <span class="description-underline">
          {{ workFlowStore.getFlowData?.workCount ?? '/' }}
        </span>
        <span>天</span>
      </div>
      <div>
        <span>休息日</span>
        <span class="description-underline">
          {{ workFlowStore.getFlowData?.holidayCount ?? '/' }}
        </span>
        <span>天</span>
      </div>
    </div>
    <!-- 图标说明 -->
    <div class="flow-tools-top-left-description-list">
      <div class="!mt-8 font-bold !text-(--primary-color)">图标说明:</div>
      <div class="flex items-center gap-4">
        <svg-icon icon-class="link2" size="16" />
        <span>快速查看节点子流程图标</span>
      </div>
      <div class="flex items-center gap-4">
        <svg-icon icon-class="currentJoinNode" size="16" color="#0c419a" />
        <span>查看关联流程节点时，被当前父流程关联的节点</span>
      </div>
      <div class="flex items-center gap-4">
        <svg-icon icon-class="associated" size="16" />
        <span>当前节点被其它父节点关联</span>
      </div>
      <div class="flex items-center gap-4">
        <svg-icon icon-class="joinProcess" size="16" color="#0c419a" />
        <span>当前节点存在关联的流程</span>
      </div>
      <div class="flex items-center gap-4">
        <svg-icon icon-class="joinNode" size="16" />
        <span>当前节点存在关联的节点</span>
      </div>
    </div>
    <div class="flow-tools-top-left-description-list">
      <div class="!mt-8 font-bold !text-(--primary-color)">节点背景说明:</div>
      <div class="flex items-center gap-4">
        <div class="h-4 w-4 border border-[#6bc2fd] bg-[#ffffff]"></div>
        <span>未开始</span>
      </div>
      <div class="flex items-center gap-4">
        <div class="h-4 w-4 border border-[#6bc2fd] bg-[#6bc2fd]"></div>
        <span>已启动</span>
      </div>
      <div class="flex items-center gap-4">
        <div class="h-4 w-4 border border-[#6bc2fd] bg-[#97e2ac]"></div>
        <span>审核中</span>
      </div>
      <div class="flex items-center gap-4">
        <div class="h-4 w-4 border border-[#6bc2fd] bg-[#006755]"></div>
        <span>已完成</span>
      </div>
      <div class="flex items-center gap-4">
        <div class="h-4 w-4 border border-[#6bc2fd] bg-[#b33f2e]"></div>
        <span>已延迟/已驳回</span>
      </div>
    </div>
  </div>
  <div class="flow-tools-corner-buttons">
    <el-popover
      v-if="Boolean(defaultConfig)"
      :width="456"
      :show-arrow="false"
      placement="right-end"
    >
      <template #reference>
        <el-button :icon="Warning" @click="scrollToTop" />
      </template>
      <div class="flow-tools-icon-desc">
        <div class="title">说明</div>
        <div>
          <span class="square"></span>
          {{ defaultConfig?.squareDesc }}
        </div>
        <div>
          <span class="triangle"></span>
          {{ defaultConfig?.triangleDesc }}
        </div>
        <div class="star">
          <el-icon class="star-icon">
            <StarFilled />
          </el-icon>
          <p class="star-desc">{{ defaultConfig?.starDesc }}</p>
        </div>
      </div>
    </el-popover>
    <el-tooltip
      class="box-item"
      effect="light"
      content="返回"
      placement="right"
    >
      <el-button @click="handleBack" :loading="loading">
        <svg-icon icon-class="back" />
      </el-button>
    </el-tooltip>
    <!-- <el-tooltip
      class="box-item"
      effect="light"
      content="滚动到顶部"
      placement="left"
    >
      <el-button type="info" :icon="Top" @click="scrollToTop"></el-button>
    </el-tooltip> -->
    <el-tooltip
      class="box-item"
      effect="light"
      content="刷新流程"
      placement="right"
    >
      <el-button
        :icon="Refresh"
        @click="refreshProcess"
        :loading="refreshLoading"
        v-debounce
      />
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { Refresh, StarFilled, Top, Warning } from '@element-plus/icons-vue'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { getNodeListApi } from '@/api/node'
import { getProcessTimeApi } from '@/api/process'
import { HolidayEnum } from '@/api/process/types'
import { useAppStore, useWorkFlowStore } from '@/store'
import EventBus from '@/utils/eventbus'

import { useNodeUtil } from '../hooks/useNode'

const workFlowStore = useWorkFlowStore()
const appStore = useAppStore()

const perspectiveMode = computed(() => workFlowStore.perspectiveMode)
const changeMode = (mode: any) => {
  workFlowStore.setPerspectiveMode(mode)
}

const defaultConfig = computed(() => workFlowStore.getConfig)

const emit = defineEmits(['goFlowHome'])

onMounted(() => {
  EventBus.$on('goFlowHome', () => {
    emit('goFlowHome')
    workFlowStore.setInitState()
    workFlowStore.setStatusInfo('流程总览')
  })
})
onBeforeUnmount(() => {
  EventBus.$off('goFlowHome')
})

const loading = ref(false)
const handleBack = async () => {
  if (workFlowStore.currentFlow === 'flowMainData') {
    emit('goFlowHome')
    workFlowStore.setInitState()
    workFlowStore.setStatusInfo('流程总览')
  } else {
    // 返回到主流程，需要重新请求，更新流程最新时间
    loading.value = true
    workFlowStore.setCurrentFlow('flowMainData')
    const processId = workFlowStore.getConfig.id!
    try {
      const { status, info } = await getNodeListApi(processId)
      if (status) {
        workFlowStore.setFlowMainData(info)
        const { getCardAndBranchByCardId } = useNodeUtil()
        if (workFlowStore.currentNode!.id) {
          const { card } = getCardAndBranchByCardId(
            workFlowStore.flowMainData.nodeList,
            workFlowStore.currentNode!.id
          )
          EventBus.$emit('showDrawer', card)
        }
        workFlowStore.setStatusInfo(defaultConfig.value.name)
        await setProcessInfo(processId)
      }
    } finally {
      loading.value = false
    }
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

const scrollToTop = () => {
  const targetElement = document.querySelector(`.flow-container`)
  targetElement?.scrollIntoView({ behavior: 'smooth', inline: 'start' })
}

/**
 * 刷新流程
 */
const refreshLoading = ref(false)
const refreshProcess = async () => {
  refreshLoading.value = true
  try {
    let processId = ''
    let node: boolean | undefined = void 0
    let canSort = true
    if (workFlowStore.currentFlow === 'FlowNodeData') {
      canSort = false
      if (workFlowStore.currentJoinNodeId) {
        // 值存在时，是点击节点过去的
        processId = workFlowStore.currentJoinNodeId
        node = true
      } else {
        // 值不存在时，是点击‘关联流程节点’过去的，流程id从workFlowStore.defaultChildConfig.id获取
        processId = workFlowStore.defaultChildConfig!.id!
      }
    } else {
      canSort = true
      processId = workFlowStore.getConfig.id!
    }
    const { status, info } = await getNodeListApi(processId, node)
    if (status) {
      // node为true时，不初始化排序,
      workFlowStore.setFlowMainData(info, canSort)
      if (node) {
        // 此时processId为节点id
        if (info && info.length > 0) {
          const tempProcessId = info[0].processId
          await setProcessInfo(tempProcessId)
        }
      } else {
        await setProcessInfo(processId)
      }
      ElMessage.success('流程刷新成功')
    }
  } finally {
    refreshLoading.value = false
  }
}
</script>
<style lang="scss">
.flow-tools {
  &-top-left {
    position: absolute;
    top: 20px;
    left: 20px;
    z-index: 9;
    width: 240px;

    .el-checkbox-group {
      margin-top: 8px;
    }

    .flow-tools-top-left-description-list {
      & > div {
        display: flex;
        align-items: center;
        margin-top: 4px;
        font-size: 14px;
        color: var(--text-regular);
        .description-underline {
          color: var(--primary-color);
          margin: 0 4px;
          min-width: 32px;
          text-align: center;
          border-bottom: 1px solid var(--text-regular);
        }
      }
    }
  }

  &-icon-desc {
    .title {
      width: 100%;
      padding-bottom: 4px !important;
      margin-top: 0;
      font-size: 14px;
      line-height: 26px;
      border-bottom: 1px solid var(--border-lighter);
    }

    & > div {
      margin-top: 12px;
      font-size: 12px;
      color: var(--text-regular);

      .square {
        display: inline-block;
        width: 12px;
        height: 12px;
        margin-right: 16px;
        background-color: var(--text-regular);
      }

      .triangle {
        position: relative;
        bottom: 14px;
        width: 0;
        height: 0;
        margin-right: 16px;
        border: 7px solid transparent;
        border-bottom: 14px solid var(--text-regular);
      }
    }

    .star {
      position: relative;

      .el-icon {
        position: absolute;
        top: -1px;
        left: -1px;
        margin-right: 14px;
        font-size: 18px;
      }

      .star-desc {
        // 文字首行增加缩进
        text-indent: 30px !important;
      }
    }
  }

  /* 返回到模板页面 */
  &-corner-buttons {
    position: absolute;
    left: 20px;
    bottom: 80px;
    z-index: 999;
    display: inline-flex;
    flex-direction: column;
    align-items: center;

    .el-button {
      height: 36px;
      width: 36px;
      padding: 0px;
      margin: 0;

      // 排除第一个button
      &:not(:first-child) {
        margin-top: 4px;
      }
    }
  }
}
</style>
