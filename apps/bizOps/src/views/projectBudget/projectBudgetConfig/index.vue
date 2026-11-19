<template>
  <div class="budget-config-page">
    <TemplatePanel
      :list="templateList"
      :loading="templateLoading"
      :selected-id="budgetTemplateId"
      @select="handleSelectTemplate"
      @create="handleCreateTemplate"
      @edit="handleEditTemplate"
      @remove="handleRemoveTemplate"
    />

    <section class="budget-config-page__main">
      <SubjectToolbar
        v-model:search-text="searchText"
        :template-name="currentTemplateName"
        :has-template="hasSelectedTemplate"
        :has-dirty="outlineDirty"
        :dirty-count="outlineDirtyCount"
        :saving="outlineSaving"
        @add="handleAdd"
        @preview="handlePreview"
        @import="handleImport"
        @save="handleSave"
      />

      <div v-if="!hasSelectedTemplate" class="budget-config-page__empty">
        <p class="budget-config-page__empty-title">先选择或新建预算模板</p>
        <p class="budget-config-page__empty-desc">
          左侧管理模板（可设适用项目类型）；选中后只配置一级科目（材料费、外协费等），
          并维护编码 / 允许明细 / 匹配别名。二级明细不进模板，在预算填报时动态展开。
        </p>
        <Button type="primary" :icon="Plus" @click="handleCreateTemplate">
          新建模板
        </Button>
      </div>

      <SubjectOutline
        v-else
        ref="outlineRef"
        :budget-template-id="budgetTemplateId"
        :search-text="searchText"
        @dirty-change="handleOutlineDirtyChange"
      />
    </section>

    <TemplateFormDialog ref="templateFormRef" @success="handleTemplateSuccess" />
    <PreviewDialog ref="previewDialogRef" />
    <ImportDialog ref="importDialogRef" />
  </div>
</template>

<script setup lang="ts">
import {
  BudgetTemplateVO,
  getBudgetTemplateListPageApi,
  removeBudgetTemplateApi,
} from '@bizOps/api/budget-template'
import { Plus } from '@element-plus/icons-vue'

import { computed, nextTick, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

import ImportDialog from './components/ImportDialog.vue'
import PreviewDialog from './components/PreviewDialog.vue'
import SubjectOutline from './components/SubjectOutline.vue'
import SubjectToolbar from './components/SubjectToolbar.vue'
import TemplateFormDialog from './components/TemplateFormDialog.vue'
import TemplatePanel from './components/TemplatePanel.vue'

const searchText = ref('')
const budgetTemplateId = ref<number | string | null>(null)
const templateList = ref<BudgetTemplateVO[]>([])
const templateLoading = ref(false)

const outlineRef = ref<InstanceType<typeof SubjectOutline>>()
const templateFormRef = ref<InstanceType<typeof TemplateFormDialog>>()
const previewDialogRef = ref<InstanceType<typeof PreviewDialog>>()
const importDialogRef = ref<InstanceType<typeof ImportDialog>>()

const outlineDirty = ref(false)
const outlineDirtyCount = ref(0)
const outlineSaving = ref(false)

const handleOutlineDirtyChange = (payload: {
  hasDirty: boolean
  dirtyCount: number
  saving: boolean
}) => {
  outlineDirty.value = payload.hasDirty
  outlineDirtyCount.value = payload.dirtyCount
  outlineSaving.value = payload.saving
}

const hasSelectedTemplate = computed(() => {
  return (
    budgetTemplateId.value !== undefined &&
    budgetTemplateId.value !== null &&
    budgetTemplateId.value !== ''
  )
})

const currentTemplateName = computed(() => {
  if (!hasSelectedTemplate.value) return ''
  return (
    templateList.value.find(
      (item) => String(item.id) === String(budgetTemplateId.value)
    )?.name || ''
  )
})

const selectFirstTemplateIfNeeded = () => {
  const list = templateList.value
  if (!list.length) {
    budgetTemplateId.value = null
    return
  }
  const stillExists = list.some(
    (item) => String(item.id) === String(budgetTemplateId.value)
  )
  if (!stillExists) {
    const firstId = list[0]?.id
    budgetTemplateId.value =
      firstId !== undefined && firstId !== null ? firstId : null
    searchText.value = ''
  }
}

const loadTemplateList = async (options?: { preferFirst?: boolean }) => {
  templateLoading.value = true
  try {
    const { status, info } = await getBudgetTemplateListPageApi({
      current: 1,
      size: 200,
    })
    if (status) {
      templateList.value = info?.records || []
      if (options?.preferFirst || !hasSelectedTemplate.value) {
        const firstId = templateList.value[0]?.id
        budgetTemplateId.value =
          firstId !== undefined && firstId !== null ? firstId : null
        searchText.value = ''
      } else {
        selectFirstTemplateIfNeeded()
      }
    }
  } catch (error) {
    console.error('获取预算模板列表失败:', error)
  } finally {
    templateLoading.value = false
  }
}

const handleSelectTemplate = (item: BudgetTemplateVO) => {
  if (item.id === undefined || item.id === null) return
  budgetTemplateId.value = item.id
  searchText.value = ''
  outlineDirty.value = false
  outlineDirtyCount.value = 0
}

const handleCreateTemplate = () => {
  templateFormRef.value?.open('create')
}

const handleEditTemplate = (item: BudgetTemplateVO) => {
  templateFormRef.value?.open('edit', item)
}

const handleRemoveTemplate = async (item: BudgetTemplateVO) => {
  if (item.id === undefined || item.id === null) return
  try {
    const { status } = await removeBudgetTemplateApi(item.id)
    if (status) {
      ElMessage.success('删除成功')
      const removedCurrent =
        String(budgetTemplateId.value) === String(item.id)
      if (removedCurrent) {
        budgetTemplateId.value = null
        searchText.value = ''
      }
      await loadTemplateList({ preferFirst: removedCurrent })
    }
  } catch (error) {
    console.error('删除预算模板失败:', error)
  }
}

const handleAdd = () => {
  outlineRef.value?.addEvent()
}

const handleSave = async () => {
  if (!hasSelectedTemplate.value) {
    ElMessage.warning('请先选择预算模板')
    return
  }
  // 先失焦，把名称/编码等输入框草稿同步到节点后再统一提交
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  await nextTick()
  await outlineRef.value?.saveAll()
}

const handlePreview = () => {
  if (!hasSelectedTemplate.value) {
    ElMessage.warning('请先选择预算模板')
    return
  }
  previewDialogRef.value?.open(budgetTemplateId.value!)
}

const handleImport = () => {
  importDialogRef.value?.open()
}

/**
 * 模板保存成功：
 * - 新增：刷新列表并自动选中新建模板
 * - 编辑：刷新列表，保持当前选中
 */
const handleTemplateSuccess = async (payload: {
  mode: 'create' | 'edit'
  id?: number | string
  name: string
}) => {
  await loadTemplateList()
  if (payload.mode !== 'create') return

  let nextId = payload.id
  if (nextId === undefined || nextId === null || nextId === '') {
    nextId = templateList.value.find((item) => item.name === payload.name)?.id
  }
  if (nextId !== undefined && nextId !== null && nextId !== '') {
    budgetTemplateId.value = nextId
    searchText.value = ''
  }
}

onMounted(() => {
  loadTemplateList({ preferFirst: true })
})
</script>

<style lang="scss" scoped>
.budget-config-page {
  display: flex;
  gap: 8px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.budget-config-page__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.budget-config-page__empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px;
  border-radius: 8px;
  background: var(--fill-dark);
  text-align: center;
}

.budget-config-page__empty-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.budget-config-page__empty-desc {
  max-width: 420px;
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}
</style>
