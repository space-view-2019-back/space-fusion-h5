<template>
  <router-view />
</template>

<script setup lang="ts">
import { deptRootListApi } from '@common/api/sat-basic/dept'
import {
  getUserListAllApi,
  getUserSelectList,
} from '@common/api/sat-basic/UserModel'
import { ThemeEnum } from '@common/enums/ThemeEnum'
import { getModelListApi } from '@planManage/api/contract'
import { useAppStore, useBaseStore, useThemeStore } from '@planManage/store'

import { onMounted } from 'vue'

import { getToken } from '@monorepo/auth'
import { isMobileDevice } from '@monorepo/utils'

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
  const res = await deptRootListApi()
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

<style lang="scss" scoped>
:deep(.add-btn) {
  color: var(--text-regular);
  background-color: var(--info-color);
}

// :deep(.dialog-form-item) {
//   padding-top: 0 !important;
//   &::after {
//     display: none !important;
//   }
// }

:deep(.model-code),
:deep(.custom-tag-success) {
  border: 1px solid var(--tag-border-success);
  color: var(--success-color);
  background-color: var(--tag-bg-success-9);
}

:deep(.custom-tag-primary) {
  border: 1px solid var(--primary-color-8);
  color: var(--el-color-primary);
  background-color: var(--primary-color-9);
}

:deep(.custom-tag-danger) {
  border: 1px solid var(--color-error-8);
  color: var(--color-error);
  background-color: var(--color-error-9);
}

:deep(.custom-tag-warning) {
  border: 1px solid var(--warning-color-8);
  color: var(--warning-color);
  background-color: var(--warning-color-9);
}
</style>
