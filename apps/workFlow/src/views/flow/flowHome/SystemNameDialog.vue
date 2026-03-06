<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-base font-bold text-(--text-primary)">
            分系统名称配置
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex w-full items-center">
          <div class="flex w-full items-center justify-between gap-[10px] mb-[5px]">
            <div></div>

            <Button size="small" @click="addEvent" >
              <svg-icon icon-class="add" size="12" />
              <span class="ml-[4px]">新增分系统</span>
            </Button>
          </div>
        </div>

        <vxe-table
          stripe
          :data="workFlow.systemGroupList"
          border="inner"
          show-overflow
          show-header-overflow
          ref="xTable"
          :height="height - 60"
          :row-config="{
            isCurrent: true,
            isHover: true,
          }"
          :column-config="{ resizable: true }"
          :edit-config="{ trigger: 'click', mode: 'row' }"
          :loading="tableLoading"
          :scroll-y="{ enabled: true }"
          align="center"
        >
          <vxe-column type="seq" width="70" fixed="left" title="序号" />
          <vxe-column
            field="label"
            title="分系统名称"
            :edit-render="{}"
            align="left"
          >
            <template #edit="{ row }">
              <el-input
                ref="autoFocusRef"
                v-model="row.label"
                autofocus
                @keyup.enter="cloneEdit(row)"
                @blur="saveAddData(row)"
              />
            </template>
            <template #default="{ row }">
              <div class="text-(--text-primary)">
                {{ row.label }}
              </div>
            </template>
          </vxe-column>

          <vxe-column field="action" width="100" title="操作">
            <template #default="{ row }">
              <Button size="small" @click="remove(row)" type="danger">
                <svg-icon icon-class="delete" size="12" />
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { updateEnumApi } from '@workFlow/api/basic'
import { useWorkFlowStore } from '@workFlow/store'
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

import { BaseDialog, Button, Input } from '@monorepo/ui'

import { useOptions } from '../hooks/useOptionsList'

const workFlow = useWorkFlowStore()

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
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (_visible.value) {
    useOptions().getOptions('SYSTEM_LIST')
  } else {
    workFlow.setSystemGroupList(
      workFlow.systemGroupList.filter((item: any) => item.value)
    )
  }
})

const tableLoading = ref(false)

const searchText = ref('')

const searchEvent = () => {
  console.log(searchText.value, 'searchText')
}

const xTable = ref<VxeTableInstance>()

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const autoFocusRef = ref<HTMLElement>()
const addEvent = () => {
  // 判断第一个节点是否填写了名字
  if (!workFlow.systemGroupList[0].label) {
    setTimeout(() => {
      xTable.value?.setEditRow(workFlow.systemGroupList[0], 'label')
      setTimeout(() => {
        autoFocusRef.value?.focus()
      }, 100)
    }, 10)
    return
  }

  const data = {
    value: '',
    label: '',
  }

  workFlow.setSystemGroupList([data, ...workFlow.systemGroupList])

  setTimeout(() => {
    xTable.value?.setEditRow(data, 'label')
    setTimeout(() => {
      autoFocusRef.value?.focus()
    }, 100)
  }, 10)
}

const remove = async (row: any) => {
  workFlow.setSystemGroupList(
    workFlow.systemGroupList.filter((item: any) => item.value !== row.value)
  )
  const res = await updateEnumApi({
    label: 'SYSTEM_LIST',
    id: '20230129',
    name: '分系统列表',
    status: 1,
    type: 1,
    value: JSON.stringify(workFlow.systemGroupList),
  })
  if (res.status) {
    ElMessage.success('删除成功')
    useOptions().getOptions('SYSTEM_LIST')
  }
}

/**
 * 关闭编辑状态
 */
const cloneEdit = (row: any) => {
  saveAddData(row)
  xTable.value?.clearEdit()
}

const saveAddData = async (data: any) => {
  if (!data.label?.trim()) {
    return
  }

  workFlow.systemGroupList.forEach((item: any) => {
    if (item.label == data.label) {
      item.value = data.label
    }
  })

  const res = await updateEnumApi({
    label: 'SYSTEM_LIST',
    id: '20230129',
    name: '分系统列表',
    status: 1,
    type: 1,
    value: JSON.stringify(workFlow.systemGroupList),
  })
  if (res.status) {
    ElMessage.success('保存成功')
    useOptions().getOptions('SYSTEM_LIST')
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
