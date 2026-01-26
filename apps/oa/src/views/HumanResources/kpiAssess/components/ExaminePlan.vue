<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex w-full items-center gap-[10px]">
        <Button
          size="small"
          @click="addExaminePlanDialogVisible = true"
          v-auth="['新增考核计划', route, 'plan']"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增考核计划</span>
        </Button>
        <div>
          <Input
            v-model="search"
            placeholder="输入计划名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>

        <div class="flex flex-1 items-center justify-end">
          <Button size="small" @click="getList">
            <svg-icon
              icon-class="refresh"
              size="12"
              color="var(--icon-primary)"
            />
          </Button>
        </div>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        class="question-bank-container-table"
        :data="list"
        :height="height - 40"
        :scroll-y="{ enabled: true, gt: 100 }"
        align="center"
        :row-config="{ isHover: true, height: 40 }"
        show-overflow
        :loading="loading"
        border="none"
      >
        <vxe-column type="seq" width="80" title="序号" />
        <vxe-column field="name" title="计划名称" min-width="350" />
        <vxe-column field="period" title="考核期" width="100" />
        <vxe-column field="ownerNames" title="计划负责人" width="250">
          <template #default="{ row }">
            <ScrollBox
              v-if="row.ownerNames && row.ownerNames.length"
              center="center"
              :max-height="50"
            >
              <Tag
                v-for="item in row.ownerNames"
                :key="item"
                :type="item.type"
                size="small"
                effect="plain"
              >
                {{ item.name }}
              </Tag>
            </ScrollBox>
          </template>
        </vxe-column>
        <vxe-column field="pushTime" title="发布时间" sortable width="150" />
        <vxe-column field="updateTime" title="评估起止日期" width="250">
          <template #default="{ row }">
            <div class="flex items-center justify-center leading-[18px]">
              <div>{{ row.commentStartDate }}</div>
              <div class="mx-[5px]">~</div>
              <div>{{ row.commentEndDate }}</div>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="pushStatus" title="计划状态" width="100">
          <template #default="{ row }">
            <Tag
              class="leading-[18px]"
              :type="getPushStatus(row.pushStatus).type"
            >
              {{ getPushStatus(row.pushStatus).text }}
            </Tag>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="390" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="primary"
                size="small"
                text
                class="!p-[5px]"
                v-if="!isPush(row.pushStatus)"
                @click="handleEdit(row, 'edit')"
                v-auth="['新增考核计划', route, 'plan']"
              >
                <span>编辑</span>
              </Button>

              <template v-else>
                <Button
                  type="success"
                  size="small"
                  text
                  class="!p-[5px]"
                  @click="handleEdit(row, 'view')"
                  v-auth="['新增考核计划', route, 'plan']"
                >
                  <span>查看</span>
                </Button>

                <Button
                  type="primary"
                  size="small"
                  text
                  class="!p-[5px]"
                  @click="handleFillinProgress(row)"
                >
                  <span>评估进度</span>
                </Button>
              </template>

              <Button
                type="primary"
                size="small"
                text
                class="!p-[5px]"
                v-if="row.pushStatus == 1"
                v-auth="['修改评估时间', route, 'plan']"
                @click="handleEditPlanTime(row)"
              >
                <span>评估时间</span>
              </Button>

              <!-- 撤回 -->
              <Button
                type="danger"
                size="small"
                v-if="row.pushStatus == 1"
                text
                class="!p-[5px]"
                @click="handleWithdraw(row)"
                v-auth="['撤回计划', route, 'plan']"
              >
                撤回
              </Button>

              <Button
                type="warning"
                size="small"
                text
                class="!p-[5px]"
                v-if="row.pushStatus == 1"
                @click="handleArchive(row)"
                v-auth="['归档', route, 'plan']"
              >
                归档
              </Button>

              <Button
                type="primary"
                size="small"
                text
                class="!p-[5px]"
                @click="handleCopy(row)"
                v-auth="['复制', route, 'plan']"
              >
                复制
              </Button>

              <Button
                type="primary"
                size="small"
                text
                class="!p-[5px]"
                @click="handleStatistics(row)"
                v-if="row.pushStatus != 0 && row.pushStatus != 4"
              >
                统计
              </Button>

              <Button
                type="danger"
                size="small"
                text
                class="!p-[5px]"
                v-if="row.pushStatus != 5"
                @click="handleDelete(row)"
                v-auth="['删除计划', route, 'plan']"
              >
                删除
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <!-- <ClassifyDialog v-model:visible="classifyDialogVisible" :dict-type="0" /> -->

    <AddExaminePlanDialog
      v-model:visible="addExaminePlanDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="withdrawDialogVisible"
      :confirm-text="`确定`"
      :title="`确定撤回【${withdrawData?.name}】吗？`"
      :confirm-type="`warning`"
      @confirm="withdraw"
      :loading="deleteLoading"
      append-to-body
    />

    <ConfirmDialog
      v-model:visible="copyPlanDialogVisible"
      :confirm-text="`确定`"
      :title="`确定复制【${copyPlanData?.name}】吗？`"
      :confirm-type="`primary`"
      @confirm="copyPlan"
      :loading="copyPlanLoading"
      append-to-body
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定归档【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      @confirm="archive"
      :loading="deleteLoading"
      append-to-body
    />

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      :loading="deleteLoading"
      @confirm="deleteConfirm"
      append-to-body
    />

    <StatisticsDialog
      v-model:visible="statisticsDialogVisible"
      :data="statisticsData"
    />

    <FillinProgressDialog
      v-model:visible="fillinProgressDialogVisible"
      :data="fillinProgressData"
    />

    <EditPlanTimeDialog
      v-model:visible="editPlanTimeDialogVisible"
      :data="editPlanTimeData"
      @refresh="getList"
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { View } from '@element-plus/icons-vue'
import {
  archiveKpiExaminePlanApi,
  deleteExamPlanApi,
  examPlanCopyApi,
  examPlanListPageApi,
  examPlanWithdrawApi,
} from '@oa/api/kpiInd'
import { useExamStore, useKpiIndStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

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

import AddExaminePlanDialog from './AddExaminePlanDialog.vue'
import ClassifyDialog from './ClassifyDialog.vue'
import EditPlanTimeDialog from './EditPlanTimeDialog.vue'
import FillinProgressDialog from './FillinProgressDialog.vue'
import ScrollBox from './ScrollBox.vue'
import StatisticsDialog from './StatisticsDialog.vue'

const route = useRoute()

const Exam = useExamStore()
const User = useUserStore()
const KpiInd = useKpiIndStore()

const search = ref('')
const select = ref('')

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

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

// 评估进度
const fillinProgressDialogVisible = ref(false)
const fillinProgressData = ref()
const handleFillinProgress = (row: any) => {
  fillinProgressData.value = row
  fillinProgressDialogVisible.value = true
}

// 修改评估时间
const editPlanTimeDialogVisible = ref(false)
const editPlanTimeData = ref()
const handleEditPlanTime = (row: any) => {
  editPlanTimeData.value = row
  editPlanTimeDialogVisible.value = true
}

const deleteData = ref()
const deleteLoading = ref(false)
const deleteDialogVisible = ref(false)
const handleDelete = (row: any) => {
  deleteData.value = row
  deleteDialogVisible.value = true
}

const deleteConfirm = async () => {
  if (deleteLoading.value) return
  deleteLoading.value = true

  const res = await deleteExamPlanApi(deleteData.value.id)
  deleteDialogVisible.value = false
  if (res.status) {
    ElMessage.success('删除成功')
    getList()
  }
  nextTick(() => {
    setTimeout(() => {
      deleteLoading.value = false
    }, 500)
  })
}

const handleArchive = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const archive = async () => {
  deleteLoading.value = true
  const res = await archiveKpiExaminePlanApi(deleteData.value.id)
  if (res.status) {
    confirmDialogVisible.value = false
    ElMessage.success('归档成功')
    getList()
  }
  deleteLoading.value = false
}

const isPush = (status: number) => {
  return status == 1 || status == 5 || status == 4
}

const getPushStatus = (status: number): any => {
  if (status == 0) {
    return {
      type: 'info',
      text: '未发布',
    }
  }
  if (status == 1) {
    return {
      type: 'primary',
      text: '已发布',
    }
  }
  if (status == 2) {
    return {
      type: 'warning',
      text: '已撤回',
    }
  }

  if (status == 3) {
    return {
      type: 'success',
      text: '发布中',
    }
  }

  if (status == 4) {
    return {
      type: 'danger',
      text: '发布失败',
    }
  }

  if (status == 5) {
    return {
      type: 'success',
      text: '已归档',
    }
  }

  return {
    type: 'info',
    text: '-',
  }
}

// 新增考核计划
const addExaminePlanDialogVisible = ref(false)

const withdrawDialogVisible = ref(false)

const withdrawLoading = ref(false)
const withdrawData = ref()
const handleWithdraw = (row: any) => {
  withdrawData.value = row
  withdrawDialogVisible.value = true
}

const withdraw = async () => {
  withdrawLoading.value = true
  try {
    const res = await examPlanWithdrawApi(withdrawData.value.id)
    withdrawLoading.value = false
    withdrawDialogVisible.value = false
    if (res.status) {
      ElMessage.success('撤回成功')
    }
    getList()
  } catch (error) {
    withdrawLoading.value = false
  } finally {
    withdrawLoading.value = false
  }
}

const copyPlanData = ref()
const handleCopy = (row: any) => {
  copyPlanData.value = row
  copyPlanDialogVisible.value = true
}

const copyPlanDialogVisible = ref(false)
const copyPlanLoading = ref(false)
const copyPlan = async () => {
  copyPlanLoading.value = true
  const res = await examPlanCopyApi(copyPlanData.value.id)
  copyPlanLoading.value = false
  copyPlanDialogVisible.value = false
  if (res.status) {
    ElMessage.success('复制成功')
    getList()
  }
}

const statisticsDialogVisible = ref(false)
const statisticsData = ref()
const handleStatistics = (row: any) => {
  console.log(row, 'row----')
  eventbus.$emit('statisticsDialog', row)
}

const loading = ref(false)

const tableData = ref<any[]>([])

const getOwnerNames = (ownerIds: any) => {
  if (Array.isArray(ownerIds)) {
    return ownerIds.map((id: string) => {
      if (KpiInd.userNicknameMap[id]) {
        return {
          name: KpiInd.userNicknameMap[id],
          type: 'primary',
        }
      }

      if (KpiInd.userListAllMap[id]) {
        return {
          name: KpiInd.userListAllMap[id].nickname,
          type: 'warning',
        }
      }
      return {
        name: '--',
        type: 'info',
        id,
      }
    })
  }
  if (typeof ownerIds === 'string' && ownerIds.includes(']')) {
    return JSON.parse(ownerIds).map((id: string) => {
      if (KpiInd.userNicknameMap[id]) {
        return {
          name: KpiInd.userNicknameMap[id],
          type: 'primary',
          id,
        }
      }

      if (KpiInd.userListAllMap[id]) {
        return {
          name: KpiInd.userListAllMap[id].nickname,
          type: 'warning',
          id,
        }
      }
      return {
        name: '-',
        type: 'info',
        id,
      }
    })
  }

  return []
}

const getList = async () => {
  loading.value = true
  const res = await examPlanListPageApi({
    keywords: search.value,
  })

  if (res.status) {
    tableData.value = res.info.records.map((item: any) => {
      return {
        ...item,
        ownerNames: getOwnerNames(item.ownerIds),
      }
    })
  }
  loading.value = false
}

const handleEdit = (row: any, type: 'add' | 'edit' | 'view') => {
  const ownerIds = row.ownerNames
    .filter((item: any) => item.type == 'primary')
    .map((item: any) => item.id)

  eventbus.$emit('editExaminePlan', {
    ...row,
    type,
    ownerIds: JSON.stringify(ownerIds),
  })
}

const confirmDialogVisible = ref(false)

let timer: any
onMounted(() => {
  getList()
  timer = setInterval(() => {
    getList()
  }, 60 * 1000)
})

onBeforeUnmount(() => {
  clearInterval(timer)
})
</script>

<style scoped lang="scss">
.question-bank-container-table {
  background-color: var(--fill-dark);
  :deep(.vxe-cell) {
    // height: auto !important;
  }
}

:deep(.vxe-table--render-wrapper) {
  color: var(--text-primary);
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

// 表格滚动条样式
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
  }
}

:deep(.btns) {
  button {
    margin-left: 5px;
  }
}
</style>
