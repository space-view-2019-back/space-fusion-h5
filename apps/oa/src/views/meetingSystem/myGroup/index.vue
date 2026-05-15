<template>
  <div class="flex h-full flex-col overflow-hidden">
    <SearchGroupBar
      @add="openAddGroup"
      @search="handleSearch"
      @filterViewType="handleFilterViewType"
    />
    <GroupList
      :data="filteredGroupList"
      @edit="handleEdit"
      @delete="handleDelete"
    />
    <AddGroupDialog
      v-model:visible="addVisible"
      :form="addGroupForm"
      :rules="addGroupRules"
      :form-ref="addGroupFormRef"
      @submit="submit"
    />
  </div>
</template>

<script setup lang="ts">
import { ViewTypeEnum } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { useMeetingSystemStore } from '@oa/store'

import PinyinMatch from 'pinyin-match'
import { computed, ref } from 'vue'

import AddGroupDialog from './components/AddGroupDialog.vue'
import GroupList from './components/GroupList.vue'
import SearchGroupBar from './components/SearchGroupBar.vue'
import useMyGroup from './hooks/useMyGroup'

const {
  myGroupList,
  addVisible,
  addGroupForm,
  addGroupRules,
  addGroupFormRef,
  submit,
  handleEdit,
  handleDelete,
  openAddGroup,
} = useMyGroup()

const searchName = ref('')
const filterViewType = ref<number | undefined>(undefined)

const filteredGroupList = computed(() => {
  let list = myGroupList.value

  if (filterViewType.value !== undefined) {
    list = list.filter((item) => item.viewType === filterViewType.value)
  }

  if (searchName.value) {
    list = list.filter((item) =>
      PinyinMatch.match(item.groupName, searchName.value)
    )
  }

  // 公开群组排在前面，个人群组排在后面
  return [
    ...list.filter((item) => item.viewType === ViewTypeEnum.PUBLIC),
    ...list.filter((item) => item.viewType === ViewTypeEnum.PRIVATE),
  ]
})

const handleSearch = (name: string) => {
  searchName.value = name
}

const handleFilterViewType = (viewType: number | undefined) => {
  filterViewType.value = viewType
}

// 获取所有用户下拉列表
const getAllUserMap = async () => {
  const { status, info } = await getUserSelectList()
  if (status) {
    useMeetingSystemStore().setUserSelect(info)
  }
}
getAllUserMap()
</script>

<style lang="scss" scoped>
</style>