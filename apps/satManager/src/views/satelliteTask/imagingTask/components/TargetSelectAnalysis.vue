<template>
  <div
    class="target-analysis"
    :class="{ 'target-analysis-collapse': isCollapse }"
    v-loading="loading"
    :element-loading-text="loadingText"
  >
    <div class="target-analysis-header">
      <!-- 取消折叠 -->
      <div class="collapse-button">
        <el-button size="large" type="info" @click="collapseTarget">
          <el-icon
            :class="{ 'rotate-180 transition-all duration-300': !isCollapse }"
            size="18"
          >
            <ArrowDown />
          </el-icon>
        </el-button>
      </div>
      <div class="header-label">
        <el-date-picker
          v-model="timeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          align="right"
        />
      </div>
      <SwitchButton
        :current-step="currentStep"
        first="目标选择"
        second="目标分析"
        @switch-step="switchStep"
      />
      <div class="right-header">
        <div v-if="currentStep === 2" class="result-tip">
          <div class="red-square"></div>
          <div class="result-tip-text">存在冲突任务</div>
          <div class="green-square"></div>
          <div class="result-tip-text">完成设置任务</div>
        </div>
        <el-button size="small" @click="saveResult">保存结果</el-button>
        <el-button size="small" @click="showTaskPlanningDialog">
          插入数传
        </el-button>
      </div>
    </div>
    <div class="target-analysis-body">
      <TargetSelectTable v-if="currentStep === 1" ref="targetSelectRef" />
      <TargetAnalysisTable v-if="currentStep === 2" ref="targetAnalysisRef" />
    </div>

    <!-- <TaskPlanningDialog ref="taskPlanningDialogRef" /> -->
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { ArrowDown } from '@element-plus/icons-vue'
import { kinks, rewind } from '@turf/turf'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { getRandomId } from '@monorepo/utils'

import { useImagingPlanningStore } from '@/store/modules/imagingPlanning'
import {
  calculatePolygonCoordinates,
  cartesianToDegrees,
} from '@/utils/cesiumUtil'
import eventbus from '@/utils/eventbus'
import { orekitApi } from '@/utils/generatedRequest'

import SwitchButton from './SwitchButton.vue'
import TargetAnalysisTable from './TargetAnalysisTable.vue'
import TargetSelectTable from './TargetSelectTable.vue'

// import TaskPlanningDialog from './TaskPlanningDialog.vue'

const appStore = useAppStore()
const imagingPlanningStore = useImagingPlanningStore()

const targetSelectRef = ref()
const targetAnalysisRef = ref()
const taskPlanningDialogRef = ref()

const currentStep = ref(1)
const timeRange = ref<Date[]>([])
const loading = ref(false)
const loadingText = ref('正在进行初步分析...')
const cacheTargetSelectCheckboxKeys = ref<string[]>([])

const isCollapse = computed(() => imagingPlanningStore.isCollapse)
const satellite = computed(() => appStore.satellite)
const featureList = computed(() => imagingPlanningStore.featureList)
const roughList = computed(() => imagingPlanningStore.roughList)

/**
 * 保存结果
 */
const saveResult = async () => {
  if (currentStep.value === 1) {
    // 步骤一的保存行为是进入详细分析
    ElMessage.info('目标分析功能待实现')
    // TODO: 实现分析逻辑
    // const flag = await analysisBatch()
    // if (!flag) return
    // imagingPlanningStore.setCurrentStep(2)
    // currentStep.value = 2
  } else {
    // 步骤二的保存行为是存入数据库
    ElMessage.info('保存结果功能待实现')
    // TODO: 实现保存逻辑
    // await saveResultBatch()
  }
}

/**
 * 步骤切换
 */
const switchStep = async (val: number) => {
  if (currentStep.value === val) return
  if (val === 1) {
    // 切到目标选择
    ElMessage.info('切换到目标选择')
    imagingPlanningStore.setCurrentStep(1)
  } else if (val === 2) {
    await changeToTargetAnalysis()
  }
}

const getGeoJson = (target: any) => {
  let positions: any[] = []
  if (target.type === 'point') {
    const { longitude, latitude } = cartesianToDegrees(target.positions)
    positions = calculatePolygonCoordinates(longitude, latitude, 10, true)
  } else {
    target.positions.forEach((cartesian3: any) => {
      const { longitude, latitude } = cartesianToDegrees(cartesian3)
      positions.push([longitude, latitude])
    })
  }
  const geoJson = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [positions],
    },
  }
  return geoJson
}
/**
 * 分析结果
 */
const analysisBatch = async () => {
  if (!satellite.value?.id) {
    ElMessage.error('请先选择卫星')
    return
  }
  const targetList = targetSelectRef.value?.getCheckboxRecords()
  if (targetList.length === 0) {
    ElMessage.error('请先选择目标')
    return
  }
  /* 校验分析时间 */
  if (!timeRange.value || timeRange.value.length !== 2) {
    ElMessage.error(`未选择规划时间！`)
    return
  }
  loadingText.value = '正在进行初步分析...'
  const params = targetList.map((target: any) => ({
    key: target.key,
    type: target.type,
    satelliteId: satellite.value?.id,
    target: getGeoJson(target),
    scheduledStartTime: dayjs(timeRange.value[0]).format('YYYY-MM-DD HH:mm:ss'),
    scheduledEndTime: dayjs(timeRange.value[1]).format('YYYY-MM-DD HH:mm:ss'),
  }))
  /* 判断多边形是否存在交叉点，存在的话直接返回 */
  const selfIntersectionIndexs = selfIntersections(params)
  if (selfIntersectionIndexs.length > 0) {
    ElMessage.error(
      `第${selfIntersectionIndexs.join(', ')}个图形存在交叉点，请修改之后继续分析`
    )
    return
  }
  /* 启用顺时针 */
  params.forEach((e: any) => {
    e.target = rewind(e.target, {
      reverse: false,
    })
    e.target = JSON.stringify(e.target)
  })
  loading.value = true
  const promise =
    await orekitApi.orekitControllerAnalyseAllYawAngleVisibilityBatch(params)
  if (!promise.data.status) {
    loading.value = false
    return
  }
  /* 成功结果处理 */
  const targetSatVisibleDetailMap: any = promise.data.info
  const roughList: any[] = [] // 初步分析结果
  for (let i = 0, len = targetList.length; i < len; i++) {
    const target = targetList[i]
    const visibleDetails = targetSatVisibleDetailMap?.[target.key]
    if (!visibleDetails) {
      continue
    }

    visibleDetails.forEach((visibleDetail: any, index: number) => {
      let cloneTarget: any = cloneDeep(target)
      cloneTarget.key = getRandomId()
      cloneTarget.targetKey = target.key
      cloneTarget.targetName = target.name
      cloneTarget.name = `${target.name}_结果${index + 1}`
      cloneTarget.visibleDetail = visibleDetail
      cloneTarget.taskType = '成像任务'
      roughList.push(cloneTarget)
    })
  }
  /* 精细分析 */
  loadingText.value = '正在进行精细分析...'
  await fineAnalysis(roughList)
  loading.value = false
  if (roughList.length === 0) {
    ElMessage.error('所有目标区域不可见！')
    return
  }
  imagingPlanningStore.setRoughList(roughList)
  ElMessage.success('分析完成！')
  /* 分析完成之后存储目标选择的keys，用于切回第一步时，回显checkbox */
  cacheTargetSelectCheckboxKeys.value = targetList.map((e: any) => e.key)
  return true
}

/**
 * 精细分析
 */
const fineAnalysis = async (roughList: any[]) => {
  for (let i = 0, len = roughList.length; i < len; i++) {
    let result = roughList[i]
    let promise = await analyseYawAngleRange(result)
    if (promise.data.status && promise.data.info) {
      const angle = (promise.data.info as any)[0] || ''
      result.lateralSwingAngleRange = angle
    }
  }
}

/**
 * 分析卫星侧摆角范围
 */
const analyseYawAngleRange = async (result: any) => {
  /* 生成 satelliteIdTleMap和satelliteIdYawAngleMap */
  /* 组装接口入参 */
  const scheduledStartTime = result.visibleDetail.startTime
  const scheduledEndTime = result.visibleDetail.endTime
  const geoJson = getGeoJson(result)
  /* 接口调用 */
  return await orekitApi.orekitControllerAnalyseYawAngleRange({
    satelliteId: satellite.value?.id || '',
    target: JSON.stringify(geoJson),
    scheduledStartTime: scheduledStartTime,
    scheduledEndTime: scheduledEndTime,
  })
}

/**
 * 判断多边形自身是否存在交叉点, 存在时，返回第几个图形
 */
const selfIntersections = (list: any[]) => {
  const indexs: number[] = []
  list.forEach((e: any, i: number) => {
    if (e.type === 'point') return false
    const flag = kinks(e.target)
    if (flag.features.length > 0) {
      indexs.push(i + 1)
      return true
    }
  })
  return indexs
}

const changeToTargetAnalysis = async () => {
  const flag = await analysisBatch()
  if (!flag) {
    return
  }
  currentStep.value = 2
  imagingPlanningStore.setCurrentStep(currentStep.value)
  paintRoughVisibleAreas()
}
/* 绘制区域 */
const paintRoughVisibleAreas = () => {
  nextTick(() => {
    if (currentStep.value === 1) return
    if (targetAnalysisRef.value) {
      targetAnalysisRef.value.setAllCheckboxRow(true)
      const keys = roughList.value.map((e: any) => e.key)
      eventbus.$emit('paintRoughVisibleAreas', keys)
    } else {
      setTimeout(() => {
        paintRoughVisibleAreas()
      }, 500)
    }
  })
}

const collapseTarget = () => {
  imagingPlanningStore.setIsCollapse(!isCollapse.value)
}

const showTaskPlanningDialog = () => {
  ElMessage.info('任务规划对话框待实现')
  // TODO: 显示任务规划对话框
  // taskPlanningDialogRef.value?.showDialog()
}
</script>

<style lang="scss" scoped>
.target-analysis {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  height: 300px;
  transition: all 0.3s;
  z-index: 9;

  &-header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    height: 48px;
    background-color: var(--fill-base);
    .collapse-button {
      position: absolute;
      margin-left: 50%;
      transform: translateX(-50%);
      top: -20px;
      .el-button {
        height: 20px;
        padding: 0 24px;
        margin: 0;
        border: none;
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;
        border-top-left-radius: 8px;
        border-top-right-radius: 8px;
        .svg-icon {
          position: relative;
          top: -2px;
          width: 11px !important;
          height: 6px !important;
        }
      }
    }

    .header-label {
      display: inline-flex;
      align-items: center;
      height: 100%;
    }
    .right-header {
      position: relative;
      display: flex;
      flex-wrap: nowrap;
      justify-content: flex-end;
      .result-tip {
        position: absolute;
        left: 0;
        bottom: -4px;
        transform: translateX(-100%);
        width: 210px;
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        .red-square {
          width: 10px;
          height: 10px;
          background: rgba($color: #ffa2a2, $alpha: 0.5) !important;
          margin-right: 5px;
        }
        .green-square {
          width: 10px;
          height: 10px;
          background: rgba($color: #8fbc8f, $alpha: 0.5) !important;
          margin-left: 10px;
          margin-right: 5px;
        }
        .result-tip-text {
          font-size: 12px;
          margin-right: 4px;
          color: #ccc;
        }
      }
      .el-button {
        padding: 6px 14px;
        border: none;
        .svg-icon {
          fill: #262627 !important;
          width: 20px !important;
          height: 20px !important;
        }
      }
    }
  }
  &-body {
    height: 252px;
    background-color: var(--fill-base);
    backdrop-filter: blur(8px);
    .placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--text-placeholder);
    }
  }
}
.target-analysis-collapse {
  height: 0;
  transition: all 0.3s;
}
.info-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  .info-item-title {
    margin-left: 6px;
  }
}
</style>
