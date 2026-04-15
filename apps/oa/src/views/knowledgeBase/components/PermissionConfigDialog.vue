<template>
  <Dialog
    v-model:visible="_visible"
    title="审批配置"
    width="1200px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="permission-config-container" ref="container">
      <div class="mb-3 flex items-center gap-2">
        <div class="relative flex-1">
          <Input
            v-model="searchText"
            placeholder="搜索部门"
            size="small"
            :prefix-icon="Search"
            clearable
          />
        </div>
        <Button size="small" type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          <span class="ml-1">新增</span>
        </Button>
      </div>

      <vxe-table
        ref="tableRef"
        :data="filteredList"
        :height="tableHeight - 10"
        border="inner"
        align="center"
        :row-config="{ isHover: true, height: 50 }"
      >
        <vxe-column type="seq" title="序号" width="60" />
        <vxe-column
          title="部门"
          width="220"
        >
          <template #default="{ row }">
            <Select
              v-if="row.editing"
              v-model="row.deptId"
              placeholder="请选择部门"
              clearable
              filterable
              :filter-method="filterDept"
              teleported
            >
              <SelectOption
                v-for="dept in deptFilteredList"
                :key="dept.id"
                :label="dept.deptName"
                :value="dept.id"
              />
            </Select>
            <span v-else class="dept-name">
              {{ getDeptName(row.deptId) }}
            </span>
          </template>
        </vxe-column>

        <vxe-column title="审批人" min-width="220">
          <template #default="{ row }">
            <UserSelectSearch
              v-if="row.editing"
              v-model="row.userIds"
              :options="Profile.userSelect"
              :Base="{ userNicknameMap: Profile.userNicknameMap }"
              left-border-radius
              input-full
              :max-tags="10"
              :is-mobile="false"
            />
            <div v-else class="user-tags">
              <template v-if="row.userIds && row.userIds.length">
                <Tag
                  v-for="userId in row.userIds.slice(0, 10)"
                  :key="userId"
                  type="primary"
                  size="small"
                  effect="plain"
                >
                  {{ Profile.userNicknameMap[userId] || '--' }}
                </Tag>
                <Tag
                  v-if="row.userIds.length > 10"
                  type="info"
                  size="small"
                  effect="plain"
                >
                  +{{ row.userIds.length - 10 }}
                </Tag>
              </template>
              <span v-else class="empty-text">未设置</span>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="120" fixed="right">
          <template #default="{ row, rowIndex }">
            <div class="action-btns">
              <template v-if="row.editing">
                <Button
                  type="success"
                  size="small"
                  class="p-0!"
                  text
                  @click="handleSave(row, rowIndex)"
                >
                  保存
                </Button>
                <Button
                  type="danger"
                  size="small"
                  class="p-0!"
                  text
                  @click="handleCancel(row)"
                >
                  删除
                </Button>
              </template>
              <template v-else>
                <Button type="primary" size="small" text @click="handleEdit(row)">
                  编辑
                </Button>
                <Button
                  type="danger"
                  size="small"
                  text
                  @click="handleDelete(row)"
                >
                  删除
                </Button>
              </template>
            </div>
          </template>
        </vxe-column>
      </vxe-table>

      <div class="mt-3 flex justify-end">
        <Button @click="handleClose" size="small">关闭</Button>
      </div>
    </div>

    <ConfirmDialog
      v-model:visible="confirmVisible"
      :title="`确定删除【${Profile.userMap[currentDeleteRow?.deptId]?.label}】权限吗？`"
      :confirm-text="'确定'"
      :confirm-type="'danger'"
      @confirm="confirmDelete"
      :loading="deleteLoading"
      append-to-body
    />
  </Dialog>
</template>

<script setup lang="ts">
import { Plus, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import { computed, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, ConfirmDialog, Dialog, Input, Tag, Select, SelectOption } from '@monorepo/ui'
import UserSelectSearch from '@monorepo/ui/components/UserSelect/UserSelectSearch.vue'

import { deptListApi } from '@common/api/sat-basic/dept'

import { useDataBaseStore } from '@oa/store'

import {
  getDatasetFileAccessList,
  removeDatasetFileAccess,
  saveDatasetFileAccess,
} from '@oa/api/reg-dataset'

const Profile = useDataBaseStore()

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const _visible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit('update:visible', val),
})

const container = ref<HTMLElement>()
const { height } = useElementSize(container)
const tableHeight = computed(() => height.value - 30)

const tableData = ref<any[]>([])
const searchText = ref('')
const deptSearchText = ref('') // Select 组件内的筛选文本（独立状态）

const confirmVisible = ref(false)
const currentDeleteRow = ref<any>(null)
const deleteLoading = ref(false)

// 部门列表（树形）
const deptTree = ref<any[]>([])
const flatDeptList = computed(() => {
  const result: any[] = []
  function flatten(list: any[]) {
    for (const item of list) {
      result.push(item)
      if (item.children?.length) {
        flatten(item.children)
      }
    }
  }
  flatten(deptTree.value)
  return result
})

// 部门搜索过滤（Select 内部筛选，使用独立状态）
const deptFilteredList = computed(() => {
  if (!deptSearchText.value) return flatDeptList.value
  return flatDeptList.value.filter((dept) =>
    PinyinMatch.match(dept.deptName, deptSearchText.value)
  )
})

const filterDept = (query: string) => {
  deptSearchText.value = query
}

// 获取部门名称
const getDeptName = (deptId: number) => {
  const dept = flatDeptList.value.find((d) => d.id === deptId)
  return dept?.deptName || '--'
}

// 列表搜索过滤（按部门名）
const filteredList = computed(() => {
  if (!searchText.value) return tableData.value
  return tableData.value.filter((row) => {
    const deptName = getDeptName(row.deptId)
    return PinyinMatch.match(deptName, searchText.value)
  })
})

// 获取部门列表
const getDeptList = async () => {
  if (deptTree.value.length > 0) return
  const res = await deptListApi()
  if (res.status) {
    deptTree.value = res.info
  }
}

// 加载权限列表
const loadPermissionList = async () => {
  const res = await getDatasetFileAccessList({
    current: 1,
    size: 10000,
  })
  if (res.status) {
    const records = res.info?.records || res.info || []
    tableData.value = records.map((item: any, idx: number) => ({
      ...item,
      userIds: item.userList
        ? typeof item.userList === 'string'
          ? JSON.parse(item.userList)
          : item.userList
        : [],
      editing: false,
      _isNew: false,
      _originalData: null,
      _uniqueKey: `row-${item.id || idx}-${Date.now()}`,
    }))
  }
}

// 新增行
const handleAdd = () => {
  const newRow = {
    id: 0,
    deptId: null,
    userIds: [],
    editing: true,
    _isNew: true,
    _originalData: null,
    _uniqueKey: `new-${Date.now()}`,
  }
  tableData.value.unshift(newRow)
}

// 编辑行
const handleEdit = (row: any) => {
  row._originalData = {
    deptId: row.deptId,
    userIds: [...row.userIds],
  }
  row.editing = true
}

// 保存行
const handleSave = async (row: any) => {
  if (!row.deptId) {
    ElMessage.warning('请选择部门')
    return
  }
  if (!row.userIds || row.userIds.length === 0) {
    ElMessage.warning('请选择授权用户')
    return
  }

  // 检查是否存在重复部门
  const hasDuplicate = tableData.value.some(
    (item) => item !== row && item.deptId === row.deptId
  )
  if (hasDuplicate) {
    ElMessage.warning('该部门已存在，不允许重复添加')
    return
  }

  const res = await saveDatasetFileAccess({
    id: row._isNew ? undefined : row.id,
    deptId: row.deptId,
    userList: row.userIds,
  })

  if (res.status) {
    ElMessage.success(row._isNew ? '新增成功' : '保存成功')
    if (row._isNew) {
      row.id = res.info?.id || row.id
      row._isNew = false
    }
    row.editing = false
    row._originalData = null
    loadPermissionList()
  }
}

// 取消编辑
const handleCancel = (row: any) => {
  if (row._isNew) {
    tableData.value = tableData.value.filter((r) => r !== row)
    return
  }
  if (row._originalData) {
    row.deptId = row._originalData.deptId
    row.userIds = row._originalData.userIds
  }
  row.editing = false
  row._originalData = null
}

// 删除行（弹出确认）
const handleDelete = (row: any) => {
  if (row._isNew) {
    tableData.value = tableData.value.filter((r) => r !== row)
    return
  }
  currentDeleteRow.value = row
  confirmVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  if (!currentDeleteRow.value) return
  deleteLoading.value = true
  try {
    const res = await removeDatasetFileAccess(currentDeleteRow.value.id)
    if (res.status) {
      ElMessage.success('删除成功')
      tableData.value = tableData.value.filter((r) => r !== currentDeleteRow.value)
      confirmVisible.value = false
    }
  } catch (error) {
    console.error(error)
  } finally {
    deleteLoading.value = false
    currentDeleteRow.value = null
  }
}

// 关闭弹窗
const handleClose = () => {
  _visible.value = false
}

// 弹窗打开时加载数据
watch(
  () => props.visible,
  (val) => {
    if (val) {
      searchText.value = ''
      deptSearchText.value = ''
      getDeptList()
      loadPermissionList()
    }
  }
)
</script>

<style scoped lang="scss">
.permission-config-container {
  display: flex;
  flex-direction: column;
  height: 600px;
}

:deep(.vxe-table--render-wrapper) {
  color: var(--text-primary);
  background-color: var(--fill-dark);

  .vxe-header--column {
    background-color: var(--info-color);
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

:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--text-placeholder) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
  }
}

.action-btns {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.user-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: 28px;

  .empty-text {
    font-size: 13px;
    color: var(--text-placeholder);
  }
}

.dept-name {
  font-size: 13px;
  color: var(--text-primary);
}

:deep(.el-select .el-input__wrapper) {
  background-color: var(--fill-dark) !important;
  box-shadow: none !important;
}

:deep(.el-input__wrapper) {
  background-color: var(--fill-dark) !important;
  box-shadow: none !important;
}
</style>
