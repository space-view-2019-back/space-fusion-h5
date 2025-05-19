<template>
  <div
    class="knowledge-card flex w-[calc(25%-10px)] flex-col rounded-xl bg-white p-[8px] shadow-sm transition-all duration-300"
  >
    <div class="flex h-[32px] w-full items-center justify-between">
      <div class="flex items-center">
        <svg-icon
          icon-class="知识库名称"
          size="16"
          color="var(--icon-primary)"
        />
        <span class="ml-[8px] text-base">{{ data.name }}</span>
      </div>
      <div class="btns" v-if="data.canEdit">
        <Button type="info" text @click.stop="handleEdit">
          <svg-icon icon-class="edit" size="20" color="var(--success-color)" />
        </Button>

        <Button type="info" text @click.stop="handleDelete">
          <svg-icon icon-class="remove" size="20" color="var(--error-color)" />
        </Button>
      </div>
    </div>
    <div
      class="relative mb-[6px] flex h-[52px] items-center text-sm text-gray-500"
    >
      <div
        class="doc-length flex w-[40%] cursor-pointer rounded-[4px] bg-(--fill-base) px-[8px] py-[4px] hover:bg-(--fill-dark)"
        @click.stop="handleDocLength"
      >
        <div class="flex-1">
          <div class="text-base text-(--text-primary)">{{ data.fileNum }}</div>
          <div class="text-xs text-(--text-placeholder)">文档数量</div>
        </div>
        <div
          class="flex h-[40px] w-[40px] items-center justify-center rounded-[4px] bg-(--bg-page)"
        >
          <svg-icon icon-class="叶子" size="26" color="var(--icon-primary)" />
        </div>
      </div>

      <div
        class="update-time ml-[8px] flex w-[60%] rounded-[4px] bg-(--fill-base) px-[8px] py-[4px]"
      >
        <div class="flex-1">
          <div class="text-base text-(--text-primary)">
            {{ data.updateTime }}
          </div>
          <div class="text-xs text-(--text-placeholder)">更新时间</div>
        </div>
        <div
          class="flex h-[40px] w-[40px] items-center justify-center rounded-[4px] bg-(--bg-page)"
        >
          <svg-icon icon-class="时间" size="26" color="var(--icon-primary)" />
        </div>
      </div>
      <div
        class="absolute bottom-[-8px] left-[-12px] h-[2px] w-[calc(100%+22px)] bg-(--fill-dark)"
      ></div>
    </div>

    <div class="mt-[10px] flex h-[24px] items-center justify-between">
      <div class="h-[16px] text-xs">管理员</div>
      <div v-if="data.createUserId" class="flex items-center">
        <div
          v-for="(item, index) in data._collaboratorIds"
          :key="item"
          :class="{ hidden: index > 5 }"
          class="h-[24px]"
        >
          <Avatar
            :label="DataBaseStore.userNicknameMap[item]"
            :src="DataBaseStore.userMap[item]?.key"
            :size="24"
            class="mr-[4px]"
            v-if="index < 5"
          />
          <div
            v-else
            class="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-[4px] bg-(--fill-base) hover:bg-(--fill-dark)"
            @click="handleEdit"
          >
            +{{ data._collaboratorIds.length - 5 }}
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定删除【${data?.name}】吗？`"
      :confirm-text="`确定`"
      :confirm-type="`danger`"
      @confirm="DeleteDataBase"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog } from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { deleteRegDataset } from '@/api/reg-dataset'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

const DataBaseStore = useDataBaseStore()
const props = defineProps<{ data: any }>()

const handleEdit = () => {
  eventbus.$emit('knowledgeBaseEdit', props?.data)
}

const confirmDialogVisible = ref(false)

const handleDelete = () => {
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const DeleteDataBase = async () => {
  console.log('DeleteDataBase')
  deleteLoading.value = true
  const res = await deleteRegDataset([props?.data?.id])
  if (res.status) {
    ElMessage.success('删除成功')
    eventbus.$emit('getRegDatasetList')
  }
  confirmDialogVisible.value = false
  deleteLoading.value = false
}

const handleDocLength = () => {
  localStorage.setItem(
    'knowledgeBaseFileListDialog',
    JSON.stringify(props.data)
  )
  eventbus.$emit('knowledgeBaseFileListDialog', props.data)
}

// 返回时间
const formatTime = (time: string) => {
  if (!time) return ''
  return time.replace(/-/g, '/')
}
</script>

<style scoped lang="scss">
.knowledge-card {
  background-color: var(--bg-page);

  &:hover {
    // background-color: var(--border-dark);
  }
}

.btns {
  :deep(button) {
    padding: 4px;
    height: auto !important;
    margin-left: 0;
  }
}

:deep(.avatar-user-name) {
  margin-bottom: 0 !important;
}
</style>
