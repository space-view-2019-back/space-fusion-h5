<!-- @ts-nocheck -->
<template>
  <div class="pager-header" v-auto-animate>
    <div
      class="header-content"
      :class="{
        'with-border': showPagerMain,
      }"
    >
      <Tooltip content="隐藏侧边栏" placement="bottom">
        <!-- 显示/隐藏侧边栏按钮 -->
        <Button text circle class="menu-button" @click="setSideBarVisible">
          <svg-icon
            icon-class="menu3"
            color="var(--icon-primary)"
            size="18px"
          />
        </Button>
      </Tooltip>

      <!-- 面包屑 -->
      <div
        v-if="constellationPageHeaderVisible"
        class="breadcrumb-container"
        :class="[isLocked ? 'clickable' : '']"
        @click="clickBreadcrumbContainer"
      >
        <!-- 锁住状态 -->
        <Breadcrumb v-show="isLocked">
          <el-breadcrumb-item v-for="item in breadcrumb" :key="item.label">
            {{ item.label }}
          </el-breadcrumb-item>
          <template #separator>/</template>
        </Breadcrumb>

        <!-- 多选状态下空列表 -->
        <div
          v-if="app.satelliteMultiSelect && breadcrumb.length === 0"
          class="empty-list"
        >
          <div class="empty-list-content">
            <span class="empty-list-text">请选择卫星</span>
          </div>
        </div>

        <!-- 解锁状态 -->
        <div v-show="!isLocked" class="unlocked-container">
          <!-- 星座Popover -->
          <Popover
            placement="bottom"
            trigger="hover"
            ref="opConstellation"
            v-if="constellationPageHeaderVisible"
            popperClass="constellation-page-header-constellation-popover"
          >
            <div class="constellation-popover-content">
              <div class="popover-header">请选择星座</div>
              <div class="popover-body">
                <div
                  v-for="(item, index) in Object.keys(satelliteGroup)"
                  class="constellation-item"
                  :class="{
                    active: currentConstellation.constellation == item,
                    'last-item':
                      index === Object.keys(satelliteGroup).length - 1,
                  }"
                  @click="setCurrentConstellationByPopover(item)"
                  :key="item"
                >
                  <span class="item-name">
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

          <span class="separator">/</span>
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
            <div class="satellite-popover-content">
              <div class="popover-header">请选择卫星</div>
              <div class="popover-body">
                <div
                  v-for="(item, index) in satelliteGroup[
                    currentConstellation.constellation
                  ]"
                  class="satellite-item"
                  :class="{
                    active: currentConstellation.satellite.id == item.id,
                    'last-item':
                      index === Object.keys(satelliteGroup).length - 1,
                  }"
                  @click="setCurrentSatelliteIdByPopover(item)"
                  :key="item.id"
                >
                  <span class="item-name">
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
        <!-- <Button
          text
          class="lock-button"
          @click.stop="changeLockStatus"
          v-if="!app.satelliteMultiSelect"
        >
          <svg-icon
            :icon-class="isLocked ? 'lock2' : 'unlock2'"
            size="16px"
            color="var(--icon-primary)"
          />
        </Button> -->
      </div>
      <NavBarRight />
    </div>

    <div v-if="constellationPageHeaderVisible" v-show="isLocked">
      <!-- 星座列表 -->
      <div class="constellation-section" v-if="showPagerMain">
        <div class="satellite-list constellation-list">
          <div class="left-label">
            <span class="label-text">星座</span>
          </div>
          <div class="right-choices">
            <p
              class="satellite-item-button"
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
      <div class="satellite-section" v-if="showPagerMain">
        <div class="satellite-list satellite-list-section">
          <div class="left-label">
            <span class="label-text">卫星</span>
          </div>
          <div class="right-choices" v-auto-animate>
            <p
              class="satellite-item-button"
              v-for="item in satelliteGroup[currentConstellation.constellation]"
              :key="item.id"
              :class="{
                'active-satellite':
                  // 单选
                  (currentConstellation.satellite.id == item.id &&
                    !app.satelliteMultiSelect) ||
                  // 多选
                  (isSatelliteInMultiSelectList(item) &&
                    app.satelliteMultiSelect),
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
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Breadcrumb, Button, Popover, Tooltip } from '@monorepo/ui'

import { Satellite } from '../../../api/sat-basic/types/UserModelTypes'
import { useAppStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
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

// 卫星多选列表
// 判断卫星是否在多选列表中
const isSatelliteInMultiSelectList = (data: Satellite) => {
  return app.satelliteMultiSelectList.some((item) => item.id === data.id)
}

// 设置多选卫星列表
const setSatelliteMultiSelectList = (
  data: Satellite,
  type?: 'default' | 'popover'
) => {
  if (Object.keys(app.satelliteIdNameMap).length === 0) {
    return setTimeout(() => {
      setSatelliteMultiSelectList(data, type)
    }, 100)
  }

  // 初始化模式
  if (type === 'default') {
    const multiSelectList = app.satelliteMultiSelectList.filter(
      (item) => app.satelliteIdNameMap[item.id]
    )
    breadcrumb.value = [
      ...multiSelectList.map((item) => ({ label: item.cnName })),
    ]
    // 设置当前卫星为第一个选中的卫星
    if (multiSelectList.length > 0) {
      currentConstellation.value.satellite = multiSelectList[0]
    }
    return
  }

  // 添加/删除逻辑
  if (isSatelliteInMultiSelectList(data)) {
    // 移除卫星
    app.setSatelliteMultiSelectList(
      app.satelliteMultiSelectList.filter((item) => item.id !== data.id)
    )
  } else {
    // 添加卫星
    app.setSatelliteMultiSelectList([
      ...app.satelliteMultiSelectList,
      cloneDeep(data),
    ])
    // 只在添加时更新当前卫星
    currentConstellation.value.satellite = data
  }

  // 更新面包屑
  const multiSelectList = app.satelliteMultiSelectList.filter(
    (item) => app.satelliteIdNameMap[item.id]
  )

  breadcrumb.value = [
    ...multiSelectList.map((item) => ({ label: item.cnName })),
  ]

  // 如果列表被清空，重置当前卫星
  if (multiSelectList.length === 0) {
    currentConstellation.value.satellite = { id: '' }
  } else if (
    !multiSelectList.some(
      (item) => item.id === currentConstellation.value.satellite.id
    )
  ) {
    // 如果当前卫星不在列表中，设置为第一个
    currentConstellation.value.satellite = multiSelectList[0]
  }
}

// 设置卫星
const setCurrentSatelliteId = (data: Satellite, type?: 'default') => {
  if (!data) {
    return
  }

  // 多选逻辑
  if (app.satelliteMultiSelect) {
    setSatelliteMultiSelectList(data, type)
    return
  }
  // satelliteIdNameMap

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
  if (!isLocked.value || app.satelliteMultiSelectModal) {
    if (app.satelliteMultiSelectModal) {
      showPagerMain.value = false
      eventbus.$emit('showSatelliteMultiSelectModal')
    }
    return
  }
  e.preventDefault()
  showPagerMain.value = !showPagerMain.value
  Emits('changeShowPagerMain', showPagerMain.value)
}

const breadcrumb = ref<{ label: string }[]>([])
// 默认选中
const setDefaultConstellation = () => {
  const local = localStorage.getItem('constellation-satellite')
  if (local) {
    const data = JSON.parse(local)
    setCurrentConstellation(data.constellation)
    setCurrentSatelliteId(data.satellite, 'default')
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
      app.constellationPageHeaderVisible &&
      !app.satelliteMultiSelect
    ) {
      setDefaultConstellation()
    }
  },
  { deep: true, immediate: true }
)

watch(
  [() => app.satelliteMultiSelect],
  (newValue, oldValue) => {
    if (!newValue && oldValue) {
      setDefaultConstellation()
      return
    }
    setDefaultConstellation()
  },
  {
    deep: true,
    immediate: true,
  }
)

// 监听多选卫星列表变化，同步更新面包屑（弹窗确认后触发）
watch(
  () => app.satelliteMultiSelectList,
  (newList) => {
    if (app.satelliteMultiSelect && app.satelliteMultiSelectModal) {
      // 更新面包屑
      breadcrumb.value = newList.map((item) => ({ label: item.cnName }))

      // // 更新当前卫星
      // if (newList.length > 0) {
      //   currentConstellation.value.satellite = newList[0]
      // } else {
      //   currentConstellation.value.satellite = { id: '' }
      // }
    }
  },
  { deep: true }
)
</script>

<style scoped lang="scss">
.pager-header {
  border-bottom: 1px solid var(--border-dark);
  background: var(--fill-dark);
}

.header-content {
  position: relative;
  display: flex;
  height: 52px;
  align-items: center;
  padding: 0 20px;

  &.with-border {
    border-bottom: 1px solid var(--border-dark);
  }
}

.breadcrumb-container {
  display: flex;
  height: 100%;
  flex: 1;
  align-items: center;
  user-select: none;

  &.clickable {
    cursor: pointer;
  }
}

.unlocked-container {
  display: flex;
  align-items: center;
}

.separator {
  margin: 0 12px;
  font-weight: bold;
  color: var(--text-placeholder);
}

.lock-button {
  margin-left: 8px;
}

.constellation-section,
.satellite-section {
  padding: 0 12px;
}

.satellite-list {
  display: flex;
}

.left-label {
  width: 91px;
  min-width: 91px;
  padding: 18px 0;
  text-align: center;
  user-select: none;
}

.label-text {
  font-size: 14px;
}

.right-choices {
  margin-left: 12px;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  padding: 0 12px;
}

.satellite-item-button {
  margin: 12px 24px 12px 0;
  height: 28px;
  cursor: pointer;
  border-radius: 4px;
  text-align: center;
  font-size: 12px;
  line-height: 28px;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160px;
  padding: 14px 16px;

  &:hover {
    background-color: var(--primary-color-9);
  }

  &.active-satellite {
    color: var(--text-white);
    background-color: var(--primary-color) !important;
  }
}

.constellation-popover-content,
.satellite-popover-content {
  width: 100%;
  border-radius: 8px;
  color: var(--text-placeholder);
}

.popover-header {
  height: 40px;
  border-bottom: 1px solid var(--border-dark);
  padding: 0 16px;
  line-height: 40px;
}

.popover-body {
  margin: 8px 0;
  max-height: 288px;
  overflow-y: auto;
  padding: 0 16px;
}

.constellation-item,
.satellite-item {
  margin-bottom: 8px;
  display: flex;
  height: 36px;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  border-radius: 4px;
  padding: 0 4px;
  user-select: none;

  &:hover {
    background-color: #2e3033;
    color: #e7eff9;
  }

  &.active {
    background: var(--fill-dark);
    color: var(--text-primary);
  }

  &.last-item {
    margin-bottom: 0;
  }
}

.item-name {
  max-width: 192px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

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
