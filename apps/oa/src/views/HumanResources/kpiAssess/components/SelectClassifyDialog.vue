<template>
  <div>
    <Dialog v-model:visible="_visible" append-to-body width="800px">
      <template #header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">指标分类</div>
        </div>
      </template>
      <div class="mt-[12px] h-[40vh]" ref="container">
        <div class="mb-[12px] flex items-center justify-between">
          <div>
            <Input
              v-model="name"
              placeholder="输入指标名称"
              size="small"
              :prefix-icon="Search"
            />
          </div>
        </div>

        <vxe-table
          ref="tableRef"
          border="none"
          :data="KpiInd.kpiClassifyList"
          :height="height - 20"
          :scroll-y="{ enabled: true, gt: 100 }"
          show-overflow
          align="center"
          :row-config="{ isHover: true }"
        >
          <vxe-column type="checkbox" width="60" />
          <vxe-column type="seq" width="70" />
          <vxe-column field="name" title="分类名称" />
          <vxe-column field="description" title="分类描述" />
          <vxe-column field="action" title="操作" width="100">
            <template #default="{ row }">
              <Button
                size="small"
                @click="handleSelect(row)"
                :disabled="selectedKpiIds.includes(row.id)"
                v-if="!selectedKpiIds.includes(row.id)"
              >
                选择
              </Button>
              <Tag v-else type="success" size="small" effect="plain">
                已选择
              </Tag>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
      <template #footer>
        <div>
          <Button type="primary" size="small" @click="handleAdd">确认</Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { VxeTableInstance } from 'vxe-table'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, Dialog, Input, Tag } from '@monorepo/ui'

import { getLevelDictListApi } from '@oa/api/exam'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'

const KpiInd = useKpiIndStore()
const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    selectedKpiIds: any
  }>(),
  {
    select: () => ({}),
    selectedKpiIds: () => [],
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'select', row: any[]): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (props.visible) {
    getKpiCategory()
  }
})

// 获取KPI分类
const name = ref('')
const getKpiCategory = async () => {
  const res = await getLevelDictListApi(2)
  if (!res.info) {
    return
  }
  KpiInd.setKpiClassifyList(res.info)
}

const handleSelect = (row: any) => {
  console.log(row)
  emit('select', [row])
  _visible.value = false
}

const tableRef = ref<VxeTableInstance>()
const handleAdd = () => {
  const $table = tableRef.value
  if ($table) {
    const selectRecords = $table.getCheckboxRecords()

    if (selectRecords.length == 0) {
      ElMessage.warning('请选择指标')
      return
    }

    console.log(selectRecords, ' selectRecords ----')

    const items = selectRecords.filter(
      (item: any) => !props.selectedKpiIds.includes(item.id)
    )
    console.log(items, ' items ----')

    emit('select', items)
    _visible.value = false
  }
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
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
    display: none !important;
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
