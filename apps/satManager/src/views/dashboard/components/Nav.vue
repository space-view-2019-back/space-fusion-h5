<template>
  <div
    class="header-container"
    :class="{ 'header-container-larger': !isShowKeyInformations }"
  >
    <div class="header-container-left">
      <img :src="logoUrl" class="qxsj-logo" @click="goHome" alt="" />
      <div class="info-item" @click.stop="toggleSatellitePanel">
        <svg-icon icon-class="satellite-related" />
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

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { useRouter } from 'vue-router'

import { BStation, ScreenProviderVo } from '@/api/generated/sat-basic'
import logoUrl from '@/assets/images/logo.png'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { stationApi } from '@/utils/generatedRequest'

import {
  type AutoSelectRefs,
  normalizeLoose,
  reconcileStationAutoSelect,
  type TransitActiveItem,
} from '../hooks/transitStation'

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
/** 归一化站名 → BStation 反查表（过境链路地面站自动并选用，与 idStationMaps 同批构建） */
const nameStationMaps = shallowRef<Record<string, BStation>>({})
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

// 清空地面站下拉与已选（无卫星勾选时展示 0）
const clearStationData = () => {
  stationOptions.value = []
  stationSelect.value = []
  idStationMaps.value = {}
  nameStationMaps.value = {}
  transitAutoRefs.clear()
  eventbus.$emit('stationSelectChange', [])
}

// 按卫星勾选结果获取地面站下拉数据
const getAllStation = async (satelliteIds: string[] = []) => {
  if (!satelliteIds.length) {
    clearStationData()
    return
  }
  try {
    const res = await stationApi.stationControllerSelectList({
      satelliteIds,
    })
    if (res.data.status) {
      stationOptions.value = res.data.info || []
      const idStationMapsTemp: Record<string, any> = {}
      const nameStationMapsTemp: Record<string, any> = {}
      stationOptions.value.forEach((e) => {
        e.stationList?.forEach((item) => {
          if (item.id) {
            idStationMapsTemp[item.id] = item
            // 宽松归一站名作键：仅真重名去重（后者覆盖前者）；
            // 后缀差异站（'精河站-7.5' vs '精河站-7.5(2号)'）悉数保留，
            // 择优裁决归 matchStation 单一来源（DRY），杜绝归一撞键丢站
            nameStationMapsTemp[normalizeLoose(item.name ?? '')] = item
          }
        })
      })
      idStationMaps.value = idStationMapsTemp
      nameStationMaps.value = nameStationMapsTemp
      // 过滤掉已不在新目录中的已选地面站
      const validSelect = stationSelect.value.filter(
        (path) => idStationMapsTemp[path[path.length - 1]]
      )
      stationSelect.value = validSelect
      changeStation(validSelect)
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
  getAllStation(satelliteIdList)
}

/** 过境自动并选引用计数表（仅程序并入的站；跨事件持久，减选销账的唯一账本） */
const transitAutoRefs: AutoSelectRefs = new Map()

/**
 * 过境链路地面站自动并选 / 自动减选（差集协调，真相源 = Right.vue 活跃圈次集）：
 * 圈次开始 → 服务器指定地面站（stationInfo）反查命中且尚未勾选 → 并入级联选择
 * （同站多圈次按引用计数去重）；圈次结束（卫星出境）→ 引用归零 → 程序并入的站
 * 减选关闭（3D 渲染随 useBaseStations 差集移除、顶栏比例同步回落）。
 * 用户手动勾选的站不在账本，程序绝不减选；用户手动反选优先；
 * 站目录未就绪时跳过，3s 轮询的下一轮事件自愈
 */
onMounted(() => {
  eventbus.$on('transitActiveChange', (items: TransitActiveItem[]) => {
    const nameMaps = nameStationMaps.value
    if (!Object.keys(nameMaps).length) return

    const { addPaths, removeIds } = reconcileStationAutoSelect({
      selectedIds: stationSelect.value.map((path) => path[path.length - 1]),
      activeItems: Array.isArray(items) ? items : [],
      stations: Object.values(nameMaps),
      refs: transitAutoRefs,
    })
    if (addPaths.length === 0 && removeIds.length === 0) return

    if (addPaths.length > 0) stationSelect.value.push(...addPaths)
    if (removeIds.length > 0) {
      const drop = new Set(removeIds)
      stationSelect.value = stationSelect.value.filter(
        (path) => !drop.has(path[path.length - 1])
      )
    }
    changeStation(stationSelect.value)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('transitActiveChange')
})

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
  eventbus.$emit('reconnectSocket')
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
.header-container {
  position: absolute;
  top: 0px;
  width: 100%;
  height: 72px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 9;
  padding: 0 24px;
  font-family: var(--hud-font-body);
  // 深空渐隐遮罩（无 backdrop-filter：画布上方逐帧模糊是帧率杀手）
  background: var(--hud-scrim);
  border-bottom: 1px solid var(--hud-line);
  animation: hud-in-top var(--hud-dur-slow) var(--hud-ease) both;

  // 底部能量线：140px 亮段巡航（transform-only，GPU 合成）
  &::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: -1px;
    width: 140px;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      var(--hud-cyan),
      transparent
    );
    animation: hud-energy 5.5s linear infinite;
    will-change: transform;
    pointer-events: none;
  }

  &-left {
    min-width: 720px;
    height: 100%;
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;

    img {
      height: 38px;
      margin-right: 48px;
      cursor: pointer;
      opacity: 0.95;
      transition:
        opacity var(--hud-dur) var(--hud-ease),
        filter var(--hud-dur) var(--hud-ease);

      &:hover {
        opacity: 1;
        filter: drop-shadow(0 0 10px rgba(0, 229, 255, 0.45));
      }
    }

    // HUD 拨杆式入口：hover 浮出控制台框 + 斜切速度刻度，激活常亮
    .info-item {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 26px;
      height: 42px;
      padding: 0 12px;
      flex-wrap: nowrap;
      color: var(--hud-text-mid);
      font-size: 13px;
      letter-spacing: 1px;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      transition:
        color var(--hud-dur) var(--hud-ease),
        transform var(--hud-dur) var(--hud-ease);

      .info-item-title {
        white-space: nowrap;
      }

      .svg-icon {
        color: var(--hud-text-mid) !important;
        margin-right: 8px;
        transition: color var(--hud-dur) var(--hud-ease);
      }

      // 控制台框：hover / 激活时浮出
      &::before {
        content: '';
        position: absolute;
        inset: 4px 2px;
        background: rgba(0, 229, 255, 0.05);
        border: 1px solid rgba(0, 229, 255, 0.18);
        border-radius: 2px;
        opacity: 0;
        transition: opacity var(--hud-dur) var(--hud-ease);
      }

      &:active {
        transform: translateY(1px);
      }

      &::after {
        content: '';
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 6px;
        height: 2px;
        background: var(--hud-cyan);
        transform: scaleX(0) skewX(-24deg);
        transform-origin: left center;
        transition: transform var(--hud-dur) var(--hud-ease);
      }

      &:hover {
        color: var(--hud-text-hi);

        .svg-icon {
          color: var(--hud-cyan) !important;
        }

        &::before {
          opacity: 1;
        }

        &::after {
          transform: scaleX(1) skewX(-24deg);
        }
      }

      &.info-item-active {
        color: var(--hud-text-hi);
        font-weight: 700;

        .svg-icon {
          color: var(--hud-cyan) !important;
        }

        &::before {
          opacity: 1;
        }

        &::after {
          transform: scaleX(1) skewX(-24deg);
        }
      }

      &.--disabled-item {
        cursor: not-allowed;
        opacity: 0.4;

        &:hover {
          color: var(--hud-text-mid);

          &::after {
            transform: scaleX(0) skewX(-24deg);
          }
        }
      }
    }
  }

  &-right {
    width: 460px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;

    // 轨道追踪表盘：12 主刻度 + 60 分刻度（度数制 repeating-conic，
    // 随尺寸等比缩放——规避 dashed 边框放大后虚线花样失真）+ 中心星点；
    // mask 收束外缘 + 中心孔，transform 自转时刻度环旋转（星点圆对称无痕迹）
    &::before {
      content: '';
      flex: none;
      width: 26px;
      height: 26px;
      margin-right: 16px;
      border-radius: 50%;
      background:
        radial-gradient(circle at center, var(--hud-cyan) 0 2px, transparent 3px),
        repeating-conic-gradient(
          from -1.2deg,
          rgba(0, 229, 255, 0.95) 0deg 2.4deg,
          transparent 2.4deg 30deg
        ),
        repeating-conic-gradient(
          from -0.5deg,
          rgba(0, 229, 255, 0.32) 0deg 1deg,
          transparent 1deg 6deg
        );
      -webkit-mask: radial-gradient(
        circle,
        #000 0 12%,
        transparent 13% 55%,
        #000 57%
      );
      mask: radial-gradient(circle, #000 0 12%, transparent 13% 55%, #000 57%);
      filter: drop-shadow(0 0 4px rgba(0, 229, 255, 0.5));
      animation: hud-spin 9s linear infinite;
      will-change: transform;
    }

    // 当前星读出卡：切角 + 琥珀状态条 + 雷达脉冲链路灯
    .header-select {
      position: relative;
      width: 225px;
      height: 46px;
      margin-right: 24px;
      padding: 6px 12px 5px 16px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: linear-gradient(
        165deg,
        rgba(0, 229, 255, 0.1),
        rgba(0, 229, 255, 0.02) 55%
      );
      border: 1px solid var(--hud-line);
      clip-path: polygon(
        0 0,
        calc(100% - 10px) 0,
        100% 10px,
        100% 100%,
        10px 100%,
        0 calc(100% - 10px)
      );
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--hud-amber);
        box-shadow: 0 0 10px var(--hud-amber);
      }

      .header-select-satellite {
        width: 100%;
        color: var(--hud-text-hi);
        font-family: var(--hud-font-display);
        font-size: 15px;
        font-weight: 600;
        letter-spacing: 1px;
        line-height: 18px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      // 已连接：绿色 LED + 雷达扩散环
      .link-status {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin: 3px 0 0 1px;
        color: var(--hud-green);
        font-family: var(--hud-font-mono);
        font-size: 9px;
        letter-spacing: 2px;
        line-height: 12px;

        &::before {
          content: '';
          display: inline-block;
          flex: none;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 8px 0 currentColor;
          animation: hud-led 2.2s ease-in-out infinite;
        }

        &::after {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          width: 5px;
          height: 5px;
          margin-top: -2.5px;
          border: 1px solid currentColor;
          border-radius: 50%;
          animation: hud-ping 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;
          pointer-events: none;
        }
      }
    }

    // 时钟：DIN 压缩体 + 青光辉 + 秒刻度扫描
    .time {
      position: relative;
      margin: 0 6px 0 10px;
      padding-bottom: 8px;
      min-width: 112px;
      text-align: right;
      color: var(--hud-text-hi);
      font-family: var(--hud-font-display);
      font-size: 28px;
      font-weight: 300;
      letter-spacing: 3px;
      font-variant-numeric: tabular-nums;
      text-shadow: 0 0 18px rgba(0, 229, 255, 0.35);

      &::after {
        content: '';
        position: absolute;
        right: 0;
        bottom: 0;
        width: 100%;
        height: 2px;
        background: linear-gradient(
          90deg,
          rgba(0, 229, 255, 0.15),
          var(--hud-cyan)
        );
        transform-origin: right center;
        will-change: transform;
      }
    }

    .date {
      width: 76px;
      margin-left: 12px;
      color: var(--hud-text-mid);
      font-family: var(--hud-font-mono);
      font-size: 11px;
      letter-spacing: 1px;
      line-height: 1.7;

      .year,
      .mmdd {
        text-align: right;
      }

      .year {
        color: var(--hud-cyan);
        font-weight: 600;
      }
    }
  }
}

.header-container-larger {
  background: inherit;
}

// 隐藏级联选择器的输入框和标签
:deep(.satellite-cascader-hidden),
:deep(.station-cascader-hidden) {
  display: none !important;
}
</style>
<style lang="scss">
// 卫星 / 地面站级联下拉面板（teleport 到 body，消费 :root 上的 HUD token）
.satellite-cascader-popper,
.station-cascader-popper {
  top: 60px !important;
  min-width: 326px !important;
  background: var(--hud-surface-1) !important;
  border: 1px solid var(--hud-line) !important;
  border-radius: 4px !important;
  box-shadow:
    0 18px 48px rgba(2, 8, 16, 0.6),
    var(--hud-inset-glow) !important;

  .popper__arrow {
    display: none !important;
  }

  .el-cascader-menu {
    background-color: transparent !important;
    border: none !important;
    color: var(--hud-text-mid);

    &:first-child {
      border-right: 1px solid var(--hud-line) !important;
    }

    .el-cascader-node {
      transition: background-color var(--hud-dur) var(--hud-ease);

      &:hover {
        background-color: rgba(0, 229, 255, 0.08) !important;
      }

      &.is-active {
        color: var(--hud-cyan);
        font-weight: 600;
      }

      &.is-selectable.in-active-path {
        color: var(--hud-text-mid);
      }
    }
  }

  .el-cascader-panel {
    background-color: transparent !important;
  }
}

// 两个入口面板的水平落位保持原值
.satellite-cascader-popper {
  left: 180px !important;
}

.station-cascader-popper {
  left: 280px !important;
}
</style>
