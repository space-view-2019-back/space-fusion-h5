<template>
  <div ref="examPanelContainer" class="h-full">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button size="small" @click="addTestPaperDialogVisible = true">
          <el-icon class="rotate-[44deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增试卷</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入试卷名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>
      </div>
      <div>
        <Button size="small" @click="classifyDialogVisible = true">
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">考试分类设置</span>
        </Button>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        :row-config="{ isHover: true }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column field="seq" type="seq" width="70" />
        <vxe-column field="name" title="试卷名称" />
        <vxe-column field="type" title="试卷类型" width="200">
          <template #default="{ row }">
            <Tag
              :type="row.type == TestPaperType.FIXED ? 'success' : 'warning'"
              size="small"
            >
              {{ row.type == TestPaperType.FIXED ? '固定试卷' : '随机试卷' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="totalQuestion" title="总题数" width="100" />
        <vxe-column field="duration" title="考试时长" width="100">
          <template #default="{ row }">{{ row.duration / 60 }}分钟</template>
        </vxe-column>
        <vxe-column field="totalScore" title="总分数" width="100" />
        <vxe-column field="passScore" title="及格分数" width="100" />
        <!-- <vxe-column field="status" title="状态"></vxe-column> -->
        <vxe-column field="createTime" title="创建时间" width="240" />
        <vxe-column field="updateTime" title="更新时间" width="240" />

        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handlePush(row)"
              >
                <el-icon
                  class="rotate-[44deg]"
                  size="13"
                  color="var(--icon-primary)"
                >
                  <CloseBold />
                </el-icon>
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleEdit(row)"
              >
                <svg-icon
                  icon-class="edit"
                  size="22"
                  color="var(--icon-primary)"
                />
              </Button>

              <Switch
                size="small"
                v-model="row.status"
                class="!ml-[10px]"
                :active-value="1"
                :inactive-value="0"
                @change="handleStatus(row)"
              />

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleDelete(row)"
              >
                <svg-icon
                  icon-class="remove"
                  size="22"
                  color="var(--error-color)"
                />
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <AddTestPaperDialog
      v-model:visible="addTestPaperDialogVisible"
      @refresh="getTestList"
    />

    <ClassifyDialog v-model:visible="classifyDialogVisible" :dictType="1" />

    <PushTestPaperDialog v-model:visible="pushTestPaperDialogVisible" />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteTestPaper"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import {
  CloseBold,
  Plus,
  Promotion,
  Search,
  Setting,
} from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  ConfirmDialog,
  Input,
  Select,
  SelectOption,
  Switch,
  Tag,
} from '@monorepo/ui'

import {
  deleteTestPaperApi,
  getTestListApi,
  updateTestPaperStatusApi,
} from '@/api/exam'
import { TestListRecord } from '@/api/exam/types'
import eventbus from '@/utils/eventbus'

import { TestPaperType } from '../enum'
import AddTestPaperDialog from './AddTestPaperDialog.vue'
import ClassifyDialog from './ClassifyDialog.vue'
import PushTestPaperDialog from './PushTestPaperDialog.vue'

const addTestPaperDialogVisible = ref(false)

const classifyDialogVisible = ref(false)

const examPanelContainer = ref<any>(null)
const { height } = useElementSize(examPanelContainer)

const search = ref('')
const loading = ref(false)
const getTestList = async () => {
  loading.value = true
  const res = await getTestListApi(search.value)
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

onMounted(() => {
  getTestList()
})

const tableData = ref<TestListRecord[]>([])

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.name, search.value)) {
      return item
    }
  })
})

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const deleteTestPaper = async () => {
  deleteLoading.value = true
  const res = await deleteTestPaperApi(deleteData.value.id)
  if (res.status) {
    ElMessage.success('删除成功')
    confirmDialogVisible.value = false
    getTestList()
  }
  deleteLoading.value = false
}

const handleEdit = (row: any) => {
  eventbus.$emit('editTestPaper', row)
}

onBeforeUnmount(() => {
  eventbus.$off('editTestPaper')
  eventbus.$off('pushTestPaper')
})

const pushTestPaperDialogVisible = ref(false)
const handlePush = (row: any) => {
  eventbus.$emit('pushTestPaper', row)
}

const handleStatus = async (row: any) => {
  const res = await updateTestPaperStatusApi({
    id: row.id,
    status: row.status,
  })
  if (res.status) {
    ElMessage.success('操作成功')
    getTestList()
  }
}
</script>

<style scoped lang="scss">
:deep(.btns) {
  button {
    margin-left: 5px;
  }
}

:deep(.vxe-table--render-wrapper) {
  background-color: var(--fill-dark);
  .vxe-header--column {
    background-color: var(--info-color);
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
