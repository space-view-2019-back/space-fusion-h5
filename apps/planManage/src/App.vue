<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import { getToken } from '@monorepo/auth'
import { isMobileDevice } from '@monorepo/utils'

import { getModelListApi } from '@/api/contract'
import { deptListApi } from '@/api/sat-basic/dept'
import { getUserListAllApi, getUserSelectList } from '@/api/sat-basic/UserModel'
import { useBaseStore } from '@/store/modules/baseManage'
import { useThemeStore } from '@/store/modules/theme'

import { ThemeEnum } from './enums/ThemeEnum'
import { useAppStore } from './store'

const appStore = useAppStore()
const Base = useBaseStore()

window.addEventListener('resize', () => {
  appStore.setIsMobile(isMobileDevice())
})

// 禁止双指缩放
const preventZoom = (e: TouchEvent) => {
  if (e.touches.length > 1) {
    e.preventDefault()
  }
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    Base.setUserSelect(res.info)
  }
}

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    Base.setDeptList(res.info)
  }
}

const getUserListAll = async () => {
  try {
    const res = await getUserListAllApi()
    console.log(res, 'res getUserListAllApi')
    if (res.status) {
      // @ts-ignore
      Base.setUserListAll(res.info)
    }
  } catch (error) {
    console.log(error, 'error')
  }
}

const getModelList = async () => {
  const res = await getModelListApi()
  if (res.status) {
    Base.setModelList(res.info)
  }
}
const init = async () => {
  const token = getToken()
  if (!token) {
    return setTimeout(() => {
      init()
    }, 300)
  }
  userSelectList()
  getUserListAll()
  getDeptList()
  getModelList()
  const themeStore = useThemeStore()
  if (isMobileDevice()) {
    themeStore.theme = ThemeEnum.LIGHT
  }
  appStore.setIsMobile(isMobileDevice())

  // 阻止双击放大
  document.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault()
      }
    },
    { passive: false }
  )

  // 阻止双指缩放
  document.addEventListener('touchmove', preventZoom, { passive: false })
}
onMounted(() => {
  init()
})
</script>

<style lang="scss"></style>
