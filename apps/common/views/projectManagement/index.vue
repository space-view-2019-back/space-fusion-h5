<template>
  <!-- 团队列表 -->
  <div class="project-management-container">
    <SystemSelect :selectList="selectList" />
    <DetailsInfo :selectList="selectList" />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'

import { deptListApi } from '../../api/sat-basic/dept'
import {
  getAdminListApi,
  selectListApi,
  SystemVo,
} from '../../api/sat-basic/System'
import SystemSelect from '../../components/SystemSelect.vue'
import { useAppStore, useUserStore } from '../../store'
import DetailsInfo from './components/DetailsInfo.vue'

const app = useAppStore()
const userStore = useUserStore()

userStore.getUserListAndMap()

const selectList = ref<SystemVo[]>([])

const getSystemList = async () => {
  const res = await getAdminListApi()
  if (res.status) {
    selectList.value = res.info
    if (!app.selectSystemId) {
      app.selectSystemId = app.systemId
    }
  }
}

getSystemList()

/**
 * 获取部门列表
 */
onMounted(() => {
  getDeptList()
})
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    useUserStore().setDeptList(res.info)
  }
}
</script>

<style lang="scss" scoped>
.project-management-container {
  display: flex;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
}
</style>
