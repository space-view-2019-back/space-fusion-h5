<template>
  <div class>
    <Dialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      append-to-body
      title="表单关联"
      customClass="classify-dialog"
    >
      <div class="mt-[12px] h-[60vh]" ref="container">
        <div class="mb-[12px]">
          <Input
            v-model="search"
            placeholder="输入组名|表单名称"
            :prefix-icon="Search"
          />
        </div>

        <vxe-table
          ref="tableRef"
          border="none"
          :data="tableDataList"
          :height="height - 36"
          :scroll-y="{ enabled: true, gt: 10 }"
          :row-config="{ isHover: true }"
          show-overflow
        >
          <vxe-column type="checkbox" width="40" />
          <vxe-column type="seq" width="50" align="center" />

          <vxe-column
            field="groupName"
            title="组名"
            width="150"
            align="center"
          />
          <vxe-column field="formName" title="表单名称" />
          <vxe-column field="formDescription" title="表单描述" />
          <vxe-column field="action" title="操作" width="100">
            <template #default="{ row }">
              <Button
                type="primary"
                size="small"
                link
                @click="handleSelect(row)"
                v-if="
                  !checkedNodeId.includes(row.id) &&
                  !selectNodeIds.includes(row.id)
                "
              >
                选择
              </Button>
              <Button
                type="success"
                size="small"
                link
                @click="handleUnselect(row)"
                v-else
              >
                已选择
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <template #footer>
        <Button type="primary" size="small" @click="handleConfirm">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import lowCodeAPI from '@common/api/low-code'
import { Search } from '@element-plus/icons-vue'
import { useAppStore } from '@quality/store'
import { useProcessPlanningStore } from '@quality/store/modules/ProcessPlanning'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Input } from '@monorepo/ui'

const ProcessPlanning = useProcessPlanningStore()
const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
    selectedNode: any
    showType: 'process' | 'info'
  }>(),
  {
    showType: 'process',
  }
)

const appStore = useAppStore()

const search = ref('')
const tableDataList = computed(() => {
  return tableData.value.filter((item: any) => {
    if (!search.value) {
      return item
    }
    return (
      PinyinMatch.match(item.formName, search.value) ||
      PinyinMatch.match(item.groupName, search.value)
    )
  })
})

const tableData = ref([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  try {
    const res = await lowCodeAPI.getFormList({
      systemId: appStore.systemId,
    })
    tableData.value = res.info.records
    ProcessPlanning.setAutoFormList(res.info.records)

    setTimeout(() => {
      setSelectRow()
    }, 10)
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const tableRef = ref()
const setSelectRow = () => {
  const $table = tableRef.value
  if ($table) {
    $table.clearCheckboxRow()

    nextTick(() => {
      const rows = tableData.value.filter(
        (item: any) =>
          selectNodeIds.value.includes(item.id) ||
          checkedNodeId.value.includes(item.id)
      )

      $table.setCheckboxRow(rows, true)
    })
  }
}

const handleConfirm = () => {
  const selectedRows = tableRef.value?.getCheckboxRecords()
  const selectedNodeIds = selectedRows.map((item: any) => ({
    targetFormId: item.id,
  }))

  props.selectedNode.processPlanNodeJoinList = selectedNodeIds
  _visible.value = false
}

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
const selectNodeIds = ref<string[]>([])
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (newVal) {
    getList()
    selectNodeIds.value = props.selectedNode.processPlanNodeJoinList.map(
      (item: any) => item.targetFormId
    )
  } else {
    checkedNodeId.value = []
    selectNodeIds.value = []
    search.value = ''
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const checkedNodeId = ref<Node[]>([])
const handleSelect = (row: any) => {
  checkedNodeId.value.push(row.id)
  setSelectRow()
}

const handleUnselect = (row: any) => {
  checkedNodeId.value = checkedNodeId.value.filter((item) => item !== row.id)
  selectNodeIds.value = selectNodeIds.value.filter((item) => item !== row.id)

  setSelectRow()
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
