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

const init = async () => {
  visible.value = true
  await initResource()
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
 * 递归检查树形结构中是否存在被勾选的节点（支持任意深度）
 * @param nodes 节点数组
 * @returns 是否存在被勾选的节点
 */
const checkAnyNodeChecked = (nodes: Node[]): boolean => {
  if (!nodes || nodes.length === 0) {
    return false
  }

  for (const node of nodes) {
    // 如果当前节点被勾选，返回 true
    if (node.atv) {
      return true
    }
    // 如果有子节点，递归检查
    if (node.c && node.c.length > 0) {
      const hasCheckedChild = checkAnyNodeChecked(node.c)
      if (hasCheckedChild) {
        return true
      }
    }
  }

  return false
}

/**
 * 获取资源列表的变更情况
 */
const getResourceList = () => {
  const resourceData = resourceRef.value?.getData()
  const resourceList: ManageProjectItem[] = []
  resourceData!.forEach((e: Node) => {
    if (!e.c || e.c.length === 0) {
      // 叶子节点的状态发生了变化
      if (e.initAtv != e.atv) {
        resourceList.push({
          id: e.k,
          dataId: e.v,
          type: ResourceTypeEnum.Resource,
          changeType: e.atv ? 0 : 1,
        })
      }
    } else if (e.c && e.c.length > 0) {
      // 1.【有-有】如果父级之前被勾选了，现在也是勾选状态，那么不处理
      if (e.initAtv && e.atv) {
        return
      }
      // 2.【无-有】如果父级之前没有勾选，现在勾选了，直接添加
      if (!e.initAtv && e.atv) {
        resourceList.push({
          id: e.k,
          dataId: e.v,
          type: ResourceTypeEnum.Resource,
          changeType: 0,
        })
      }
      /**
       * 3.【有-无】如果父级之前被勾选了，现在不勾选了，
       * 如果找到子节点存在勾选的情况，就不变
       * 如果找不到子节点存在勾选的情况，就删除父
       */
      if (e.initAtv && !e.atv) {
        const hasCheckedNode = checkAnyNodeChecked(e.c)
        if (!hasCheckedNode) {
          resourceList.push({
            id: e.k,
            dataId: e.v,
            type: ResourceTypeEnum.Resource,
            changeType: 1,
          })
        }
      }
      /**
       * 4.【无-无】如果父级之前没有被勾选，现在也没有勾选，
       * 那么需要判断children或孙子节点是否存在被勾选,
       * 找到就新增，否则就不变
       */
      if (!e.initAtv && !e.atv) {
        const hasCheckedNode = checkAnyNodeChecked(e.c)
        if (hasCheckedNode) {
          resourceList.push({
            id: e.k,
            dataId: e.v,
            type: ResourceTypeEnum.Resource,
            changeType: 0,
          })
        }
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
