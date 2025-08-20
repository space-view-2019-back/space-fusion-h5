<template>
  <div class="dept-bar">
    <div class="dept-header">
      <div class="dept-title">组织架构</div>
      <div class="add-btn" @click="addDept" v-auth="['部门编辑', useRoute()]">
        <svg-icon icon-class="plus" size="12px" color="var(--icon-primary)" />
      </div>
    </div>
    <!-- 部门树 -->
    <div class="tree-container">
      <PrimeTree
        :value="deptList"
        class="tree-wrapper"
        v-model:expandedKeys="expandedKeys"
        id="treeRef"
        :class="{ 'use-vxe-loading': loading }"
      >
        <template #default="slotProps">
          <div
            @contextmenu.prevent="
              openContextMenu(
                slotProps.node,
                $event,
                `dept-${slotProps.node.id}`
              )
            "
            @click="
              setCurrentDept(
                slotProps.node,
                $event,
                `dept-${slotProps.node.id}`
              )
            "
            class="tree-node"
            :id="`dept-${slotProps.node.id}`"
            :style="{
              'padding-left': `${slotProps.node.level * 28}px`,
            }"
          >
            <span class="node-content">
              <span class="sort">{{ slotProps.node.index }}</span>
              <span class="dept">{{ slotProps.node.label }}</span>
            </span>

            <!-- 右键菜单 -->
            <div
              v-if="showMenu && slotProps.node.value === currentNode.value"
              :style="menuPosition"
              class="tree-context-menu"
              v-auth="['部门编辑', useRoute()]"
            >
              <div class="menu-item" @click.stop="handleAdd(slotProps.node)">
                添加
              </div>
              <div
                class="menu-item"
                @click.stop="handleEdit(slotProps.node, 'dept')"
              >
                编辑
              </div>
              <div class="menu-item" @click.stop="handleDelete(slotProps.node)">
                删除
              </div>
            </div>
          </div>
        </template>
        <template #childrenNode="slotProps">
          <div
            @contextmenu.prevent="
              openContextMenu(
                slotProps.node,
                $event,
                `children-${slotProps.node.id}`
              )
            "
            @click="
              setCurrentDept(
                slotProps.node,
                $event,
                `children-${slotProps.node.id}`
              )
            "
            :id="`children-${slotProps.node.id}`"
            class="tree-node"
            :style="{
              'padding-left': `${slotProps.node.level * 28}px`,
            }"
          >
            <span class="label">{{ slotProps.node.label }}</span>

            <div
              v-if="showMenu && slotProps.node.key === currentNode.key"
              :style="menuPosition"
              class="tree-context-menu"
              v-auth="['部门编辑', useRoute()]"
            >
              <div class="menu-item" @click.stop="handleAdd(slotProps.node)">
                添加
              </div>
              <div
                class="menu-item"
                @click.stop="handleEdit(slotProps.node, 'group')"
              >
                编辑
              </div>
              <div class="menu-item" @click.stop="handleDelete(slotProps.node)">
                删除
              </div>
            </div>
          </div>
        </template>

        <!-- 新增部门 | 科室 -->
        <template #add="slotProps">
          <div class="add-node">
            <input
              type="text"
              class="add-input"
              autofocus
              ref="addDeptInput"
              v-model="slotProps.node.label"
              @blur="handleSave(slotProps.node)"
              @keydown.enter="inputEnter"
            />
          </div>
        </template>

        <!-- 编辑 部门 | 科室 -->
        <template #edit="slotProps">
          <div class="edit-node">
            <input
              type="text"
              class="add-input"
              ref="editDeptInput"
              autofocus
              v-model="slotProps.node.label"
              @blur="handleEditSave(slotProps.node)"
              @keydown.enter="inputEnter"
            />
          </div>
        </template>

        <template #nodetoggleicon="data">
          <div>
            <svg-icon
              class="toggle-icon"
              :class="{
                expanded: data.expanded,
                collapsed: !data.expanded,
              }"
              icon-class="arrowtriangle"
              size="12px"
              color="var(--text-regular)"
            />
          </div>
        </template>
      </PrimeTree>
    </div>

    <!-- 部门新增 | 编辑 -->
    <DeptDialog />
  </div>
</template>

<script setup lang="ts">
import PrimeTree from 'primevue/tree'

import { nextTick, onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '../../../../../packages/svgIcon'
import { getRandomId } from '../../../../../utils'
import { deptDelete, deptListApi, deptSave } from '../../../api/sat-basic/dept'
import { deptListRES, DeptVo } from '../../../api/sat-basic/types/deptModel'
import { useUserStore } from '../../../store'
import DeptDialog from './userDialog.vue'

const User = useUserStore()

const showMenu = ref(false)
const loading = ref(false)
const menuPosition = reactive({ top: '0px', left: '0px' })

// 分组类型
const organizationType = ref<'dept' | 'group'>('dept')

// 当前操作的node
const currentNode = ref()
// 展开的key
const expandedKeys = ref({})

const openContextMenu = (node: any, event: MouseEvent, nodeId: string) => {
  document.querySelectorAll('.openContextMenu-active').forEach((item) => {
    item.classList.remove('openContextMenu-active')
  })

  nextTick(() => {
    const El = document.getElementById(nodeId)

    El?.parentElement?.parentElement?.classList.add('openContextMenu-active')

    event.preventDefault()
    currentNode.value = node
    showMenu.value = true

    const viewportHeight = window.innerHeight
    const distanceFromBottom = viewportHeight - event.clientY

    if (distanceFromBottom < 110) {
      // 菜单的定位
      menuPosition.top = `${event.clientY - 110}px !important` // 显示在容器右侧
      menuPosition.left = `${event.clientX + 20}px !important` // 显示在容器右侧
    } else {
      // 菜单的定位
      menuPosition.top = `${event.clientY - 10}px !important` // 显示在容器右侧
      menuPosition.left = `${event.clientX + 20}px !important` // 显示在容器右侧
    }

    window.onclick = () => {
      showMenu.value = false
      window.onclick = null
      document.querySelectorAll('.openContextMenu-active').forEach((item) => {
        item.classList.remove('openContextMenu-active')
      })
    }
  })
}

const setCurrentDept = (node: any, event: MouseEvent, nodeId: string) => {
  document.querySelectorAll('.current-active').forEach((item) => {
    item.classList.remove('current-active')
  })
  if (User.currentDept && node.id == User.currentDept) {
    User.setCurrentDept('')
    return
  }

  nextTick(() => {
    const El = document.getElementById(nodeId)
    El?.parentElement?.parentElement?.classList.add('current-active')
    User.setCurrentDept(node.id)
    event.preventDefault()
  })
}

/**
 * 科室新增
 */
const handleAdd = (node: any) => {
  organizationType.value = 'group'
  currentNode.value = node
  // 判断是否已经存在新增的部门节点
  const existingAddNode = node.children?.find(
    // @ts-ignore
    (node) => node.type === 'add'
  )
  if (existingAddNode) {
    return
  }

  if (node.children) {
    node.children.unshift({
      label: '',
      // @ts-ignore
      type: 'add',
    })
  } else {
    node.children = [
      {
        label: '',
        // @ts-ignore
        type: 'add',
      },
    ]
  }

  // @ts-ignore
  expandedKeys.value[node.key] = true

  nextTick(() => {
    addDeptInput.value.focus()
  })

  showMenu.value = false
}

const editDeptInput = ref()
const handleEdit = (node: any, type: 'dept' | 'group') => {
  organizationType.value = type
  currentNode.value = { ...node }
  node.type = 'edit'

  nextTick(() => {
    editDeptInput.value.focus()
  })
  showMenu.value = false
}

const handleDelete = async (node: any) => {
  if (!node.id) return
  loading.value = true
  try {
    const res = await deptDelete(node.id)
    if (res.status) {
      ElMessage.success('删除成功')
      getDeptList()
    }
  } catch (error) {
    console.log(error)
  } finally {
    showMenu.value = false
    loading.value = false
  }
}

/**
 * 新增部门输入框
 */
const addDeptInput = ref()
const addDept = () => {
  organizationType.value = 'dept'
  // 判断是否已经存在新增的部门节点
  const existingAddNode = deptList.value.find(
    // @ts-ignore
    (node) => node.type === 'add'
  )
  if (existingAddNode) {
    return
  }
  deptList.value.unshift({
    label: '',
    value: '',
    // @ts-ignore
    type: 'add',
    key: getRandomId(),
  })
  nextTick(() => {
    addDeptInput.value.focus()
  })
}

const inputEnter = () => {
  addDeptInput.value?.blur()
  editDeptInput.value?.blur()
}
/**
 * 保存
 */
const handleSave = (node: DeptVo) => {
  nextTick(() => {
    if (organizationType.value == 'dept') {
      saveDept(node)
    } else {
      saveGroup(node)
    }
  })
}

/**
 * 保存部门
 */
const saveDept = async (node: DeptVo) => {
  if (!node.label) {
    deptList.value.shift()
    return
  }
  loading.value = true

  try {
    const res = await deptSave({
      deptName: node.label,
    })
    if (res.status) {
      getDeptList()
      ElMessage.success('添加部门成功')
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

/**
 * 编辑保存
 */
const handleEditSave = (node: DeptVo) => {
  nextTick(() => {
    if (organizationType.value == 'dept') {
      editDept(node)
    } else {
      editGroup(node)
    }
  })
}

/**
 * 部门编辑保存
 */
const editDept = async (node: any) => {
  if (!node.label || node.label.trim() == currentNode.value.label) {
    node.label = currentNode.value.label
    delete node.type
    return
  }
  loading.value = true

  const res = await deptSave({
    deptName: node.label,
    id: currentNode.value.id,
  })

  if (res.status) {
    getDeptList()
    ElMessage.success('编辑成功')
  }
  loading.value = false
}

/**
 * 科室编辑保存
 */
const editGroup = async (node: any) => {
  if (!node.label) {
    node.label = currentNode.value.label
    node.type = 'childrenNode'
    return
  }
  if (node.label.trim() == currentNode.value.label) {
    node.type = 'childrenNode'
    return
  }
  loading.value = true
  const res = await deptSave({
    deptName: node.label,
    parentId: currentNode.value.parentId,
    id: currentNode.value.id,
  })

  if (res.status) {
    getDeptList()
    ElMessage.success('编辑成功')
  }
  loading.value = false
}

/**
 * 保存科室
 */
const saveGroup = async (node: DeptVo) => {
  if (!node.label) {
    if (currentNode.value.children.length > 1) {
      currentNode.value.children = currentNode.value.children.filter(
        (i: DeptVo) => i.type != 'add'
      )
    } else if (currentNode.value.children.length == 1) {
      delete currentNode.value.children
    }
    return
  }
  loading.value = true

  const res = await deptSave({
    deptName: node.label,
    parentId: currentNode.value.value,
  })

  if (res.status) {
    getDeptList()
    ElMessage.success('添加部门成功')
  }
  loading.value = false
}

/**
 * 获取部门列表
 */
onMounted(() => {
  getDeptList()
})
const deptList = ref<deptListRES[]>([])
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    // @ts-ignore
    deptList.value = mapDeptList(res.info, 'init', 0, null)
    useUserStore().setDeptList(res.info)
  }
}

/**
 * tree列表
 */
function mapDeptList(
  deptArray: deptListRES[],
  type: string = '',
  level: number = 0,
  parentId: number | null
): any[] {
  return deptArray.map((i, index) => ({
    ...i,
    label: i.deptName,
    value: i.id,
    key: i.id,
    index: type == 'init' ? index + 1 : '',
    type: type == 'init' ? '' : 'childrenNode',
    level,
    parentId,
    children: i.children?.length
      ? mapDeptList(i.children, '', level + 1, i.id) // 递归处理 children
      : [],
  }))
}
</script>

<style scoped lang="scss">
.dept-bar {
  display: flex;
  height: 100%;
  flex-direction: column;
  width: 240px !important;
}

.dept-header {
  display: flex;
  height: 40px;
  align-items: center;
  justify-content: space-between;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  background: var(--border-dark);
  padding: 4px 16px;
}

.dept-title {
  user-select: none;
  color: var(--text-primary);
}

.add-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  width: 24px;
  cursor: pointer;
  border-radius: 50%;
  background: var(--fill-dark);
  text-align: center;
  line-height: 22px;
}

.tree-wrapper {
  width: 100%;
}

.tree-node {
  position: relative;
  width: 100%;
  user-select: none;
}

.node-content {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.add-node {
  width: 100%;
  color: var(--text-regular);
}

.edit-node {
  position: relative;
  width: 100%;
  color: var(--text-regular);
}

.toggle-icon {
  transition: all 0.3s ease;

  &.expanded {
    transform: rotate(90deg);
  }

  &.collapsed {
    transform: rotate(270deg);
  }
}

:deep(.p-panelmenu) {
  gap: 0;
  user-select: none;

  .p-panelmenu-panel {
    padding: 0 !important;
    border: 0 !important;

    .menu-item {
      height: 40px;
      padding-left: 20px;
      line-height: 40px;
    }
  }
}

.tree-context-menu {
  position: fixed;
  z-index: 10;
  width: 120px;
  height: 108px;
  padding: 12px 0;
  background: var(--fill-dark) !important;
  backdrop-filter: blur(4px);
  // overflow: hidden;
  border: 1px solid var(--border-color) !important;
  border-radius: 12px;

  .menu-item {
    height: 28px;
    padding: 0 12px;
    line-height: 28px;
    background: var(--fill-dark) !important;
    cursor: pointer;

    &:hover {
      background: var(--fill-light) !important;
    }
  }
}

.tree-container {
  position: relative;
  width: 100%;
  flex: 1;
  height: 100%;
  padding-top: 12px;
  // padding-right: 0;
  padding-right: 0;
  overflow: auto;
  background: var(--border-dark);
  border-bottom-left-radius: 12px;
  border-bottom-right-radius: 12px;

  --p-tree-transition-duration: 0.2s;

  .sort {
    display: inline-block;
    width: 16px;
    height: 16px;
    margin-right: 10px;
    font-weight: bold;
    line-height: 16px;
    color: var(--fill-dark);
    text-align: center;
    background-color: var(--text-primary);
    border-radius: 50%;
  }

  .dept {
    // width: calc(100% - 60px);
    width: 140px;
    overflow: hidden; /* 超出部分隐藏 */
    text-overflow: ellipsis; /* 超出部分显示省略号 */
    white-space: nowrap; /* 禁止换行 */
    color: var(--text-primary);
  }

  :deep(.p-tree) {
    padding: 0 !important;
    background: var(--border-dark);
  }

  :deep(.p-tree-root) {
    overflow: unset;
  }

  :deep(.p-tree-node) {
    .p-tree-node-content {
      padding-left: 20px !important;
      border: 1px solid transparent;

      &:hover {
        background: rgb(140 140 141 / 20%);
      }
    }
  }

  :deep(.p-tree-node-content) {
    display: flex;
    flex-direction: row-reverse;
    height: 40px;
    padding: 0 !important;
    padding-right: 10px !important;

    .p-tree-node-label {
      display: inline-block;
      width: 100%;
      height: 100%;
      line-height: 40px;
      cursor: pointer;

      .label {
        display: inline-block;
        width: 100%;
        height: 100%;
        overflow: hidden; /* 超出部分隐藏 */
        text-overflow: ellipsis; /* 超出部分显示省略号 */
        white-space: nowrap; /* 禁止换行 */
      }

      & > div {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        height: 100%;
      }
    }
  }

  :deep(.p-tree-node-children) {
    padding: 0 !important;
  }
}

:deep(.add-input) {
  width: 100%;
  height: 100%;
  padding: 0 10px;
  color: var(--text-primary);
  background: transparent;
  border: none;
  outline: none;
}

:deep(.openContextMenu-active) {
  border: 1px solid var(--primary-color) !important;
}

:deep(.current-active) {
  border: 1px solid var(--primary-color) !important;
}
</style>
