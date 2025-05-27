<template>
  <div
    v-if="data.id"
    class="knowledge-card h-[198px] flex-1 cursor-pointer rounded-[8px] bg-(--bg-page) px-[20px] py-[4px]"
    @click="handleDocLength"
  >
    <div class="flex h-[40px] w-full items-center justify-between py-[8px]">
      <span class="text-base">{{ data.name }}</span>

      <Popover
        placement="right"
        trigger="hover"
        :offset="20"
        popper-class="!py-[8px] !px-0"
        v-model:visible="popoverVisible"
      >
        <div class="px-[20px]">
          <div
            class="h-[32px] cursor-pointer py-[4px] leading-[22px] hover:text-(--primary-color)"
            v-if="data.canEdit"
            @click.stop="handleEdit"
          >
            编辑
          </div>
          <div
            class="h-[32px] cursor-pointer py-[4px] leading-[22px] hover:text-(--error-color)"
            v-if="data.canEdit"
            @click.stop="handleDelete"
          >
            删除
          </div>
        </div>
        <template #reference>
          <svg-icon
            v-if="data.canEdit"
            icon-class="more"
            size="16"
            color="var(--icon-regular)"
            class="cursor-pointer"
            @click.stop
          />
        </template>
      </Popover>
    </div>
    <div class="h-[110px] w-full py-[8px]">
      <div class="time h-[22px]">
        <Tag
          type="primary"
          size="small"
          class="mr-[8px] !h-[22px]"
          effect="light"
        >
          <span class="text-sm">{{ getTime(data.updateTime) }}</span>
        </Tag>
      </div>
      <div
        class="mt-[12px] line-clamp-3 overflow-hidden text-xs leading-[20px] text-(--text-placeholder)"
      >
        {{ data.remark }}
      </div>
    </div>
    <div class="flex h-[40px] w-full items-center justify-between py-[8px]">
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
            class="overflow-hidden !rounded-full border-[1px] border-(--border-dark)"
            :style="{
              transform: `translateX(-${index * 30}%)`,
            }"
            v-if="index < 5"
          />
          <div
            v-else
            class="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full bg-(--form-label) text-xs hover:bg-(--fill-dark)"
            :style="{
              transform: `translateX(-${index * 30}%)`,
            }"
            @click="handleEdit"
          >
            +{{ data._collaboratorIds.length - 5 }}
          </div>
        </div>
      </div>

      <!-- 文件数量 -->
      <div class="flex cursor-pointer items-center">
        <svg-icon icon-class="文件数量" size="18" color="var(--icon-regular)" />
        <span class="ml-[8px] text-xs text-(--text-regular)">
          {{ data.fileNum }}
        </span>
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

  <div
    v-else
    class="knowledge-card h-[198px] flex-1 cursor-pointer rounded-[8px] bg-(--bg-page) px-[20px] py-[4px] opacity-0"
  ></div>
</template>
<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Popover, Tag } from '@monorepo/ui'

import Avatar from '@/components/Avatar.vue'

import { deleteRegDataset } from '@/api/reg-dataset'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

const DataBaseStore = useDataBaseStore()
const props = defineProps<{ data: any }>()

const handleEdit = () => {
  popoverVisible.value = false
  eventbus.$emit('knowledgeBaseEdit', props?.data)
}

const popoverVisible = ref(false)

const confirmDialogVisible = ref(false)

const handleDelete = () => {
  popoverVisible.value = false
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
    eventbus.$emit('updateDataBaseList')
  }
  confirmDialogVisible.value = false
  deleteLoading.value = false
}

const handleDocLength = () => {
  if (props.data.initStatus == 0) {
    ElMessage.warning('知识库初始化中，请稍后再试')
    return
  }
  localStorage.setItem(
    'knowledgeBaseFileListDialog',
    JSON.stringify(props.data)
  )
  eventbus.$emit('knowledgeBaseFileListDialog', props.data)
}

// 返回时间
const getTime = (time: string) => {
  if (!time) return ''
  return time.replace(/-/g, '/')
}
</script>

<style scoped lang="scss">
.knowledge-card {
  box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.25);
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
