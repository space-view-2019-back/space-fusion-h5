<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="custom-profile-dialog"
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
      <div
        class="h-[calc(100%-20px)]"
        ref="container"
        :class="{ 'use-vxe-loading': loading }"
      >
        <div class="border-b border-(--border-dark)">
          <div class="mx-auto w-[930px]">
            <el-tabs v-model="activeTab" @tab-change="handleTabChange">
              <el-tab-pane label="基础信息" name="base" />
              <el-tab-pane label="员工证书" name="certificate" />
              <el-tab-pane label="荣誉档案" name="honor" />
              <el-tab-pane label="合同管理" name="contract" />
              <el-tab-pane label="直属领导" name="leader" />
              <div v-auth="['文件上传', route, 'userProfile']">
                <el-tab-pane label="附件" name="file" />
              </div>
            </el-tabs>
          </div>
        </div>

        <div class="flex h-[calc(100%-80px)] overflow-y-auto">
          <div class="mx-auto w-[930px]" v-auto-animate>
            <!-- 基本信息 -->
            <Base
              v-show="activeTab === 'base'"
              :currentUser="currentUser"
              @update-user="updateUserInfo"
              ref="baseRef"
            />
            <!-- 证书 -->
            <div v-show="activeTab === 'certificate'">
              <div v-for="(item, index) in certificateList" :key="index">
                <Certificate
                  :currentUser="currentUser"
                  :certificate="item"
                  :disabled="type === 'edit'"
                />
              </div>

              <div v-if="!certificateList.length" class="pt-[10vh] text-center">
                暂无数据
              </div>
            </div>
            <!-- 荣誉档案 -->
            <div v-show="activeTab === 'honor'">
              <div v-for="(item, index) in honorList" :key="index">
                <Honor
                  :currentUser="currentUser"
                  :honor="item"
                  :disabled="type === 'edit'"
                />
              </div>

              <div v-if="!honorList.length" class="pt-[10vh] text-center">
                暂无数据
              </div>
            </div>
            <!-- 合同 -->
            <div v-show="activeTab === 'contract'">
              <div v-for="(item, index) in contractList" :key="index">
                <Contract
                  :currentUser="currentUser"
                  :contract="item"
                  :disabled="type === 'edit'"
                />
              </div>

              <div v-if="!contractList.length" class="pt-[10vh] text-center">
                暂无数据
              </div>
            </div>
            <!-- 附件列表 -->
            <FileList
              v-show="activeTab === 'file'"
              :currentUser="currentUser"
              :honorList="honorList"
              :contractList="contractList"
              :certificateList="certificateList"
              @complete="handleUploadComplete"
            />
            <!-- 直属领导 -->
            <Leader
              v-show="activeTab === 'leader'"
              :activeTab="activeTab"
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

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import { saveOrUpdateUserExtApi } from '@oa/api/userProfile'
import {
  userAwardListPageApi,
  userCertificateListApi,
  userContractListApi,
} from '@oa/api/userProfile'
import eventbus from '@oa/utils/eventbus'

import Base from './UserInfo/Base.vue'
import Certificate from './UserInfo/Certificate.vue'
import Contract from './UserInfo/Contract.vue'
import FileList from './UserInfo/FileList.vue'
import Honor from './UserInfo/Honor.vue'
import Leader from './UserInfo/Leader.vue'

const route = useRoute()

const activeTab = ref('base')

const honorList = ref<any[]>([])
const contractList = ref<any[]>([])
const certificateList = ref<any[]>([])

const loading = ref(false)

const getUserResource = async () => {
  loading.value = true
  try {
    if (currentUser.value?.userId) {
      const res = await userAwardListPageApi({
        nickname: currentUser.value.nickname,
        userId: currentUser.value.userId,
      })

      if (res.status) {
        honorList.value = res.info.records
      }
    }

    if (currentUser.value?.userId) {
      const res = await userContractListApi({
        nickname: currentUser.value.nickname,
        userId: currentUser.value.userId,
      })

      if (res.status) {
        contractList.value = res.info.records
      }
    }

    if (currentUser.value?.userId) {
      const res = await userCertificateListApi({
        nickname: currentUser.value.nickname,
        userId: currentUser.value.userId,
      })

      if (res.status) {
        certificateList.value = res.info.records
      }
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = async (tab: any) => {
  activeTab.value = tab
}

const handleUploadComplete = async (resList: any[]) => {
  // 刷新接口使用的数据
  newUserInfo.value.attachmentList = [
    ...resList,
    ...newUserInfo.value.attachmentList,
  ]

  // 回显数据
  currentUser.value.attachmentList = [
    ...resList,
    ...currentUser.value.attachmentList,
  ]

  try {
    // 调用接口保存
    const query = {
      ...newUserInfo.value,
      workStartDate:
        newUserInfo.value.workStartDate?.length > 0 &&
        newUserInfo.value.workStartDate?.length < 8
          ? newUserInfo.value.workStartDate + '-01'
          : '',
    }

    if (!query.id) {
      delete query.id
    }

    const res = await saveOrUpdateUserExtApi(query)

    if (res.status) {
      ElMessage.success('上传成功')
      emit('refresh')
    }
  } catch (error) {
    console.log(error)
    ElMessage.warning('上传失败')
  }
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
  console.log('resetForm')

  currentUser.value = {
    attachmentList: [],
  }
  newUserInfo.value = {
    attachmentList: [],
  }
  honorList.value = []
  contractList.value = []
  certificateList.value = []
  baseRef.value?.resetForm()
}

const newUserInfo = ref<any>({
  attachmentList: [],
})
const updateUserInfo = (user: any) => {
  console.log(user, '111')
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
      newUserInfo.value.workStartDate?.length > 0 &&
      newUserInfo.value.workStartDate?.length < 8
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

    setTimeout(() => {
      getUserResource()
    }, 500)

    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('editUserProfile')
})
</script>

<style scoped lang="scss">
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
.custom-profile-dialog {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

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
