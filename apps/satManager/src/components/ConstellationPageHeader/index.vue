<template>
  <div
    class="common-pager-header base-border overflow-hidden"
    id="common-pager-header"
    :class="{
      'rounded-xl': rounded,
      'ml-[-8px] mt-[-8px] w-[calc(100%+16px)] rounded-none': !rounded,
    }"
    v-auto-animate
  >
    <div class="pager-header-title flex">
      <!-- 面包屑 -->
      <div class="bread-crumb-container flex-1 select-none">
        <Breadcrumb :model="breadcrumb" @click="preventDefault" />
      </div>
      <div class="slot">
        <!-- 默认插槽 -->
        <slot></slot>
      </div>
    </div>

    <!-- 星座列表 -->
    <div class="pager-header-main px-3" v-if="showPagerMain">
      <div class="ConstellationPageHeader-satellite-list flex">
        <div class="left-label">
          <span class="base-text-color text-base">星座</span>
        </div>
        <div
          class="right-choices ml-3 flex flex-auto flex-wrap items-center px-3"
        >
          <p
            class="satellite base-text-color my-3 mr-6 h-7 cursor-pointer select-none rounded text-center text-xs leading-7"
            v-for="item in Object.keys(satelliteGroup)"
            :key="item"
            @click="setCurrentConstellation(item)"
            :class="{
              'active-satellite': currentConstellation.constellation == item,
            }"
          >
            {{ item }}
          </p>
        </div>
      </div>
    </div>
    <!-- 卫星列表 -->
    <div class="pager-header-main px-3" v-if="showPagerMain">
      <div class="ConstellationPageHeader-satellite-list flex">
        <div class="left-label select-none">
          <span class="base-text-color text-base">卫星</span>
        </div>
        <div
          class="right-choices ml-3 flex flex-auto flex-wrap items-center px-3"
          v-auto-animate
        >
          <p
            class="satellite base-text-color my-3 mr-6 h-7 cursor-pointer select-none rounded text-center text-xs leading-7"
            v-for="item in satelliteGroup[currentConstellation.constellation]"
            :key="item.id"
            :class="{
              'active-satellite': currentConstellation.satellite.id == item.id,
            }"
            @click="setCurrentSatelliteId(item)"
          >
            {{ item.cnName }}
          </p>
        </div>
      </div>
    </div>

    <!-- 独立插槽 -->
    <slot name="footer" v-if="showPagerMain"></slot>
  </div>
</template>

<script lang="ts" setup>
import { Satellite } from '@/api/sat-basic/types/UserModelTypes'
import { useContainerChanges } from '@/hooks/index'
import { useAppStore } from '@/store/modules/app'
import { ref, computed, onMounted, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    rounded: boolean
  }>(),
  {
    rounded: true,
  }
)

const app = useAppStore()
const showPagerMain = ref(false)

const Emits = defineEmits([
  'changeSatellite',
  'changeConstellation',
  'changeShowPagerMain',
])

const satelliteGroup = computed(() => {
  return app.satelliteGroup
})

// 获取高度
const pageHeight = ref(0)
let _time = -1
let expandTimer: any = 0
let isAnimation = false
const getHeight = () => {
  pageHeight.value =
    document.getElementById('common-pager-header')?.clientHeight || 0
  app.setConstellationPageHeight(pageHeight.value)
  if (_time + 300 < new Date().getTime()) {
    cancelAnimationFrame(expandTimer)
    isAnimation = false
    return
  }
  expandTimer = requestAnimationFrame(getHeight)
}
onMounted(() => {
  getHeight()
})

// 监听高度变化
useContainerChanges('common-pager-header', 'height', () => {
  onHeightChange()
  getHeight()
})

const onHeightChange = () => {
  // 获取当前时间
  _time = new Date().getTime()
  expandTimer = requestAnimationFrame(getHeight)
}

// 星座列表
const currentConstellation = ref({
  constellation: '',
  satellite: { id: '' },
})

// 设置星座
const setCurrentConstellation = (constellation: string) => {
  currentConstellation.value.constellation = constellation
  app.setConstellation(constellation)
  Emits('changeConstellation', currentConstellation.value.constellation)
  getHeight()
  onHeightChange()
}

// 设置卫星
const setCurrentSatelliteId = (data: Satellite) => {
  if (!data) {
    return
  }
  currentConstellation.value.satellite = data
  app.setSatellite(data)
  breadcrumb.value = [
    { label: currentConstellation.value.constellation },
    { label: data.cnName },
  ]
  localStorage.setItem(
    'constellation-satellite',
    JSON.stringify(currentConstellation.value)
  )
  Emits('changeSatellite', currentConstellation.value.satellite)
  getHeight()
}

// 取消面包屑跳转
const preventDefault = (e: Event) => {
  e.preventDefault()
  if (isAnimation) {
    return
  }
  showPagerMain.value = !showPagerMain.value
  isAnimation = true
  onHeightChange()
  Emits('changeShowPagerMain', showPagerMain)
}

const breadcrumb = ref<{ label: string }[]>([])
// 默认选中
const local = localStorage.getItem('constellation-satellite')
const setDefaultConstellation = () => {
  if (local) {
    const data = JSON.parse(local)
    setCurrentConstellation(data.constellation)
    setCurrentSatelliteId(data.satellite)
    return
  }
  setCurrentConstellation(Object.keys(satelliteGroup.value)[0])

  const firstItem = app.satelliteGroup[currentConstellation.value.constellation]
  if (!firstItem.length) {
    return setTimeout(() => {
      setDefaultConstellation()
    }, 100)
  }
  setCurrentSatelliteId(firstItem[0])
}

watch(
  [() => app.satelliteGroup],
  () => {
    // 如果展开未选择星座下 默认选一个
    if (!currentConstellation.value.constellation) {
      setDefaultConstellation()
    }
  },
  { deep: true, immediate: true }
)
</script>

<style scoped lang="scss">
.common-pager-header {
  background-color: var(--bg-page);

  .p-breadcrumb {
    background-color: var(--bg-page);
  }
}

.ConstellationPageHeader-satellite-list {
  .left-label {
    width: 91px;
    min-width: 91px;
    padding-top: 18px;
    padding-bottom: 18px;
  }

  .satellite {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 160px;
    padding: 14px 16px;

    &:hover {
      background-color: #202020;
    }
  }

  .active-satellite {
    color: #1c1e23;
    background-color: var(--PrimaryColor) !important;
  }
}
</style>
