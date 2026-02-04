<template>
  <div class="dept-bar">
    <div>
      <div class="dept-header">
        <div class="dept-title">组织架构</div>
        <div class="add-btn" @click="addDept" v-auth="['部门编辑', useRoute()]">
          <svg-icon icon-class="plus" size="12px" color="var(--icon-primary)" />
        </div>
      </div>
    </div>

    <div class="dept-content">
      <el-menu
        ref="deptMenu"
        class="dept-menu"
        @open="handleOpen"
        @close="handleClose"
        :style="{ height: `${props.height - 20}px` }"
        @select="handleClick"
      >
        <div v-for="item in deptList" :key="item.id || item.key">
          <el-sub-menu :index="item.id" v-if="item.children">
            <template #title>
              <div
                @contextmenu.prevent="
                  openContextMenu(item, $event, `dept-${item.id}`)
                "
                @click.stop="setCurrentDept(item, $event, `dept-${item.id}`)"
                class="node-container"
                :id="`dept-${item.id}`"
                :style="{
                  'padding-left': `${item.level * 28}px`,
                }"
              >
                <div
                  :style="{
                    'padding-left': `${item.level * 28}px`,
                  }"
                >
                  <div v-if="item.type == 'add'" class="add-container">
                    <el-input
                      type="text"
                      class="add-input"
                      ref="addDeptInput"
                      v-model="item.label"
                      @blur="handleSave(item)"
                      @keydown.enter="inputEnter"
                    />
                  </div>
                  <div v-else-if="item.type == 'edit'">
                    <el-input
                      autofocus
                      ref="editDeptInput"
                      v-model="item.label"
                      @blur="handleEditSave(item)"
                      @keydown.enter="inputEnter"
                    />
                  </div>
                  <div v-else class="node-content">
                    <div class="flex-1">
                      <span class="label-container">
                        <span class="sort">{{ item.index }}</span>
                        <span class="dept">{{ item.label }}</span>
                      </span>
                    </div>

                    <div class="icon-container" @click.stop="openDept(item)">
                      <svg-icon
                        class="menu-check-svg"
                        :class="{
                          'rotate-90': openIds.includes(item.id),
                          'rotate-270': !openIds.includes(item.id),
                        }"
                        icon-class="arrowtriangle"
                        size="12px"
                        color="#8e8e8e"
                      />
                    </div>
                  </div>
                </div>

                <!-- 右键菜单 -->
                <div
                  v-if="showMenu && item.value === currentNode.value"
                  :style="menuPosition"
                  class="tree-context-menu"
                  v-auth="['部门编辑', useRoute()]"
                >
                  <div class="menu-item" @click.stop="handleAdd(item)">
                    添加
                  </div>
                  <div class="menu-item" @click.stop="handleEdit(item, 'dept')">
                    编辑
                  </div>
                  <div class="menu-item" @click.stop="handleDelete(item)">
                    删除
                  </div>
                </div>
              </div>
            </template>
            <el-menu-item
              :index="child.id"
              v-for="child in item.children"
              :key="child.id"
            >
              <div
                @contextmenu.prevent="
                  openContextMenu(child, $event, `dept-${child.id}`)
                "
                @click.stop="setCurrentDept(child, $event, `dept-${child.id}`)"
                class="child-node-container"
                :id="`dept-${child.id}`"
                :style="{
                  'padding-left': `${child.level * 28}px`,
                }"
              >
                <div v-if="child.type == 'add'" class="add-container">
                  <el-input
                    type="text"
                    class="add-input"
                    ref="addDeptInput"
                    v-model="child.label"
                    @blur="handleSave(child)"
                    @keydown.enter="inputEnter"
                  />
                </div>
                <div v-else-if="child.type == 'edit'" class="edit-container">
                  <el-input
                    v-model="child.label"
                    ref="editDeptInput"
                    @blur="handleEditSave(child)"
                    @keydown.enter="inputEnter"
                  />
                </div>
                <div v-else>
                  {{ child.label }}
                </div>

                <div
                  v-if="showMenu && child.key === currentNode.key"
                  :style="menuPosition"
                  class="tree-context-menu"
                  v-auth="['部门编辑', useRoute()]"
                >
                  <div
                    class="menu-item"
                    @click.stop="handleEdit(child, 'group')"
                  >
                    编辑
                  </div>
                  <div class="menu-item" @click.stop="handleDelete(child)">
                    删除
                  </div>
                </div>
              </div>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item :index="item.id || item.key" v-else>
            <div
              @contextmenu.prevent="
                openContextMenu(item, $event, `dept-${item.id || item.key}`)
              "
              @click.stop="
                setCurrentDept(item, $event, `dept-${item.id || item.key}`)
              "
              class="node-container"
              :id="`dept-${item.id || item.key}`"
              :style="{
                'padding-left': `${item.level * 28}px`,
              }"
            >
              <div v-if="item.type == 'add'" class="add-container">
                <el-input
                  type="text"
                  class="add-input"
                  ref="addDeptInput"
                  v-model="item.label"
                  @blur="handleSave(item)"
                  @keydown.enter="inputEnter"
                />
              </div>
              <div
                v-else-if="item.type == 'edit'"
                class="edit-container"
                @click.stop
              >
                <el-input
                  v-model="item.label"
                  ref="editDeptInput"
                  class="w-full"
                  @blur="handleEditSave(item)"
                  @keydown.enter="inputEnter"
                />
              </div>
              <span class="label-container full" v-else>
                <span class="sort">{{ item.index }}</span>
                <span class="dept">{{ item.label }}</span>
              </span>

              <!-- 右键菜单 -->
              <div
                v-if="showMenu && item.value === currentNode.value"
                :style="menuPosition"
                class="tree-context-menu"
                v-auth="['部门编辑', useRoute()]"
              >
                <div class="menu-item" @click.stop="handleAdd(item)">添加</div>
                <div class="menu-item" @click.stop="handleEdit(item, 'dept')">
                  编辑
                </div>
                <div class="menu-item" @click.stop="handleDelete(item)">
                  删除
                </div>
              </div>
            </div>
          </el-menu-item>
        </div>
      </el-menu>
    </div>
  </div>
</template>

<script setup lang="ts">
import { deptDelete, deptListApi, deptSave } from '@common/api/sat-basic/dept'
import { deptListRES, DeptVo } from '@common/api/sat-basic/types/deptModel'
import { useUserStore } from '@oa/store'

import { nextTick, onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { getRandomId } from '@monorepo/utils'

const User = useUserStore()

const showMenu = ref(false)
const loading = ref(false)
const menuPosition = reactive({ top: '0px', left: '0px' })
// 分组类型
const organizationType = ref<'dept' | 'group'>('dept')

const props = defineProps<{
  height: number
  disabled?: boolean
}>()

const handleClick = (key: string, keyPath: string[]) => {
  console.log(key, keyPath, 1011)
}

const handleOpen = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
const handleClose = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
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

    console.log(deptList.value, 1000000011)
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
      : undefined,
  }))
}

// 当前操作的node
const currentNode = ref()
const openContextMenu: any = (node: any, event: MouseEvent, nodeId: string) => {
  if (props.disabled) {
    return
  }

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

const setCurrentDept: any = (
  node: any,
  event: MouseEvent,
  nodeId: string,
  type?: 'menu-item' | ''
) => {
  document.querySelectorAll('.current-active').forEach((item) => {
    item.classList.remove('current-active')
  })
  if (User.currentDept && node.id == User.currentDept) {
    User.setCurrentDept('')
    return
  }

  nextTick(() => {
    const El = document.getElementById(nodeId)
    El?.parentElement?.classList.add('current-active')

    User.setCurrentDept(node.id)
    event.preventDefault()
  })
}

/**
 * 科室新增
 */
const deptMenu = ref()
const addDeptInput = ref()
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

  //   expandedKeys.value[node.key] = true
  deptMenu.value?.open(node.id)

  nextTick(() => {
    if (addDeptInput.value) {
      if (Array.isArray(addDeptInput.value)) {
        addDeptInput.value[0].focus()
      } else {
        addDeptInput.value.focus()
      }
    }
  })

  showMenu.value = false
}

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
  const newKey = getRandomId()
  deptList.value.unshift({
    label: '',
    value: '',
    // @ts-ignore
    type: 'add',
    key: newKey,
    level: 0,
  })
  nextTick(() => {
    if (addDeptInput.value) {
      if (Array.isArray(addDeptInput.value)) {
        addDeptInput.value[0].focus()
      } else {
        addDeptInput.value.focus()
      }
    }
  })
}

const openIds = ref<string[]>([])
const openDept = (node: any) => {
  if (openIds.value.includes(node.id)) {
    deptMenu.value?.close(node.id)
    openIds.value = openIds.value.filter((id) => id !== node.id)
  } else if (node.children) {
    deptMenu.value?.open(node.id)
    openIds.value.push(node.id)
  }
}

/**
 * 编辑部门
 */
const editDeptInput = ref()
const handleEdit = (node: any, type: 'dept' | 'group') => {
  organizationType.value = type
  currentNode.value = { ...node }
  node.type = 'edit'

  nextTick(() => {
    if (editDeptInput.value) {
      if (Array.isArray(editDeptInput.value)) {
        editDeptInput.value[0].focus()
      } else {
        editDeptInput.value.focus()
      }
    }
  })
  showMenu.value = false
}

/**
 * 删除部门
 */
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
 * 保存
 */
const handleSave = (node: DeptVo) => {
  console.log(node, 1011)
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

const inputEnter = () => {
  addDeptInput.value?.blur()
  editDeptInput.value?.blur()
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

// 获取部门下用户数量
const getUserLength = (node: any) => {
  console.log(node, 'node')
}
</script>

<style scoped lang="scss">
.dept-bar {
  display: flex;
  height: 100%;
  flex-direction: column;
  width: 240px !important;
  // background: var(--border-dark);
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  padding: 0 5px;
}

:deep(.el-menu) {
  border: none !important;
  overflow: auto;
  height: calc(100% - 10px);
}

.dept-menu {
  overflow: auto;
  user-select: none;
}

.node-container {
  position: relative;
  width: 100%;
  border: 1px solid transparent;
  user-select: none;
}

.add-container {
  position: relative;
}

.node-content {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-1 {
  width: calc(100% - 16px);
}

.label-container {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 16px;

  &.full {
    width: 100%;
  }
}

.icon-container {
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
}

.menu-check-svg {
  transition: all 0.3s;

  &.rotate-90 {
    transform: rotate(90deg);
  }

  &.rotate-270 {
    transform: rotate(270deg);
  }
}

.child-node-container {
  position: relative;
  width: 100%;
  user-select: none;
}

.edit-container {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
}

.w-full {
  width: 100%;
}

:deep(.el-sub-menu__title) {
  padding-left: 0 !important;
  padding-right: 0 !important;
  height: 40px !important;
  line-height: 40px !important;
  font-size: 12px !important;
  border-radius: 4px !important;
  &:hover {
    background: var(--fill-light);
  }
}

.dept-header {
  display: flex;
  height: 40px;
  align-items: center;
  justify-content: space-between;
  padding: 4px 16px;
}

:deep(.el-menu-item) {
  padding-left: 16px !important;
  padding-right: 16px !important;
  height: 40px !important;
  line-height: 40px !important;
  font-size: 12px !important;
  border-radius: 4px !important;
  border: 1px solid transparent !important;

  &:hover {
    background: var(--fill-light);
  }
}

.sort {
  display: inline-block;
  width: 16px;
  height: 16px;
  margin-right: 10px;
  font-weight: bold;
  line-height: 16px;
  color: #000;
  text-align: center;
  background-color: #fff;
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

:deep(.el-icon) {
  display: none;
}

.dept-content {
  overflow: auto;
  height: 100%;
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
  border: 1px solid var(--text-placeholder) !important;
  border-radius: 12px;
  user-select: none;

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

:deep(.add-input) {
  width: 100%;
  height: 40px;
  padding: 0 10px;
  line-height: 40px;
  color: var(--text-primary);
  background: transparent;
  border: none;
  outline: none;
}

:deep(.el-sub-menu) {
  border: 1px solid transparent !important;
  .el-sub-menu__title {
    padding-left: 16px !important;
    padding-right: 16px !important;
  }

  .menu-check-svg {
    use {
      fill: var(--icon-regular) !important;
    }
  }
}

:deep(.current-active) {
  border: 1px solid var(--primary-color) !important;
  transition: none !important;
}
</style>
