<template>
  <div>
    <Dialog
      v-model:visible="visible"
      fullscreen
      destroy-on-close
      title="编辑权限"
    >
      <div class="dialog-content">
        <div class="dialog-header">
          <Button
            class="select-all-button"
            type="primary"
            plain
            @click="selectAllTelemetry(true)"
            :disabled="resourceLoading"
          >
            全选
          </Button>
          <Button
            plain
            type="info"
            @click="selectAllTelemetry(false)"
            :disabled="resourceLoading"
          >
            取消
          </Button>
        </div>
        <div ref="tableContainer" class="table-container">
          <vxe-table
            v-if="height > 0 && visible"
            ref="resourceRef"
            :loading="resourceLoading"
            class="permission-table"
            :height="height"
            show-overflow
            border="none"
            @checkbox-change="checkboxChange"
            :row-config="{ useKey: true, keyField: 'v' }"
            :column-config="{ resizable: true }"
            :checkbox-config="{
              labelField: 'l',
              checkField: 'atv',
            }"
            :auto-resize="false"
            :scroll-y="{ enabled: true, gt: 0 }"
            :tree-config="{
              transform: true,
              rowField: 'v',
              childrenField: 'c',
              showLine: true,
            }"
            :show-header="false"
          >
            <vxe-column type="checkbox" tree-node />
          </vxe-table>
        </div>
      </div>
      <!-- footer -->
      <template #footer>
        <div class="dialog-footer">
          <Button type="info" @click="visible = false">取消</Button>
          <Button
            type="primary"
            :loading="saveLoading"
            @click="save"
            v-auth="['权限分配', route]"
          >
            保存
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'
import { VxeTable } from 'vxe-table'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Dialog } from '@monorepo/ui'

import TeamAPI from '../../../api/sat-basic/TeamModel'
import {
  ManageProject,
  ManageProjectItem,
  QueryPermission,
  QueryPermissionRes,
  ResourceTypeEnum,
  SubjectTypeEnum,
} from '../../../api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '../../../store'
import eventbus from '../../../utils/eventbus'

interface Node {
  l: string
  v: string
  atv: boolean | 0 | 1 // 跟是否选中有关
  initAtv: boolean | 0 | 1 // 初始条件下是否选中
  k: string
  c?: Node[]
  parentId?: string
}

const visible = ref(false)

const appStore = useAppStore()
const route = useRoute()
const projectStore = useProject()
const systemId = computed(() => appStore.selectSystemId || appStore.systemId)
const isUpdate = ref(false)

const init = async () => {
  visible.value = true
  isUpdate.value = false
  await initResource()
}

const checkboxChange = () => {
  isUpdate.value = true
}

onMounted(() => {
  eventbus.$on('editProjectGroupDialog', init)
})
onBeforeUnmount(() => {
  eventbus.$off('editProjectGroupDialog')
})

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)

/**
 * 获取菜单资源
 */
const resourceRef = ref<VxeTableInstance>()
const resourceLoading = ref(false)

const initResource = async () => {
  resourceLoading.value = true

  const permissionId =
    projectStore.currentRow!.subjectType === SubjectTypeEnum.Team
      ? projectStore.currentRow!.teamId
      : projectStore.currentRow!.teamMemberId
  const query = {
    permissionId,
    permissionType: projectStore.currentRow!.permissionType,
    resourceType: ResourceTypeEnum.Resource,
    systemId: systemId.value,
  } as QueryPermission
  try {
    const { status, info } = await TeamAPI.queryPermission(query)
    if (status) {
      const list = flattenTree(info, '')
      resourceRef.value?.reloadData(list).then(() => {
        /* 数据量大时，下面代码会造成卡顿 */
        const checkedList = list.filter((item) => item.atv && item.parentId)
        nextTick(() => {
          resourceRef.value?.setCheckboxRow(checkedList, true).then(() => {
            resourceLoading.value = false
          })
        })
      })
    }
  } finally {
    resourceLoading.value = false
  }
}

const flattenTree = (tree: QueryPermissionRes[], parentId = '') => {
  const flatList: Node[] = []

  for (const node of tree) {
    // 将当前节点的必要信息扁平化，并添加 parentId
    const { c, ...rest } = node // 拆分出子节点

    const newNode = {
      ...rest,
      parentId,
      atv: node.atv,
      initAtv: node.atv,
    }
    flatList.push(newNode) // 将扁平化的节点添加到结果数组

    // 如果当前节点有子节点，递归调用 flattenTree
    if (c && c.length > 0) {
      const childList = flattenTree(c, rest.v) // 传递当前节点的 ID 作为 parentId
      flatList.push(...childList) // 将子节点扁平化后的数组合并到结果数组
    }
  }

  return flatList // 返回扁平化后的数组
}

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    resourceRef.value?.recalculate(true)
  }, 100)
)

/**
 * 全选和反选
 */
const selectAllTelemetry = (checked: boolean) => {
  isUpdate.value = true
  let info = [] as Node[]

  resourceRef.value?.setAllCheckboxRow(checked)

  if (resourceRef.value) {
    if (info && info.length) {
      const cloneInfo = cloneDeep(info)
      cloneInfo.forEach((e) => {
        e.atv = checked
      })
      resourceRef.value.reloadData(cloneInfo)
    }
  }
}

/**
 * 一次性递归检查树形结构中的状态（是否存在勾选、是否存在变更）
 * @param nodes 节点数组
 * @returns { hasChecked: boolean, hasChanged: boolean }
 */
const checkNodesStatus = (
  nodes: Node[]
): { hasChecked: boolean; hasChanged: boolean } => {
  const status = { hasChecked: false, hasChanged: false }

  if (!nodes || nodes.length === 0) {
    return status
  }

  for (const node of nodes) {
    // 检查当前节点
    if (node.atv) {
      status.hasChecked = true
    }
    if (node.initAtv !== node.atv) {
      status.hasChanged = true
    }

    // 如果两个状态都已经为 true，可以提前结束当前层循环
    if (status.hasChecked && status.hasChanged) {
      return status
    }

    // 递归检查子节点
    if (node.c && node.c.length > 0) {
      const childStatus = checkNodesStatus(node.c)
      if (childStatus.hasChecked) {
        status.hasChecked = true
      }
      if (childStatus.hasChanged) {
        status.hasChanged = true
      }
    }

    // 再次检查是否可以提前退出整个递归
    if (status.hasChecked && status.hasChanged) {
      return status
    }
  }

  return status
}

/**
 * 获取资源列表的变更情况
 * 0-新增 1-删除
 */
const getResourceList = () => {
  const resourceData = resourceRef.value?.getData()
  const resourceList: ManageProjectItem[] = []
  console.log(resourceData, 'resourceData')
  // 帮我写个函数，遍历resourceData，把全选的和半选的都添加到resourceList中
  resourceData!.forEach((e: Node) => {
    if (e.atv) {
      resourceList.push({
        id: e.k,
        dataId: e.v,
        type: ResourceTypeEnum.Resource,
        changeType: 0,
      })
    } else {
      const { hasChecked: hasCheckedNode } = checkNodesStatus(e.c || [])
      if (hasCheckedNode) {
        resourceList.push({
          id: e.k,
          dataId: e.v,
          type: ResourceTypeEnum.Resource,
          changeType: 0,
        })
      }
    }
  })
  return resourceList
}

/**
 * 保存
 */
const saveLoading = ref(false)
const save = async () => {
  if (!isUpdate.value) {
    ElMessage.info('没有变更的资源')
    return
  }
  const resourceList: ManageProjectItem[] = getResourceList()
  saveLoading.value = true

  if (resourceList.length === 0) {
    ElMessage.info('没有变更的资源')
    saveLoading.value = false
    return
  }
  const permissionIds: string[] = []
  if (projectStore.currentRow?.subjectType === SubjectTypeEnum.Team) {
    permissionIds.push(projectStore.currentRow?.teamId)
  } else if (
    projectStore.currentRow?.subjectType === SubjectTypeEnum.TeamMember ||
    projectStore.currentRow?.subjectType === SubjectTypeEnum.TeamDept
  ) {
    permissionIds.push(projectStore.currentRow?.teamMemberId)
  }
  const permissionType = projectStore.currentRow!.permissionType
  const data = {
    permissionIds,
    permissionType,
    resourceList,
    update: true,
    systemId: systemId.value,
  } as ManageProject
  try {
    const { status } = await TeamAPI.assignPermission(data)
    if (status) {
      ElMessage.success('保存成功')
      visible.value = false
    }
  } finally {
    saveLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .dialog-content {
    display: flex;
    height: 100%;
    flex-direction: column;
  }

  .dialog-header {
    padding-top: 0.5rem;
    padding-left: 2rem;
  }

  .select-all-button {
    margin-right: 10px;
  }

  .table-container {
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
    margin-right: 2rem;
    flex: 1 1 0%;
    overflow-y: auto;
    background-color: var(--bg-page);
  }

  .permission-table {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.el-dialog__body) {
  height: calc(100vh - 120px);
  overflow: hidden;
}

:deep(.vxe-table) {
  background-color: transparent !important;

  .vxe-header--row {
    background-color: transparent !important;
  }

  .vxe-table--border-line {
    border-color: transparent !important; // 表格边框色
  }

  .vxe-table--render-wrapper {
    background-color: transparent !important;
    border-color: transparent !important;

    .vxe-table--body {
      background-color: transparent !important;
      border-color: transparent !important;
    }
  }
}
</style>
