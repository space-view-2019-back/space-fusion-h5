<template>
  <div
    class="header-container"
    :class="{ 'header-container-larger': !isShowKeyInformations }"
  >
    <div class="header-container-left">
      <img :src="logoUrl" class="qxsj-logo" @click="goHome" alt="" />
      <div class="info-item" @click.stop="toggleSatellitePanel">
        <svg-icon icon-class="station" />
        <span class="info-item-title">卫星 {{ getSatelliteRatio }}</span>
        <!-- 隐藏的级联选择器，用于触发下拉面板 -->
        <el-cascader
          ref="satelliteCascaderRef"
          v-model="satelliteSelect"
          :props="{
            multiple: true,
          }"
          :options="satelliteoptions"
          collapse-tags
          :max-collapse-tags="10"
          :show-all-levels="false"
          arrow-visible="false"
          clearable
          @change="changeSatellite"
          @visible-change="handleSatelliteVisibleChange"
          class="satellite-cascader-hidden"
          :popper-class="'satellite-cascader-popper'"
        />
      </div>

      <div class="info-item" @click.stop="toggleStationPanel">
        <svg-icon icon-class="station" />
        <span class="info-item-title">地面站 {{ getRatio }}</span>
        <el-cascader
          ref="stationCascaderRef"
          v-model="stationSelect"
          :props="{
            multiple: true,
            value: 'id',
            label: 'name',
            children: 'stationList',
          }"
          :options="stationOptions"
          collapse-tags
          :max-collapse-tags="10"
          :show-all-levels="false"
          clearable
          @change="changeStation"
          @visible-change="handleStationVisibleChange"
          class="station-cascader-hidden"
          :popper-class="'station-cascader-popper'"
        />
      </div>

      <div
        class="info-item no-word-select"
        :class="{
          'info-item-active': isShowKeyInformations,
          '--disabled-item': showTransitInformation,
        }"
        @click="setKeyInformations"
      >
        <svg-icon icon-class="menu" />
        <span class="info-item-title">关键信息</span>
      </div>
      <div
        class="info-item no-word-select"
        @click="openTransitDialog"
        :class="{ 'info-item-active': showTransitInformation }"
      >
        <svg-icon icon-class="center" />
        <span class="info-item-title">运控中心</span>
      </div>
    </div>
    <div class="header-container-right">
      <div class="header-select" v-show="satellite && !showTransitInformation">
        <!-- <svg-icon icon="satellite" /> -->
        <div class="header-select-satellite">{{ satellite?.label }}</div>
        <span class="link-status" v-if="currentSatelliteId">已连接</span>
      </div>

      <div class="time">{{ date.timeStr }}</div>
      <div class="date">
        <div class="year">{{ date.dateStr.slice(0, 5) }}</div>
        <div class="mmdd">{{ date.dateStr.slice(5) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue'

import { useRouter } from 'vue-router'

import { FormItem } from '@monorepo/ui'

import { BStation, ScreenProviderVo } from '@/api/generated/sat-basic'
import logoUrl from '@/assets/images/logo.png'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { stationApi } from '@/utils/generatedRequest'

const router = useRouter()
const monitorCenterStore = useMonitorCenterStore()

const appStore = useAppStore()
const date = ref({
  dateStr: '',
  timeStr: '',
})
const currentSatelliteId = ref<number | null>(null)
const satelliteSelect = ref<any[]>([])
const satelliteoptions = computed(() => appStore.satelliteGroupCascader || [])
const stationSelect = ref<any[]>([])
const stationOptions = ref<ScreenProviderVo[]>([])
const idStationMaps = shallowRef<Record<string, BStation>>({})
const selectAllSatellite = ref(false)
const satelliteCascaderRef = ref()
const showSatellitePanel = ref(false)
const stationCascaderRef = ref()
const showStationPanel = ref(false)

const satellite = computed(() => monitorCenterStore.satellite)
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const getSatelliteRatio = computed(() => {
  const num1 = satelliteSelect.value.length
  const num2 = getAllLeafCount(satelliteoptions.value, 'children')
  return `${num1}/${num2}`
})

const getRatio = computed(() => {
  const num1 = stationSelect.value.length
  const num2 = getAllLeafCount(stationOptions.value, 'stationList')
  return `${num1}/${num2}`
})

// 获取所有叶子节点数量
const getAllLeafCount = (
  options: any[],
  childrenKey: string = 'children'
): number => {
  function traverse(node: any): number {
    if (!node[childrenKey] || node[childrenKey].length === 0) {
      return 1
    }
    return node[childrenKey].reduce(
      (sum: number, child: any) => sum + traverse(child),
      0
    )
  }
  return options.reduce((sum: number, option: any) => sum + traverse(option), 0)
}

// 获取所有卫星选项的路径数组（用于全选）
const getAllSatellitePaths = (options: any[]): any[] => {
  const paths: any[] = []
  options.forEach((parent) => {
    if (parent.children && parent.children.length > 0) {
      parent.children.forEach((child: any) => {
        paths.push([parent.value, child.value])
      })
    }
  })
  return paths
}

// 全选/反选卫星
const changeSelectAllSatellite = (checked: boolean) => {
  if (checked) {
    // 全选：获取所有卫星路径
    const allPaths = getAllSatellitePaths(satelliteoptions.value)
    satelliteSelect.value = allPaths
    changeSatellite(allPaths)
  } else {
    // 反选：清空选择
    satelliteSelect.value = []
    changeSatellite([])
  }
}

// 获取所有地面站
const getAllStation = async () => {
  try {
    const res = await stationApi.stationControllerSelectList({})
    if (res.data.status) {
      stationOptions.value = res.data.info || []
      const idStationMapsTemp: Record<string, any> = {}
      stationOptions.value.forEach((e) => {
        e.stationList?.forEach((item) => {
          item.id && (idStationMapsTemp[item.id] = item)
        })
      })
      idStationMaps.value = idStationMapsTemp
    }
  } catch (error) {
    console.error(error)
  }
}

// 选择基站
const changeStation = (e: any[]) => {
  const stationIdList = e.map((e) => e[e.length - 1])
  const stationList = stationIdList.map((id) => idStationMaps.value[id])
  eventbus.$emit('stationSelectChange', stationList)
}

const changeSatellite = (e: any[]) => {
  const satelliteIdList = e.map((e) => e[e.length - 1])
  monitorCenterStore.setSatelliteIds(satelliteIdList)
  eventbus.$emit('satelliteSelectChange', satelliteIdList)
}

// 更新全选状态
const updateSelectAllStatus = () => {
  const allPaths = getAllSatellitePaths(satelliteoptions.value)
  const selectedCount = satelliteSelect.value.length
  const totalCount = allPaths.length
  selectAllSatellite.value = totalCount > 0 && selectedCount === totalCount
}

// 跳转到首页
const goHome = () => {
  router.push('/')
}

// 设置关键信息显隐
const setKeyInformations = () => {
  if (showTransitInformation.value) return
  monitorCenterStore.setIsShowKeyInformations(!isShowKeyInformations.value)
}

// 打开过境信息dialog
const openTransitDialog = () => {
  monitorCenterStore.setShowTransitInformation(!showTransitInformation.value)
  if (!showTransitInformation.value) {
    eventbus.$emit('onInstructionSendWSMessage')
  }
}

// 切换卫星选择面板
const toggleSatellitePanel = () => {
  showSatellitePanel.value = !showSatellitePanel.value
  if (showSatellitePanel.value) {
    // 当面板显示时，同时显示级联选择器的下拉面板
    nextTick(() => {
      if (satelliteCascaderRef.value) {
        satelliteCascaderRef.value.togglePopperVisible(true)
      }
    })
  }
}

// 处理级联选择器可见性变化
const handleSatelliteVisibleChange = (visible: boolean) => {
  if (!visible) {
    showSatellitePanel.value = false
  }
}

// 切换地面站选择面板
const toggleStationPanel = () => {
  showStationPanel.value = !showStationPanel.value
  if (showStationPanel.value) {
    nextTick(() => {
      if (stationCascaderRef.value) {
        stationCascaderRef.value.togglePopperVisible(true)
      }
    })
  }
}

// 处理地面站级联选择器可见性变化
const handleStationVisibleChange = (visible: boolean) => {
  if (!visible) {
    showStationPanel.value = false
  }
}

// 更新时间
const updateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')

  date.value.dateStr = `${year}年${month}月${day}日`
  date.value.timeStr = `${hours}:${minutes}:${seconds}`
}

// 监听卫星选项变化，默认全选
watch(
  satelliteoptions,
  (newOptions) => {
    if (newOptions && newOptions.length > 0) {
      // 延迟执行，确保级联选择器已初始化
      setTimeout(() => {
        const allPaths = getAllSatellitePaths(newOptions)
        if (allPaths.length > 0 && satelliteSelect.value.length === 0) {
          satelliteSelect.value = allPaths
          changeSatellite(allPaths)
        }
      }, 100)
    }
  },
  { immediate: true, deep: true }
)

// 监听选择变化，同步全选状态
watch(satelliteSelect, () => {
  updateSelectAllStatus()
})

onMounted(() => {
  getAllStation()
  const timer = setInterval(() => {
    updateTime()
  }, 1000)

  // 清理定时器
  return () => {
    clearInterval(timer)
  }
})
</script>

<style lang="scss" scoped>
$color-gray: #b6b8bd;
.header-container {
  position: absolute;
  top: 0px;
  width: 100%;
  height: 72px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 9;
  padding: 0 20px;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  font-family: 'Open Sans';

  &-left {
    min-width: 720px;
    height: 100%;
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    img {
      height: 43px;
      margin-right: 68px;
      cursor: pointer;
    }
    .info-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 32px;
      height: 28px;
      flex-wrap: nowrap;
      color: #707070;
      font-size: 14px;
      cursor: pointer;
      .info-item-title {
        white-space: nowrap;
      }
      &:nth-child(-n + 2) {
        position: relative;
        top: 1px;
      }
      .svg-icon {
        color: #707070 !important;
        margin-right: 8px;
      }
      &.info-item-active {
        color: #fff;
        font-weight: 700;
        .svg-icon {
          color: #fff !important;
          margin-right: 8px;
        }
      }
      &.--disabled-item {
        cursor: not-allowed;
      }
    }
    .active-info {
      color: #fff;
      .svg-icon {
        color: #fff !important;
      }
    }
  }

  &-right {
    width: 420px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    .header-select {
      position: relative;
      width: 225px;
      height: 40px;
      margin-right: 32px;
      background-color: #262626;
      border-radius: 8px;
      .header-select-satellite {
        position: absolute;
        left: 54px;
        top: 2px;
        width: calc(100% - 58px);
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
      }
      .svg-icon {
        position: absolute;
        left: 2px;
        top: 2px;
        z-index: 1;
        border-radius: 6px;
        color: #f57136 !important;
        padding: 10px 13px;
        background-color: #4f4f4f;
      }
      .link-status {
        position: absolute;
        bottom: 0px;
        left: 54px;
        color: #616161;
        font-size: 12px;
        transform: scale(0.85);
      }
    }
    .time {
      color: #fff;
      margin: 18px 4px 0;
      font-size: 16px;
      width: 60px;
    }
    .date {
      width: 66px;
      font-size: 13px;
      color: #fff;
      .year,
      .mmdd {
        text-align: right;
      }
    }
  }
}
.header-container-larger {
  background: inherit;
  backdrop-filter: inherit;
}

// 隐藏级联选择器的输入框和标签
:deep(.satellite-cascader-hidden),
:deep(.station-cascader-hidden) {
  display: none !important;
}
</style>
<style lang="scss">
.screen-el-select {
  background-color: #1c1c1c;
  border-color: #000;
  .el-select-dropdown__item.selected,
  .el-select-dropdown__item.hover {
    color: #fff;
    background-color: #203737;
  }
  .popper__arrow {
    border-bottom-color: #000 !important;
    &:after {
      border-bottom-color: #000 !important;
    }
  }
}
.satellite-popover,
.station-popover {
  padding: 0;
  border: none;
  top: 60px !important;
  background: transparent !important;
  .el-popper {
    margin: 0;
    border: none;
    background: transparent !important;
  }
  .slot-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}

// 卫星级联选择器下拉面板样式
.satellite-cascader-popper {
  top: 60px !important;
  left: 180px !important;
  min-width: 326px !important;
  background-color: #1c1c1c !important;
  border: none !important;
  .popper__arrow {
    display: none !important;
  }
  .el-cascader-menu {
    background-color: #1c1c1c !important;
    border: none !important;
    color: #b6b8bd;
    &:first-child {
      border-right: 1px solid #333 !important;
    }
    .el-cascader-node {
      &:hover {
        background-color: #203737 !important;
      }
      &.is-active {
        color: #fff;
      }
      &.is-selectable.in-active-path {
        color: #b6b8bd;
      }
    }
  }
  .el-cascader-panel {
    background-color: #1c1c1c !important;
  }
}

// 地面站级联选择器下拉面板样式
.station-cascader-popper {
  top: 60px !important;
  left: 280px !important;
  min-width: 326px !important;
  background-color: #1c1c1c !important;
  border: none !important;
  .popper__arrow {
    display: none !important;
  }
  .el-cascader-menu {
    background-color: #1c1c1c !important;
    border: none !important;
    color: #b6b8bd;
    &:first-child {
      border-right: 1px solid #333 !important;
    }
    .el-cascader-node {
      &:hover {
        background-color: #203737 !important;
      }
      &.is-active {
        color: #fff;
      }
      &.is-selectable.in-active-path {
        color: #b6b8bd;
      }
    }
  }
  .el-cascader-panel {
    background-color: #1c1c1c !important;
  }
}
</style>
