<template>
  <div
    class="header-container"
    :class="{ 'header-container-larger': !isShowKeyInformations }"
  >
    <div class="header-container-left">
      <img :src="logoUrl" class="qxsj-logo" @click="goHome" alt="" />
      <!-- TODO: 需要实现卫星级联选择器组件 -->
      <!-- <el-popover
        popper-class="satellite-popover"
        placement="bottom-start"
        trigger="hover"
        :visible-arrow="false"
        :disabled="showTransitInformation"
      >
        <def-cascader
          v-model="satelliteSelect"
          :props="{ multiple: true }"
          :options="satelliteoptions"
        >
          <template slot-scope="{ node, data }">
            <div class="slot-container">
              <span>{{ data.label }}</span>
              <span v-if="!node.isLeaf && data.children">
                {{ data.children.length }}
              </span>
            </div>
          </template>
        </def-cascader>
        <div
          class="info-item"
          :class="{
            'info-item-active': satelliteSelect.length > 0,
            '--disabled-item': showTransitInformation,
          }"
          slot="reference"
        >
          <svg-icon icon="satellite" />
          <span class="info-item-title">卫星 {{ getSatelliteRatio }}</span>
        </div>
      </el-popover> -->
      <!-- TODO: 需要实现地面站级联选择器组件 -->
      <!-- <el-popover
        popper-class="station-popover"
        placement="bottom-start"
        trigger="hover"
        :visible-arrow="false"
        :disabled="showTransitInformation"
      >
        <def-cascader
          ref="stationCascader"
          v-model="stationSelect"
          icon="station"
          :props="{ multiple: true }"
          :options="stationOptions"
          @change="changeStation"
        >
          <template slot-scope="{ node, data }">
            <div class="slot-container">
              <span>{{ data.label }}</span>
              <span v-if="!node.isLeaf && data.children">
                {{ data.children.length }}
              </span>
            </div>
          </template>
        </def-cascader>
        <div
          class="info-item"
          :class="{
            'info-item-active': stationSelect.length > 0,
            '--disabled-item': showTransitInformation,
          }"
          slot="reference"
        >
          <svg-icon icon="station" />
          <span class="info-item-title">地面站 {{ getRatio }}</span>
        </div>
      </el-popover> -->
      <div
        class="info-item no-word-select"
        :class="{
          'info-item-active': isShowKeyInformations,
          '--disabled-item': showTransitInformation,
        }"
        @click="setKeyInformations"
      >
        <!-- TODO: 需要实现 svg-icon 组件 -->
        <!-- <svg-icon icon="menu" /> -->
        <span class="info-item-title">关键信息</span>
      </div>
      <div
        class="info-item no-word-select"
        @click="openTransitDialog"
        :class="{ 'info-item-active': showTransitInformation }"
      >
        <!-- <svg-icon icon="center" /> -->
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
import { groupBy } from 'lodash-es'

import { computed, onMounted, ref, watch } from 'vue'

import { useRouter } from 'vue-router'

import StationModel from '@/api/sat-basic/StationModel'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { stationApi } from '@/utils/generatedRequest'

// TODO: 需要实现 UserModel 和获取 logo 的方法
// import UserModel from '@/api/sat-basic/UserModel'

const router = useRouter()
const monitorCenterStore = useMonitorCenterStore()

const logoUrl = ref('')
const date = ref({
  dateStr: '',
  timeStr: '',
})
const currentSatelliteId = ref<number | null>(null)
const satelliteSelect = ref<any[]>([])
const satelliteoptions = ref<any[]>([])
const stationSelect = ref<any[]>([])
const stationOptions = ref<any[]>([])
const idStationMaps = ref<Record<string, any>>({})

const satellite = computed(() => monitorCenterStore.satellite)
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const showTransitInformation = computed(
  () => monitorCenterStore.showTransitInformation
)

const getSatelliteRatio = computed(() => {
  const num1 = satelliteSelect.value.length
  const num2 = getAllLeafCount(satelliteoptions.value)
  return `${num1}/${num2}`
})

const getRatio = computed(() => {
  const num1 = stationSelect.value.length
  const num2 = getAllLeafCount(stationOptions.value)
  return `${num1}/${num2}`
})

// 监听卫星选择变化
watch(
  () => satelliteSelect.value,
  () => {
    const satelliteSelectOptions = filterOptions()
    eventbus.$emit('satelliteSelectChange', satelliteSelectOptions)
  }
)

// 获取所有叶子节点数量
const getAllLeafCount = (options: any[]): number => {
  function traverse(node: any): number {
    if (!node.children || node.children.length === 0) {
      return 1
    }
    return node.children.reduce(
      (sum: number, child: any) => sum + traverse(child),
      0
    )
  }
  return options.reduce((sum: number, option: any) => sum + traverse(option), 0)
}

// 过滤选项
const filterOptions = () => {
  const selectedValues = satelliteSelect.value.map(
    (option) => option[option.length - 1]
  )
  const flatOptions = flattenOptions(satelliteoptions.value)
  return flatOptions.filter((option) => selectedValues.includes(option.value))
}

// 扁平化选项
const flattenOptions = (options: any[]) => {
  return options.reduce((acc: any[], option: any) => {
    if (option.children) {
      acc.push(...flattenOptions(option.children))
    } else {
      acc.push({ label: option.label, value: option.value })
    }
    return acc
  }, [])
}

// 获取 Logo
const getLogoUrl = async () => {
  // TODO: 需要实现获取 logo 的 API
  // try {
  //   const promise = await UserModel.getLogoInfo()
  //   if (promise.data.status) {
  //     logoUrl.value = promise.data.info.screenLogo
  //   }
  // } catch (error) {
  //   console.error(error)
  // }
}

// 获取所有地面站
const getAllStation = async () => {
  try {
    const promise = await StationModel.getProviderList()
    if (promise?.status) {
      const providerList = promise.info
      // TODO: 需要确认新版本 API 中是否有 listStationsByCondition 方法
      // 如果没有，可能需要使用 stationApi.stationControllerList 方法
      const res = await stationApi.stationControllerList({
        providerIds: providerList.map((e: any) => e.id),
      })
      if (res.data.status) {
        const info = res.data.info || []
        const idStationMapsTemp: Record<string, any> = {}
        info.forEach((e: any) => {
          idStationMapsTemp[e.id] = e
        })
        idStationMaps.value = Object.freeze(idStationMapsTemp)
        // 获取所有地面站
        const group = groupBy(info, 'providerId')
        stationOptions.value = providerList.map((e: any) => ({
          value: e.id,
          label: e.name,
          children: (group[e.id] || []).map((item: any) => ({
            value: item.id,
            label: item.name,
          })),
        }))
      }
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

// 全选
const selectAll = (key: string, optionsData: any[]) => {
  let selectedOptions: any[] = []
  const traverseOptions = (options: any[], path: any[] = []) => {
    options.forEach((option: any) => {
      const currentPath = [...path, option.value]
      if (!option.children || option.children.length === 0) {
        selectedOptions.push(currentPath)
      }
      if (option.children) {
        traverseOptions(option.children, currentPath)
      }
    })
  }
  traverseOptions(optionsData)
  if (key === 'satelliteSelect') {
    satelliteSelect.value = selectedOptions
  }
}

// 查询星座卫星信息
const queryAuthedSatelliteGroup = async () => {
  // TODO: 需要实现查询授权卫星组的 API
  // try {
  //   const route = useRoute()
  //   let res = await UserModel.queryAuthedSatelliteGroup(route.meta.menuId)
  //   if (res.data.status) {
  //     satelliteoptions.value = formatOptions(res.data.info)
  //   }
  //   selectAll('satelliteSelect', satelliteoptions.value)
  // } catch (error) {
  //   console.error(error)
  // }
}

// 格式化选项
const formatOptions = (obj: Record<string, any[]>) => {
  const options: any[] = []
  Object.keys(obj).forEach((key) => {
    if (obj[key].length > 0) {
      options.push({
        value: key,
        label: key,
        children: obj[key].map((item: any) => ({
          value: item.id,
          label: item.cnName,
        })),
      })
    }
  })
  return options
}

onMounted(() => {
  getLogoUrl()
  getAllStation()
  const timer = setInterval(() => {
    updateTime()
  }, 1000)
  queryAuthedSatelliteGroup()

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
  width: calc(100% - 40px);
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
</style>
