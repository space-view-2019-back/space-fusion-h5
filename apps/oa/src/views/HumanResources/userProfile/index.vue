<template>
  <div class="exam-container text-sm">
    <Tabs v-model="activeTab" class="h-full" @tab-change="handleTabChange">
      <TabPane label="花名册" name="userProfile" class="h-full">
        <UserProfile
          class="h-full p-[8px]"
          v-if="activeTab === 'userProfile'"
        />
      </TabPane>

      <TabPane label="荣誉档案" name="honor" class="h-full">
        <Honor class="h-full p-[8px]" v-if="activeTab === 'honor'" />
      </TabPane>

      <TabPane label="员工证书" name="certificate" class="h-full">
        <Certificate
          class="h-full p-[8px]"
          v-if="activeTab === 'certificate'"
        />
      </TabPane>

      <!-- 合同管理 -->
      <TabPane label="合同管理" name="contract" class="h-full">
        <Contract class="h-full p-[8px]" v-if="activeTab === 'contract'" />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import { deptListApi } from '@/api/sat-basic/dept'
import { getUserSelectList } from '@/api/sat-basic/UserModel'
import { getRoleListApi, getSourceListApi } from '@/api/sat-basic/UserModel'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import Certificate from './component/Certificate.vue'
import Contract from './component/Contract.vue'
import Honor from './component/Honor.vue'
import UserProfile from './component/UserProfile.vue'

const User = useUserStore()
const Profile = useProfileStore()

const activeTab = ref('userProfile')

// 获取题库分类
const getCategory = async () => {
  // const res = await getLevelDictListApi(0)
  // if (!res.info) {
  //   return
  // }
  // Exam.setClassifyList(res.info)
  // const map = convertTreeToMap(res.info)
  // Exam.setClassifyMap(map)
}

const getRoleList = async () => {
  const res = await getRoleListApi()
  User.setRoleList(res.info)
}

/**
 * 获取来源列表
 */
const getSourceList = async () => {
  const res = await getSourceListApi()
  if (res.status) {
    User.setSourceList(res.info)
  }
}
const taskId = ref<any>('')
const handleTabChange = () => {
  // TODO: Handle tab change if needed
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    Profile.setUserSelect(res.info)
  }
}

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    Profile.setDeptList(res.info)
  }
}

onMounted(() => {
  userSelectList()
  getRoleList()
  getSourceList()
  getDeptList()
})
</script>

<style scoped lang="scss">
.exam-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
