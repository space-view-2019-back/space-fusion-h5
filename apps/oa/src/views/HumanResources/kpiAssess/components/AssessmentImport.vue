<template>
  <div ref="importContainer" class="assessment-import-container">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <div>
          <Input
            v-model="planName"
            placeholder="输入计划名称"
            size="small"
            :prefix-icon="Search"
            clearable
          />
        </div>
        <div>
          <Button size="small" @click="getList">
            <svg-icon
              icon-class="refresh"
              size="12"
              color="var(--icon-primary)"
            />
          </Button>
        </div>
      </div>

      <div>
        <Button
          size="small"
          @click="handleImportClick"
          v-auth="['考核导入', route, 'import']"
        >
          <el-icon><Upload /></el-icon>
          <span>导入KPI</span>
        </Button>
        <Button
          size="small"
          @click="addRecord"
          v-auth="['考核导入新增', route, 'import']"
        >
          <el-icon class="rotate-45"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增记录</span>
        </Button>
      </div>
    </div>

    <div class="mt-[12px]">
      <vxe-table
        class="assessment-import-table"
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
        <vxe-column field="planName" title="计划名称" min-width="200" />
        <vxe-column field="period" title="考核周期" width="220">
          <template #default="{ row }">
            <div class="flex justify-center">
              <div>{{ row.examStartDate }}</div>
              <div class="mx-[5px]">~</div>
              <div>{{ row.examEndDate }}</div>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="examUserId" title="被考核人" width="150">
          <template #default="{ row }">
            {{
              KpiInd.userNicknameMap[row.examUserId] || row.examUserId || '-'
            }}
          </template>
        </vxe-column>
        <vxe-column field="level" title="考核等级" width="120">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ row.level }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="150" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="p-[5px]!"
                v-auth="['考核导入编辑', route, 'import']"
                @click="handleEdit(row)"
              >
                <svg-icon
                  icon-class="edit"
                  size="22"
                  color="var(--icon-primary)"
                />
              </Button>

              <Button
                type="info"
                size="small"
                text
                class="p-[5px]!"
                v-auth="['考核导入删除', route, 'import']"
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

    <ImportRecordDialog v-model:visible="dialogVisible" @refresh="getList" />

    <KpiImportDialog v-model:visible="importDialogVisible" @refresh="getList" />

    <ConfirmDialog
      v-model:visible="confirmVisible"
      :confirm-text="'确定'"
      :title="`确定删除计划【${currentRecord?.planName}】吗？`"
      :confirm-type="'danger'"
      @confirm="confirmDelete"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Search, Upload } from '@element-plus/icons-vue'
import {
  deleteKpiImportRecordApi,
  getKpiImportRecordListApi,
} from '@oa/api/kpiInd'
import { getScoreStandardApi } from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, ConfirmDialog, Input, Tag } from '@monorepo/ui'

import ImportRecordDialog from './ImportRecordDialog.vue'
import KpiImportDialog from './KpiImportDialog.vue'

const route = useRoute()
const KpiInd = useKpiIndStore()
const importContainer = ref<HTMLDivElement>()
const { height } = useElementSize(importContainer)

const loading = ref(false)
const tableData = ref<any[]>([])
const planName = ref('')

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!planName.value) {
      return item
    }
    if (PinyinMatch.match(item.planName, planName.value)) {
      return item
    }
  })
})

const dialogVisible = ref(false)
const importDialogVisible = ref(false)
const confirmVisible = ref(false)
const currentRecord = ref<any>(null)
const deleteLoading = ref(false)

const getList = async () => {
  loading.value = true
  try {
    const res = await getKpiImportRecordListApi({})
    if (res.status) {
      tableData.value = res.info.records
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const scoreStandard = ref<any[]>([])
const getScoreStandard = async () => {
  if (KpiInd.scoreStandard.length) {
    return
  }
  const res = await getScoreStandardApi()
  if (res.status) {
    // @ts-ignore
    scoreStandard.value = res.info
    KpiInd.setScoreStandard(res.info)
  }
}

const addRecord = () => {
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  eventbus.$emit('editImportRecord', {
    ...row,
    period: row.examStartDate,
  })
}

const handleDelete = (row: any) => {
  currentRecord.value = row
  confirmVisible.value = true
}

const confirmDelete = async () => {
  if (!currentRecord.value) return
  deleteLoading.value = true
  try {
    const res = await deleteKpiImportRecordApi([currentRecord.value.id])
    if (res.status) {
      ElMessage.success('删除成功')
      confirmVisible.value = false
      getList()
    }
  } catch (error) {
    console.error(error)
  } finally {
    deleteLoading.value = false
  }
}

const handleImportClick = () => {
  importDialogVisible.value = true
}

onMounted(() => {
  getList()

  getScoreStandard()
})
</script>

<style scoped lang="scss">
.assessment-import-container {
  height: 100%;
}

.assessment-import-table {
  background-color: var(--fill-dark);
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
