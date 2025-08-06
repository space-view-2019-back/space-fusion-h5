<template>
  <div
    class="border-b border-(--border-dark) bg-(--fill-dark)"
    id="common-pager-header"
    v-auto-animate
  >
    <div
      class="relative flex h-[52px] items-center px-5"
      :class="{
        'border-b border-(--border-dark)': showPagerMain,
      }"
    >
      <Button text class="menu-button" @click="setSideBarVisible">
        <svg-icon icon-class="menu3" color="var(--icon-primary)" size="18px" />
      </Button>
      <!-- 面包屑 -->
      <div
        v-if="constellationPageHeaderVisible"
        class="flex h-full flex-1 items-center select-none"
        :class="[isLocked ? 'cursor-pointer' : '']"
        @click="clickBreadcrumbContainer"
      >
        <!-- 锁住状态 -->
        <Breadcrumb v-show="isLocked">
          <el-breadcrumb-item v-for="item in breadcrumb" :key="item.label">
            {{ item.label }}
          </el-breadcrumb-item>
          <template #separator>/</template>
        </Breadcrumb>
        <!-- 解锁状态 -->
        <div v-show="!isLocked" class="flex items-center">
          <!-- 星座Popover -->
          <Popover
            placement="bottom"
            trigger="hover"
            ref="opConstellation"
            v-if="constellationPageHeaderVisible"
            popperClass="constellation-page-header-constellation-popover"
          >
            <div class="w-full rounded-lg text-(--text-placeholder)">
              <div class="h-10 border-b border-(--border-dark) px-4 leading-10">
                请选择星座
              </div>
              <div class="my-2 max-h-72 overflow-y-auto px-4">
                <div
                  v-for="(item, index) in Object.keys(satelliteGroup)"
                  class="mb-2 flex h-9 cursor-pointer items-center justify-between rounded px-1 select-none hover:bg-[#2e3033] hover:text-[#e7eff9]"
                  :class="{
                    'bg-(--fill-dark) text-(--text-primary)':
                      currentConstellation.constellation == item,
                    'mb-0': index === Object.keys(satelliteGroup).length - 1,
                  }"
                  @click="setCurrentConstellationByPopover(item)"
                  :key="item"
                >
                  <span class="max-w-48 truncate">
                    {{ item }}
                  </span>
                  <svg-icon
                    icon-class="back2"
                    size="16px"
                    v-if="currentConstellation.constellation == item"
                  />
                </div>
              </div>
            </div>
            <template #reference>
              <Button type="info" link class="breadcrumb-button">
                {{ currentConstellation.constellation }}
              </Button>
            </template>
          </Popover>

          <span class="mx-3 font-bold text-(--text-placeholder)">/</span>
          <!-- 卫星Popover -->
          <Popover
            v-if="constellationPageHeaderVisible"
            placement="bottom"
            trigger="hover"
            ref="opSatellite"
            v-model:visible="satelliteVisible"
            popperClass="constellation-page-header-satellite-popover"
            @hide="onHideSatellitePopover"
          >
            <div class="w-full rounded-lg text-(--text-placeholder)">
              <div class="h-10 border-b border-(--border-dark) px-4 leading-10">
                请选择卫星
              </div>
              <div class="my-2 max-h-72 overflow-y-auto px-4">
                <div
                  v-for="(item, index) in satelliteGroup[
                    currentConstellation.constellation
                  ]"
                  class="mb-2 flex h-9 cursor-pointer items-center justify-between rounded px-1 select-none hover:bg-[#2e3033] hover:text-[#e7eff9]"
                  :class="{
                    'bg-(--fill-dark) text-(--text-primary)':
                      currentConstellation.satellite.id == item.id,
                    'mb-0': index === Object.keys(satelliteGroup).length - 1,
                  }"
                  @click="setCurrentSatelliteIdByPopover(item)"
                  :key="item.id"
                >
                  <span class="max-w-48 truncate">
                    {{ item.cnName }}
                  </span>
                  <svg-icon
                    icon-class="back2"
                    size="16px"
                    color="var(--icon-primary)"
                    v-if="currentConstellation.satellite.id == item.id"
                  />
                </div>
              </div>
            </div>
            <template #reference>
              <Button
                type="info"
                link
                class="breadcrumb-button breadcrumb-satellite-button"
              >
                {{ breadcrumb[1]?.label }}
              </Button>
            </template>
          </Popover>
        </div>
        <Button text class="lock-button ml-2" @click.stop="changeLockStatus">
          <svg-icon
            :icon-class="isLocked ? 'lock2' : 'unlock2'"
            size="16px"
            color="var(--icon-primary)"
          />
        </Button>
      </div>
      <NavBarRight />
    </div>

    <div v-if="constellationPageHeaderVisible" v-show="isLocked">
      <!-- 星座列表 -->
      <div class="px-3" v-if="showPagerMain">
        <div class="ConstellationPageHeader-satellite-list flex">
          <div class="left-label">
            <span class="text-sm">星座</span>
          </div>
          <div
            class="right-choices ml-3 flex flex-auto flex-wrap items-center px-3"
          >
            <p
              class="satellite my-3 mr-6 h-7 cursor-pointer rounded text-center text-xs leading-7 select-none"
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
      <div class="px-3" v-if="showPagerMain">
        <div class="ConstellationPageHeader-satellite-list flex">
          <div class="left-label select-none">
            <span class="text-sm">卫星</span>
          </div>
          <div
            class="right-choices ml-3 flex flex-auto flex-wrap items-center px-3"
            v-auto-animate
          >
            <p
              class="satellite my-3 mr-6 h-7 cursor-pointer rounded text-center text-xs leading-7 select-none"
              v-for="item in satelliteGroup[currentConstellation.constellation]"
              :key="item.id"
              :class="{
                'active-satellite':
                  currentConstellation.satellite.id == item.id,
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
  </div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core'

import { computed, nextTick, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Breadcrumb, Button, Popover } from '@monorepo/ui'

import { Satellite } from '@/api/sat-basic/types/UserModelTypes'
import { useAppStore } from '@/store'

import NavBarRight from './NavBarRight.vue'

const app = useAppStore()

const constellationPageHeaderVisible = computed(
  () => app.constellationPageHeaderVisible
)

const setSideBarVisible = () => {
  app.toggleSideBarVisible()
}

const showPagerMain = ref(false)
const isLocked = ref(true)

const Emits = defineEmits([
  'changeSatellite',
  'changeConstellation',
  'changeShowPagerMain',
])

const changeLockStatus = () => {
  isLocked.value = !isLocked.value
}

const satelliteGroup = computed(() => {
  return app.satelliteGroup
})

/**
 * popover星座、卫星选择
 */
const opConstellation = ref()
const opSatellite = ref()
const satelliteVisible = ref(false)

onClickOutside(opSatellite, () => (satelliteVisible.value = false))

const onHideSatellitePopover = () => {
  const options = satelliteGroup.value[currentConstellation.value.constellation]
  const sateliteName = breadcrumb.value[1].label
  if (options && !options.find((item) => item.cnName === sateliteName)) {
    // 如果没有选择卫星，则恢复之前的星座
    const findSatelliteGroup = Object.keys(satelliteGroup.value).find((key) => {
      return satelliteGroup.value[key].find(
        (item) => item.cnName === sateliteName
      )
    })
    setCurrentConstellation(findSatelliteGroup!)
  }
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
}

// 通过Popover设置星座
const setCurrentConstellationByPopover = (constellation: string) => {
  setCurrentConstellation(constellation)
  opConstellation.value?.hide()
  nextTick(() => {
    satelliteVisible.value = true
  })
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
}

// 通过Popover设置卫星
const setCurrentSatelliteIdByPopover = (data: Satellite) => {
  setCurrentSatelliteId(data)
  opSatellite.value.hide()
}

// 取消面包屑跳转
const clickBreadcrumbContainer = (e: Event) => {
  if (!isLocked.value) {
    return
  }
  e.preventDefault()
  showPagerMain.value = !showPagerMain.value
  Emits('changeShowPagerMain', showPagerMain.value)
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
  if (!firstItem) {
    return
  }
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
    if (
      !currentConstellation.value.constellation &&
      app.constellationPageHeaderVisible
    ) {
      setDefaultConstellation()
    }
  },
  { deep: true, immediate: true }
)
</script>

<style scoped lang="scss">
.breadcrumb-button {
  padding: 8px 0 !important;
  color: var(--text-placeholder);
  background-color: transparent;
  border: none !important;

  &:hover {
    color: var(--text-primary) !important;
    background-color: var(--fill-dark) !important;
  }
}

.menu-button,
.lock-button {
  width: 32px;
  height: 32px;
  padding: 0 !important;
  color: var(--icon-primary) !important;
  border-radius: 50%;

  &:hover {
    background-color: var(--fill-dark) !important;
  }
}

.absolute-container {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 9999;
  width: 100%;
  background-color: var(--fill-dark);
  border-bottom-right-radius: 12px;
  border-bottom-left-radius: 12px;
  box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
}

.ConstellationPageHeader-satellite-list {
  .left-label {
    width: 91px;
    min-width: 91px;
    padding-top: 18px;
    padding-bottom: 18px;
    text-align: center;
  }

  .satellite {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 160px;
    padding: 14px 16px;

    &:hover {
      background-color: var(--primary-color-9);
    }
  }

  .active-satellite {
    color: var(--text-white);
    background-color: var(--primary-color) !important;
  }
}
</style>

<style lang="scss">
.constellation-page-header-constellation-popover,
.constellation-page-header-satellite-popover {
  width: 220px !important;
  background-color: var(--fill-base);
  border-color: var(--border-dark);
  border-radius: 8px;

  &::before,
  &::after {
    display: none !important;
  }

  .p-popover-content {
    padding: 0;
  }
}
</style>
