<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">分类管理</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <div ref="questionBankContainer">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-[10px]">
                <div>
                  <Input
                    v-model="search"
                    placeholder="输入题库名称"
                    size="small"
                    :prefix-icon="Search"
                  />
                </div>
                <div class="w-[100px]">
                  <Cascader
                    v-model="select"
                    size="small"
                    clearable
                    :show-all-levels="false"
                    placeholder="分类选择"
                    :options="Exam.classifyList"
                    :props="{
                      value: 'id',
                      label: 'name',
                      children: 'children',
                    }"
                  />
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
                :row-config="{ isHover: true }"
                show-overflow
                :loading="loading"
                border="none"
                ref="tableRef"
              >
                <vxe-column type="checkbox" width="60" />
                <vxe-column type="seq" width="80" title="序号" />
                <vxe-column field="name" title="名称" />
                <vxe-column field="categoryId" title="分类">
                  <template #default="{ row }">
                    {{ Exam.classifyMap[row.categoryId]?.name || '-' }}
                  </template>
                </vxe-column>
                <vxe-column field="createUserId" title="创建用户">
                  <template #default="{ row }">
                    <Tag type="primary" size="small" effect="plain">
                      {{ Exam.userNicknameMap[row.createUserId] || '-' }}
                    </Tag>
                  </template>
                </vxe-column>
                <vxe-column field="updateTime" title="更新时间" />
              </vxe-table>
            </div>
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { BaseDialog, Button, Cascader, Input, Tag } from '@monorepo/ui'

import {
  deleteExamQuestionBankApi,
  getExamQuestionBankListApi,
  getLevelDictListApi,
  updateExamQuestionBankStatusApi,
} from '@/api/exam'
import { useExamStore } from '@/store/modules/exam'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'select', selected: any[]): void
}>()

const Exam = useExamStore()
const User = useUserStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (props.visible) {
    getList()
  }
})
const search = ref('')
const select = ref('')

const loading = ref(false)

const list = ref([])
const getList = async () => {
  loading.value = true
  const res = await getExamQuestionBankListApi({
    categoryId: Array.isArray(select.value)
      ? select.value[select.value.length - 1]
      : select.value,
    keywords: search.value,
  })

  if (res.status) {
    list.value = res.info.records
  }
  loading.value = false
}

const tableRef = ref()
const handleConfirm = () => {
  const selected = tableRef.value?.getCheckboxRecords() || []
  emit('update:visible', false)
  emit('select', selected)
}

watch(
  [() => select.value, () => search.value],
  () => {
    getList()
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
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
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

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
