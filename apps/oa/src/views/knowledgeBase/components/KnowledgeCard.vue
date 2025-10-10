<template>
  <div
    v-if="data.id"
    :class="[data.adminShow ? 'bg-(--knowledge-card-bg)' : '']"
    class="knowledge-card h-[188px] flex-1 cursor-pointer rounded-[8px] bg-(--bg-page) py-[12px]"
    @click="handleDocLength"
    :id="'editableContent' + data.id"
    @contextmenu="handleContextMenu"
  >
    <!-- 自定义右键菜单 -->
    <div :id="'customMenu' + data.id" class="custom-menu">
      <div class="menuItem select-none" @click.stop="handleEdit">编辑</div>
      <div class="menuItem select-none" @click.stop="handleDelete">删除</div>
    </div>

    <div class="w-full">
      <div class="h-0 w-[calc(100%-180px)]" ref="titleDom"></div>
      <!-- 标题 -->
      <div
        class="mb-[16px] flex h-[58px] w-full items-center px-[20px] py-[8px]"
      >
        <div class="flex w-[calc(100%-88px)] items-center">
          <div
            class="knowledge-card flex h-[28px] w-[28px] items-center justify-center rounded-[4px] bg-(--fill-base)"
          >
            <svg-icon
              icon-class="叶子"
              size="16"
              color="var(--icon-regular)"
              class="cursor-pointer"
              @click.stop
            />
          </div>
          <div class="ml-[16px] w-full">
            <div
              :style="{ width: width + 'px' }"
              class="overflow-hidden text-base text-ellipsis whitespace-nowrap"
            >
              {{ data.name }}
            </div>
            <div
              :style="{ width: width + 'px' }"
              class="overflow-hidden text-xs text-ellipsis whitespace-nowrap text-(--text-placeholder)"
            >
              {{ data.remark }}
            </div>
          </div>
        </div>
        <div class="flex w-[88px] items-center justify-end">
          <div
            v-if="data.createUserId"
            class="flex items-center"
            :style="{
              transform: `translateX(${24 * 0.15 * data._collaboratorIds.length}%)`,
            }"
          >
            <div
              v-for="(item, index) in data._collaboratorIds"
              :key="item"
              :class="{ hidden: index > 4 }"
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
                v-if="index < 4"
              />
              <div
                v-else
                class="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full bg-(--form-label) text-xs hover:bg-(--fill-dark)"
                :style="{
                  transform: `translateX(-${index * 30}%)`,
                }"
                @click="handleEdit"
              >
                +{{ data._collaboratorIds.length - 4 }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 内容 -->
      <div class="h-[90px] px-[20px] pt-[8px]">
        <!-- 进度条 -->
        <div class="mb-[20px] h-[8px] w-full">
          <Progress
            :percentage="Number(Number((data.progress || 0) * 100).toFixed(2))"
            status="success"
            class="file-progress-bar"
          >
            <div class="text-right text-xs">
              {{ Number(Number((data.progress || 0) * 100).toFixed(2)) }}%
            </div>
          </Progress>
        </div>

        <div class="h-[56px] overflow-hidden">
          <div class="mb-[8px] flex h-[24px] items-center">
            <div class="flex w-[150px] items-center">
              <svg-icon
                icon-class="user-2"
                size="16"
                color="var(--icon-primary)"
                class="cursor-pointer"
              />
              <div class="ml-[8px]">创建人员</div>
              <div class="ml-[16px] text-base">
                {{ DataBaseStore.userNicknameMap[data.createUserId] }}
              </div>
            </div>
            <div class="flex flex-1 items-center justify-end">
              <svg-icon
                icon-class="create-time"
                size="16"
                color="var(--icon-primary)"
                class="cursor-pointer"
              />
              <div class="ml-[8px]">创建时间</div>
              <div class="ml-[16px] w-[170px] text-base">
                {{ data.createTime }}
              </div>
            </div>
          </div>
          <div class="flex h-[24px] items-center">
            <div class="flex w-[150px] items-center">
              <svg-icon
                icon-class="file"
                size="16"
                color="var(--icon-primary)"
                class="cursor-pointer"
              />
              <div class="ml-[8px]">文档数量</div>
              <div class="ml-[16px] text-base">{{ data.fileNum || 0 }}</div>
            </div>
            <div class="flex flex-1 items-center justify-end">
              <svg-icon
                icon-class="update-time"
                size="16"
                color="var(--icon-primary)"
                class="cursor-pointer"
              />
              <div class="ml-[8px]">更新时间</div>
              <div class="ml-[16px] w-[170px] text-base">
                {{ data.updateTime }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- <div class="flex h-[40px] w-full items-center justify-between py-[8px]">
      <span class="text-base">{{ data.name }}</span>
    </div> -->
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
    class="knowledge-card h-[198px] flex-1 rounded-[8px] bg-(--bg-page) py-[4px] opacity-0"
  ></div>
</template>
<script setup lang="ts">
import { deleteRegDataset } from '@oa/api/reg-dataset'
import Avatar from '@oa/components/Avatar.vue'
import { useAppStore, useDataBaseStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Popover, Progress, Tag } from '@monorepo/ui'

const DataBaseStore = useDataBaseStore()
const props = defineProps<{ data: any }>()
const AppStore = useAppStore()
const handleEdit = () => {
  popoverVisible.value = false

  const data = {
    id: '1936985729206874114',
    datasetOutId: 'ebbad6ac4fdf11f0ac9aaab24d77ea6f',
    name: 'Java后端日常开发知识库',
    remark: 'Java后端日常开发知识库',
    createUserId: '1899634017801170946',
    createTime: '2025-06-23 11:12:39',
    updateUserId: '1555462090354814979',
    updateTime: '2025-10-09 18:32:37',
    collaboratorIds: '["1899634017801170946","1555462090354814970"]',
    viewerIds:
      '["1555462090354814979","1899634017801170946","1555462090354814970"]',
    fileNum: 6,
    initStatus: 1,
    canEdit: true,
    progress: 1,
    adminShow: false,
  }

  eventbus.$emit('knowledgeBaseEdit', data)
  hideCustomMenu()
}

const hideCustomMenu = () => {
  if (customMenu.value) {
    customMenu.value.style.display = 'none'
  }
}

const popoverVisible = ref(false)

const confirmDialogVisible = ref(false)
const handleDelete = () => {
  popoverVisible.value = false
  confirmDialogVisible.value = true
  hideCustomMenu()
}

const deleteLoading = ref(false)
const DeleteDataBase = async () => {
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

let customMenu = ref<any>(null)
const handleContextMenu = (event: MouseEvent) => {
  if (!props.data.canEdit) {
    return
  }

  event.preventDefault()
  customMenu.value = document.getElementById(`customMenu${props.data.id}`)

  if (customMenu.value) {
    // 获取鼠标的位置
    customMenu.value.style.left = `${event.pageX}px`
    customMenu.value.style.top = `${event.pageY}px`

    customMenu.value.style.display = 'block'
    document.querySelectorAll('.custom-menu').forEach((item: any) => {
      if (item != customMenu.value && item) {
        item.style.display = 'none'
      }
    })
    document.body.appendChild(customMenu.value)

    document.addEventListener('click', () => {
      customMenu.value.style.display = 'none'
    })
  }
}

const titleDom = ref<any>(null)
const { width } = useElementSize(titleDom)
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

.custom-menu {
  display: none;
  position: fixed;
  background: white;
  border: 1px solid var(--border-dark);
  box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.2);
  padding: 10px 0;
  width: 130px;
  border-radius: 12px;
  background-color: var(--fill-dark);

  .menuItem {
    color: var(--text-primary);
    height: 32px;
    line-height: 32px;
    cursor: pointer;
    padding: 0 8px;
    &:hover {
      color: var(--primary-color);
      background-color: var(--fill-light);
    }
  }
}

.file-progress-bar {
  &.is-success {
    :deep(.el-progress-bar__inner) {
      background-color: var(--success-color) !important;
    }
  }
}
</style>
