<template>
  <div ref="questionBankContainer">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-[10px]">
        <Button
          size="small"
          @click="addIndicatorDialogVisible = true"
          v-auth="['新增指标', route, 'normList']"
        >
          <el-icon class="rotate-[48deg]"><CloseBold /></el-icon>
          <span class="ml-[4px]">新增指标</span>
        </Button>
        <div>
          <Input
            v-model="name"
            placeholder="输入指标名称"
            size="small"
            :prefix-icon="Search"
          />
        </div>

        <div class="w-[200px]">
          <Cascader
            v-model="select"
            size="small"
            clearable
            placeholder="分类选择"
            :options="KpiInd.kpiClassifyList"
            :show-all-levels="false"
            :props="{
              value: 'id',
              label: 'name',
              children: 'children',
            }"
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
          @click="classifyDialogVisible = true"
          v-auth="['指标分类', route, 'normList']"
        >
          <el-icon><Setting /></el-icon>
          <span class="ml-[4px]">指标分类设置</span>
        </Button>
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
        <vxe-column field="code" title="指标编号" width="200">
          <template #default="{ row }">
            <div class="flex items-center justify-center">
              <span
                class="text-(--text-primary)"
                v-if="row.code && row.code != 'null'"
              >
                {{ row.code }}
              </span>
              <span v-else>-</span>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="name" title="指标名称" width="200" />
        <vxe-column field="createUserId" title="指标分类" width="200">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ KpiInd.kpiClassifyMap[row.categoryId]?.name || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="type" title="指标性质" width="100">
          <template #default="{ row }">
            <Tag type="primary" size="small">
              {{ row.type == 0 ? '定性' : '定量' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="description" title="指标说明" min-width="200" />
        <vxe-column field="scoreMin" title="分值范围" width="100">
          <template #default="{ row }">
            <Tag type="primary" size="small" effect="plain">
              {{ row.scoreMin }} - {{ row.scoreMax }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="deptList" title="适用范围" width="200" />
        <!-- <template #default="{ row }">
            <ScrollBox
              v-if="row.deptList && row.deptList.length"
              :max-height="60"
            >
              <Tag
                v-for="item in row.deptList"
                :key="item"
                type="primary"
                size="small"
                effect="plain"
              >
                {{ item }}
              </Tag>
            </ScrollBox>
            <span v-else>-</span>
          </template> -->
        <vxe-column title="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="btns">
              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleEdit(row)"
                v-auth="['新增指标', route, 'normList']"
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
                @change="handleSwitchStatus(row)"
                v-auth="['指标状态切换', route, 'normList']"
              />

              <Button
                type="info"
                size="small"
                text
                class="!p-[5px]"
                @click="handleDelete(row)"
                v-auth="['指标删除', route, 'normList']"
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

    <ClassifyDialog v-model:visible="classifyDialogVisible" :dict-type="2" />

    <IndicatorDialog
      v-model:visible="addIndicatorDialogVisible"
      @refresh="getList"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      @confirm="QuestionBankDelete"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script setup lang="ts">
import { CloseBold, Plus, Search, Setting } from '@element-plus/icons-vue'
import { View } from '@element-plus/icons-vue'
import {
  changeStatusApi,
  deleteKpiIndApi,
  getKpiIndListApi,
} from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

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

import ClassifyDialog from './ClassifyDialog.vue'
import IndicatorDialog from './IndicatorDialog.vue'

const KpiInd = useKpiIndStore()
const route = useRoute()

const name = ref('')
const select = ref('')

const questionBankContainer = ref<HTMLDivElement>()

const { height } = useElementSize(questionBankContainer)

const list = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!name.value) {
      return item
    }
    if (PinyinMatch.match(item.name, name.value)) {
      return item
    }
  })
})

// 题库分类设置
const classifyDialogVisible = ref(false)

// 新增指标
const addIndicatorDialogVisible = ref(false)

const loading = ref(false)

const tableData = ref<any[]>([])

const getList = async () => {
  loading.value = true
  const res = await getKpiIndListApi({
    categoryId: Array.isArray(select.value)
      ? select.value[select.value.length - 1]
      : select.value,
    name: name.value,
    current: 1,
    size: 10000,
  })

  console.log(res, ' res ----')
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
}

const questionList = ref<any[]>([])
const handlePreview = async (row: any) => {
  questionBank.value = row
}

const handleEdit = (row: any) => {
  eventbus.$emit('editIndicator', row)
}

const questionBank = ref()

const confirmDialogVisible = ref(false)
const deleteData = ref()
const handleDelete = (row: any) => {
  deleteData.value = row
  confirmDialogVisible.value = true
}

const deleteLoading = ref(false)
const QuestionBankDelete = async () => {
  deleteLoading.value = true
  const res = await deleteKpiIndApi(deleteData.value.id)
  if (res.status) {
    deleteLoading.value = false
    confirmDialogVisible.value = false
    ElMessage.success('删除成功')
    getList()
  }
}

const handleSwitchStatus = async (row: any) => {
  const res = await changeStatusApi({
    id: row.id,
    status: row.status,
  })
  if (res.status) {
    ElMessage.success(row.status ? '启用成功' : '禁用成功')
    getList()
  }
}

watch(
  [() => select.value, () => name.value],
  () => {
    getList()
  },
  { immediate: true }
)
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
