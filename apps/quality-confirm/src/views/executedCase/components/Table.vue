<template>
  <div ref="tableRef" class="h-full">
    <vxe-table
      ref="Table"
      align="center"
      :data="tableDataList"
      :height="height - 10"
      :loading="loading"
      :row-config="{ isHover: true }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
      :auto-resize="false"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column
        field="executionTitle"
        title="执行标题"
        min-width="160"
        resizable
      />

      <vxe-column field="remark" title="备注" min-width="160">
        <template #default="{ row }">
          <span>{{ row.remark }}</span>
        </template>
      </vxe-column>
      <vxe-column field="createAt" title="创建时间" width="160" />
      <vxe-column field="createBy" title="创建人" width="160">
        <template #default="{ row }">
          <Tag>{{ QCStore.userNicknameMap[row.createBy] }}</Tag>
        </template>
      </vxe-column>
      <vxe-column field="approvalStatus" title="审批状态" width="80">
        <template #default="{ row }">
          <Tag
            :type="row.approvalStatus == '1' ? 'success' : 'primary'"
            size="small"
          >
            {{ row.approvalStatus == '1' ? '已完成' : '进行中' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="action" title="操作" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button type="primary" size="small" @click="handleDetail(row)">
              详情
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <InfoDialog
      v-model:visible="infoDialogVisible"
      :processPlanDefinition="processPlanDefinition"
    />
  </div>
</template>

<script setup lang="ts">
import {
  getExecutedCaseListApi,
  getProcessPlanExecutionNodeApprovalStatusDetailApi,
} from '@quality/api/process'
import { ExecutedCaseListRecord } from '@quality/api/process/types'
import { useAppStore } from '@quality/store'
import { useProcessPlanningStore } from '@quality/store/modules/processPlanning'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'
import { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import InfoDialog from './InfoDialog.vue'

const QCStore = useProcessPlanningStore()
const app = useAppStore()

const Table = ref<VxeTableInstance>()
const timer = ref<any>()
const tableData = ref<ExecutedCaseListRecord[]>([])
const loading = ref(false)

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const infoDialogVisible = ref(false)
const processPlanDefinition = ref<any>(null)

const getList = async () => {
  loading.value = true
  const res = await getExecutedCaseListApi()
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

const handleDetail = async (row: ExecutedCaseListRecord) => {
  const res = await getProcessPlanExecutionNodeApprovalStatusDetailApi(row.id)
  if (res.status) {
    infoDialogVisible.value = true
    console.log(res.info, '---')
    if (!res.info) {
      return
    }

    processPlanDefinition.value = {
      ...res.info,
      processPlanNodeList: res.info.processPlanNodeList.map((item: any) => ({
        ...item,
        processPlanNodeJoinList: item.processPlanNodeJoinList.map((j: any) => ({
          ...j,
          approveUserIdList: JSON.parse(j.approveUserIds),
          checkRecordUserIdList: JSON.parse(j.checkRecordUserIds),
          reviewUserIdList: JSON.parse(j.reviewUserIds),
        })),
      })),
    }
  }
}

const search = ref('')
const tableDataList = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    if (PinyinMatch.match(item.executionTitle, search.value)) {
      return item
    }
  })
})

watch([() => app.containerSize.width], () => {
  clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    Table.value?.recalculate(true)
  }, 200)
})

onMounted(() => {
  getList()

  eventbus.$on('searchExecutedCaseList', (data: any) => {
    search.value = data.searchContent
  })
})

onBeforeUnmount(() => {
  eventbus.$off('searchExecutedCaseList')
})
</script>

<style scoped lang="scss"></style>
