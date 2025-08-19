<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="custom-honor-dialog"
      @confirm="handleSubmit"
      append-to-body
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            员工信息详情
          </div>
        </div>
      </template>
      <div class="h-[calc(100%-20px)]" ref="container">
        <div class="border-b border-(--border-dark)">
          <div class="mx-auto w-[930px]">
            <el-tabs v-model="activeTab" @tab-change="handleTabChange">
              <el-tab-pane label="基础信息" name="base" />
              <el-tab-pane label="直属领导" name="leader" />
              <el-tab-pane label="附件" name="file" />
            </el-tabs>
          </div>
        </div>

        <div class="h-[calc(100%-80px)] overflow-y-auto">
          <div class="mx-auto w-[930px]" v-auto-animate>
            <Base
              v-show="activeTab === 'base'"
              :currentUser="currentUser"
              @update-user="updateUserInfo"
              ref="baseRef"
            />
            <FileList
              v-show="activeTab === 'file'"
              :currentUser="currentUser"
            />
            <Leader
              v-show="activeTab === 'leader'"
              :currentUser="currentUser"
            />
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { defineEmits, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import { saveOrUpdateUserExtApi } from '@/api/userProfile'
import { userContractListApi } from '@/api/userProfile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import Base from './UserInfo/Base.vue'
import FileList from './UserInfo/FileList.vue'
import Leader from './UserInfo/Leader.vue'

const activeTab = ref('base')

const handleTabChange = (tab: any) => {
  activeTab.value = tab
}

const container = ref<HTMLDivElement>()

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    type.value = 'add'
    activeTab.value = 'base'
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const baseRef = ref<any>()
const resetForm = () => {
  currentUser.value = {
    attachmentList: [],
  }
  newUserInfo.value = {
    attachmentList: [],
  }
  baseRef.value.resetForm()
}

const newUserInfo = ref<any>({
  attachmentList: [],
})
const updateUserInfo = (user: any) => {
  newUserInfo.value = user
}

const handleSubmit = async () => {
  if (!currentUser.value?.userId) {
    ElMessage.error('请先选择员工')
    return
  }

  if (!newUserInfo.value.id) {
    delete newUserInfo.value.id
  }

  if (
    newUserInfo.value.userInfoEduList &&
    newUserInfo.value.userInfoEduList.length > 0
  ) {
    newUserInfo.value.userInfoEduList.forEach((item: any) => {
      if (item.id.includes('row')) {
        delete item.id
      }
    })
  }

  const res = await saveOrUpdateUserExtApi({
    ...newUserInfo.value,
    workStartDate:
      newUserInfo.value.workStartDate.length > 0 &&
      newUserInfo.value.workStartDate.length < 8
        ? newUserInfo.value.workStartDate + '-01'
        : '',
  })
  if (res.status) {
    ElMessage.success('保存成功')
    emit('refresh')
    _visible.value = false
  }
}

const type = ref<'add' | 'edit'>('add')
const currentUser = ref<any>({
  attachmentList: [],
})
onMounted(() => {
  eventbus.$on('editUserProfile', (row: any) => {
    type.value = 'edit'
    currentUser.value = {
      ...row,
      attachmentList: row.attachments ? JSON.parse(row.attachments) : [],
    }
    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('editUserProfile')
})
</script>

<style scoped lang="scss">
:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>

<style lang="scss">
.custom-honor-dialog {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }

  .el-tabs__header {
    margin-bottom: 0;

    .el-tabs__nav {
      --el-tabs-header-height: 74px;
    }
    .el-tabs__nav-wrap {
      &::after {
        display: none;
      }
    }
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}
</style>
