<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search />
    </div>
    <div :style="{ height: `calc(100% - ${height - 10}px)` }">
      <Table />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import lowCodeAPI from '../../api/low-code'
import { getRoleTreeListApi } from '../../api/sat-basic/role'
import { getUserSelectList } from '../../api/sat-basic/UserModel'
import { useAppStore } from '../../store/modules/app'
import { useLowCode } from '../../store/modules/lowCode'
import Search from './components/Search.vue'
import Table from './components/Table.vue'

const searchRef = ref<HTMLElement>()
// 监听Search高度
const { height } = useElementSize(searchRef)

const lowCode = useLowCode()

const appStore = useAppStore()

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  if (lowCode.userSelect?.length) {
    return
  }

  getUserSelectList().then((res) => {
    if (res.status) {
      lowCode.setUserSelect(res.info)
    }
  })
}

/**
 * 获取分组列表
 */
const groupSelectList = async () => {
  if (lowCode.groupSelect?.length) {
    return
  }

  lowCodeAPI.pageFormGroup({ systemId: appStore.systemId }).then((res) => {
    if (res.status) {
      lowCode.setGroupSelect(res.info.records)
    }
  })
}

/**
 * 获取角色列表
 */
const getRoleTreeList = async () => {
  const { status, info } = await getRoleTreeListApi()
  if (status) {
    lowCode.setRoleTreeList(info)
  }
}
onMounted(() => {
  userSelectList()
  groupSelectList()
  getRoleTreeList()
})
</script>
