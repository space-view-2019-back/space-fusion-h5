<template>
  <div>
    <Dialog v-model:visible="_visible" append-to-body width="60%">
      <template #header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">指标选择</div>
        </div>
      </template>

      <div class="mt-[12px] h-[40vh]" ref="container">
        <div class="flex items-center justify-between gap-[10px]">
          <div>
            <Input
              v-model="name"
              placeholder="输入指标名称"
              size="small"
              :prefix-icon="Search"
            />
          </div>
        </div>

        <div class="mt-[12px]">
          <vxe-table
            border="none"
            show-overflow
            :data="tableData"
            :height="height - 20"
            :row-config="{ isHover: true }"
            ref="tableRef"
            :scroll-y="{ enabled: true }"
          >
            <vxe-column type="checkbox" width="60" />
            <vxe-column type="seq" width="70" />
            <vxe-column field="name" title="分类名称">
              <template #default="{ row }">
                <div>
                  {{ row.categoryName }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="name" title="指标名称" />
            <vxe-column field="desc" title="指标性质" align="left">
              <template #default="{ row }">
                <div>
                  <Tag type="primary" size="small">
                    {{ row.type == 0 ? '定性' : '定量' }}
                  </Tag>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="scoreMin" title="分值范围" align="left">
              <template #default="{ row }">
                <div>{{ row.scoreMin }} - {{ row.scoreMax }}</div>
              </template>
            </vxe-column>
            <vxe-column field="description" title="分类描述" />
            <vxe-column field="action" title="操作" width="100">
              <template #default="{ row }">
                <Button
                  size="small"
                  @click="handleSelect(row)"
                  :disabled="handleIds.includes(row.id)"
                  v-if="!handleIds.includes(row.id)"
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

import { getLevelDictListApi } from '@/api/exam'
import {
  changeStatusApi,
  deleteKpiIndApi,
  getKpiIndListApi,
} from '@/api/kpiInd'
import { useKpiIndStore } from '@/store/modules/kpiInd'
import eventbus from '@/utils/eventbus'

const KpiInd = useKpiIndStore()
const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    selectKpi: any
    handleIds: any
  }>(),
  {
    selectKpi: () => ({}),
    handleIds: () => [],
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
    getList()
  }
})

const tableRef = ref<VxeTableInstance>()
const handleAdd = () => {
  const $table = tableRef.value
  if ($table) {
    const selectRecords = $table.getCheckboxRecords()

    if (selectRecords.length == 0) {
      ElMessage.warning('请选择指标')
      return
    }
    const items = selectRecords.filter(
      (item: any) => !props.handleIds.includes(item.id)
    )

    emit('select', items)
    _visible.value = false
  }
}

const loading = ref(false)

const tableData = ref<any[]>([])
const select = ref('')
const name = ref('')
const getList = async () => {
  loading.value = true
  console.log(props.selectKpi, ' props.selectKpi ----')

  const res = await getKpiIndListApi({
    categoryId: props.selectKpi.id,
    name: name.value,
    pageNum: 1,
    pageSize: 10000,
  })

  console.log(res, ' res ----')
  if (res.status) {
    tableData.value = res.info.records
  }
  loading.value = false
  getKpiCategory()
}

// 获取KPI分类
const getKpiCategory = async () => {
  const res = await getLevelDictListApi(2)
  if (!res.info) {
    return
  }
  KpiInd.setKpiClassifyList(res.info)
}

watch(
  [() => select.value, () => name.value],
  () => {
    getList()
  },
  { immediate: true }
)
const handleSelect = (row: any) => {
  console.log(row)
  emit('select', [row])
  _visible.value = false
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
