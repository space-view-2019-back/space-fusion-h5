<template>
  <div class="project-group-container">
    <!-- 头部 -->
    <div class="project-group-header">
      <div class="breadcrumb-container">
        <div
          class="breadcrumb-item"
          :class="{
            'breadcrumb-item--inactive': index < breadcrumb.length - 1,
            'breadcrumb-item--active': index === breadcrumb.length - 1,
          }"
          v-for="(item, index) in breadcrumb"
          :key="index"
        >
          <Button
            v-if="index === 0"
            link
            :type="index === breadcrumb.length - 1 ? 'primary' : 'info'"
            @click="handleBreadcrumbClick(item.value)"
            class="home-button"
          >
            <el-icon size="18px">
              <HomeFilled />
            </el-icon>
          </Button>
          <Button
            v-else
            link
            :type="index === breadcrumb.length - 1 ? 'primary' : 'info'"
            @click="handleBreadcrumbClick(item.value)"
          >
            {{ item.label }}
          </Button>
          <el-icon v-if="index < breadcrumb.length - 1">
            <ArrowRight />
          </el-icon>
        </div>
      </div>
      <div class="header-actions">
        <div class="search-container">
          <Input
            class="search-input"
            type="text"
            placeholder="请输入搜索内容"
            v-model="value"
            @input="handleFilterTableData"
            :suffix-icon="Search"
          />
        </div>
        <Button type="success" @click="addMember" v-auth="['添加授权', route]">
          <template #icon>
            <svg-icon size="16px" icon-class="addUser" />
          </template>
          <span class="button-text">添加授权</span>
        </Button>
        <Button
          type="primary"
          @click="createSubGroup"
          v-auth="['创建子组', route]"
        >
          <template #icon>
            <svg-icon size="16px" icon-class="subGroup" />
          </template>
          <span class="button-text">创建子组</span>
        </Button>
      </div>
    </div>
    <!-- 表格 -->
    <div class="details-table-container" ref="tableContainer">
      <vxe-table
        align="center"
        ref="tableRef"
        class="table-content"
        :height="height - 10"
        :loading="tableLoading"
        border="none"
        :row-config="{ useKey: true, keyField: 'id', height: 68 }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :data="filterTableData"
        show-overflow
        @cell-click="handleCellClick"
      >
        <vxe-column type="seq" title="序号" min-width="80" />
        <vxe-column title="名称" width="220" align="left" header-align="center">
          <template #default="{ row }">
            <!-- 项目组 -->
            <div
              v-if="row.subjectType === SubjectTypeEnum.Team"
              class="team-row"
            >
              <div class="team-badge">团</div>
              <span>{{ row.name }}</span>
            </div>
            <!-- 项目组-成员 -->
            <div
              v-else-if="row.subjectType === SubjectTypeEnum.TeamMember"
              class="member-row"
            >
              <div v-if="row.userInfo?.avatar" class="avatar-container">
                <img class="avatar-image" :src="row.userInfo?.avatar" alt="" />
              </div>
              <div v-else class="avatar-placeholder">
                {{ row.name?.slice(-1) }}
              </div>
              <span>{{ row.name }}</span>
              <Tag
                v-if="row.userRole === UserRoleEnum.ADMIN"
                effect="plain"
                type="primary"
                size="small"
              >
                管
              </Tag>
              <Tag
                v-else-if="row.userRole === UserRoleEnum.SUB_ADMIN"
                effect="plain"
                type="success"
              >
                子管理员
              </Tag>
            </div>
            <!-- 项目组-部门 -->
            <div
              v-else-if="row.subjectType === SubjectTypeEnum.TeamDept"
              class="dept-row"
            >
              <div class="dept-badge">部</div>
              <div>{{ row.name }}</div>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="信息" min-width="220">
          <template #default="{ row }">
            <div
              v-if="row.subjectType === SubjectTypeEnum.Team"
              class="team-info"
            >
              <span>{{ getNicknames(row.teamMemberList) }}</span>
              <Tag v-if="row.teamMemberList.length - 3 > 0" type="info" hit>
                +{{ row.teamMemberList.length - 3 }}
              </Tag>
            </div>
            <div v-else class="member-info">
              <Tag
                type="info"
                v-for="(item, index) in row.tags || []"
                :key="index"
                closable
                @close="removeTag(row, index)"
              >
                {{ item }}
              </Tag>
              <div v-if="row.showAdd" class="tag-input-container">
                <Input
                  :id="`input-${row.teamMemberId}`"
                  class="input-tag tag-input"
                  type="text"
                  v-model="row.tempTag"
                  @blur="blurInput(row)"
                  @keydown.enter="blurInput(row)"
                  @clear="closeAdd(row)"
                  clearable
                />
              </div>

              <Button type="info" size="small" @click="addTag(row)">
                <template #icon>
                  <svg-icon size="12px" icon-class="plus" />
                </template>
              </Button>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="用户权限类型" min-width="120">
          <template #default="{ row }">
            <Tag
              effect="plain"
              :type="
                row.permissionType === PermissionTypeEnum.TEAM
                  ? 'primary'
                  : 'success'
              "
              v-if="
                row.userRole !== UserRoleEnum.ADMIN &&
                row.subjectType === SubjectTypeEnum.TeamMember
              "
            >
              {{
                row.permissionType === PermissionTypeEnum.TEAM
                  ? '组权限'
                  : row.permissionType === PermissionTypeEnum.CUSTOM_USER
                    ? '用户权限'
                    : '部门权限'
              }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="操作" min-width="220">
          <template #default="{ row }">
            <div class="action-buttons">
              <Button
                type="warning"
                link
                v-if="
                  row.userRole !== UserRoleEnum.ADMIN &&
                  row.subjectType === SubjectTypeEnum.TeamMember &&
                  hasAuth('组权限切换', route)
                "
                @click.stop="changePermission(row)"
              >
                {{
                  row.permissionType === PermissionTypeEnum.TEAM
                    ? '切换为用户权限'
                    : '切换为组权限'
                }}
              </Button>
              <Button
                type="warning"
                link
                v-if="
                  row.userRole === UserRoleEnum.COMMON &&
                  hasAuth('设置管理员', route)
                "
                @click.stop="setAdmin(row, true)"
              >
                设为管理员
              </Button>
              <Button
                type="warning"
                link
                v-else-if="
                  (row.userRole === UserRoleEnum.SUB_ADMIN ||
                    row.userRole === UserRoleEnum.ADMIN) &&
                  hasAuth('设置管理员', route)
                "
                @click.stop="setAdmin(row, false)"
              >
                设为普通用户
              </Button>
              <Button
                type="primary"
                link
                @click.stop="queryDetail(row)"
                v-if="getAuthAssign(row) && hasAuth('权限分配', route)"
              >
                权限分配
              </Button>

              <Popconfirm title="确认删除?" @confirm="delConfirm(row)">
                <template #reference>
                  <Button
                    type="danger"
                    link
                    :loading="row.loading"
                    @click.stop
                    v-auth="['删除用户或组', route]"
                  >
                    移除
                  </Button>
                </template>
              </Popconfirm>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <!-- 添加项目组成员弹窗  -->
    <AddMember />
    <!-- 创建子组弹窗  -->
    <CreateSubGroup />
    <!-- 查看权限弹窗  -->
    <EditProjectGroupDialog />
  </div>
</template>

<script lang="ts" setup>
import { ArrowRight, HomeFilled, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import { VxeColumn, VxeTable, VxeTableInstance } from 'vxe-table'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  PropType,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Input, Popconfirm, Tag } from '../../../../../packages/ui'
import { sleep } from '../../../../../utils'
import { SystemVo } from '../../../api/sat-basic/System'
import TeamAPI from '../../../api/sat-basic/TeamModel'
import {
  PermissionTypeEnum,
  SubjectTypeEnum,
  Team,
  TeamMember,
  TeamMemberItem,
  UserRoleEnum,
} from '../../../api/sat-basic/types/TeamModelTypes'
import { hasAuth } from '../../../directive/vAuth'
import { useAppStore, useProject } from '../../../store'
import eventbus from '../../../utils/eventbus'
import AddMember from './AddMember.vue'
import CreateSubGroup from './CreateSubGroup.vue'
import EditProjectGroupDialog from './EditProjectGroupDialog.vue'

const props = defineProps({
  selectList: {
    type: Array as PropType<SystemVo[]>,
    default: () => [],
  },
})

const route = useRoute()

const projectStore = useProject()
const appstore = useAppStore()

const value = ref('')
const tableLoading = ref(false)

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
watch(
  height,
  (val) => {
    console.log('height', val)
  },
  {
    immediate: true,
  }
)
const tableList = ref<TeamMemberItem[]>([])

const filterTableData = ref<TeamMemberItem[]>([])
const handleFilterTableData = () => {
  if (!value.value) {
    filterTableData.value = tableList.value
    return
  }
  const filterWords = value.value.trim().toUpperCase()
  filterTableData.value = tableList.value.filter((item) => {
    return item.name.toUpperCase().indexOf(filterWords) > -1
  })
}

const getAuthAssign = (row: TeamMemberItem) => {
  return (
    row.subjectType === SubjectTypeEnum.Team ||
    (row.subjectType === SubjectTypeEnum.TeamMember &&
      row.permissionType === PermissionTypeEnum.CUSTOM_USER) ||
    (row.subjectType === SubjectTypeEnum.TeamDept &&
      row.permissionType === PermissionTypeEnum.DEPT)
  )
}

/**
 * 面包屑
 */
const breadcrumb = computed(() => projectStore.breadcrumb)

const getNicknames = (list: any[]) => {
  return list
    .slice(0, 3)
    .map((item) => item.nickname)
    .join('、')
}

const createSubGroup = () => {
  eventbus.$emit('createSubGroupDialog')
}

const addMember = () => {
  eventbus.$emit('addMemberDialog')
}

const tableRef = ref<VxeTableInstance>()

/**
 * 点击表格行查看成员
 */
const handleCellClick = async ({ row }: { row: TeamMemberItem }) => {
  if (row.subjectType === SubjectTypeEnum.Team) {
    tableLoading.value = true
    const newBreadcrumb = cloneDeep(breadcrumb.value)
    newBreadcrumb.push({
      label: row.name as string,
      value: row.teamId as string,
    })
    projectStore.setBreadcrumb(newBreadcrumb)
    await getProjectMembers()
  }
}

const changePermission = (row: TeamMember) => {
  ElMessageBox.confirm(
    `是否将【${row.name}】的权限切换为【${
      row.permissionType === PermissionTypeEnum.TEAM ? '用户权限' : '组权限'
    }】?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    const { status } = await TeamAPI.setCustomPermission(
      (row as TeamMember).teamMemberId
    )
    if (status) {
      ElMessage.success('权限切换成功')
      await getProjectMembers()
    }
  })
}

const setAdmin = (row: TeamMemberItem, isAdmin: boolean) => {
  ElMessageBox.confirm(
    `确定将【${row.name}】设为${isAdmin ? '管理员' : '普通用户'}?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    const { status } = await TeamAPI.setAdmin((row as TeamMember).teamMemberId)
    if (status) {
      ElMessage.success('设置管理员成功')
      await getProjectMembers()
    }
  })
}

/**
 * 查看权限
 */
const queryDetail = async (row: TeamMemberItem) => {
  // 查看子团队、或人的权限分配
  projectStore.setCurrentRow(row as Team)
  // projectStore.setCurrentTab('1')
  eventbus.$emit('editProjectGroupDialog', row)
}

/**
 * 获取团队组成员列表
 */
const getProjectMembers = async () => {
  tableLoading.value = true
  try {
    if (breadcrumb.value.length === 0) {
      tableList.value = []
      return
    }
    const teamId = breadcrumb.value[breadcrumb.value.length - 1].value
    const systemId = appstore.selectSystemId
    const { status, info } = await TeamAPI.teamMemberList(systemId, teamId)
    if (status) {
      const list = transform(info)
      tableList.value = list
      handleFilterTableData()
    }
  } catch (error) {
    tableList.value = []
    console.log(error)
  } finally {
    tableLoading.value = false
  }
}

function transform(info: TeamMemberItem[]) {
  return info.map((item) => {
    const e = item
    if (!e.tags) {
      e.tags = []
    } else {
      e.tags = JSON.parse(e.tags as string)
    }
    e.showAdd = false
    e.tempTag = ''
    e.loading = false
    return e
  })
}

const updateBreadcrumb = async () => {
  if (props.selectList.length === 0 || !appstore.selectSystemId) {
    await sleep(100)
    await updateBreadcrumb()
    return
  }
  const newBreadcrumb: Array<{ label: string; value: string }> = []
  const findSystem = props.selectList.find(
    (e) => e.id === appstore.selectSystemId
  )
  if (findSystem) {
    newBreadcrumb.push({
      label: findSystem.name as string,
      value: findSystem.id as string,
    })
  }
  projectStore.setBreadcrumb(newBreadcrumb)
}

const handleBreadcrumbClick = (value: string) => {
  const findIndex = breadcrumb.value.findIndex((e) => e.value === value)
  if (findIndex > -1) {
    projectStore.setBreadcrumb(breadcrumb.value.slice(0, findIndex + 1))
  }
  getProjectMembers()
}

/**
 * 切换系统id时，刷新团队成员列表
 */
watch(
  () => appstore.selectSystemId,
  async (val) => {
    if (!val) return
    await updateBreadcrumb()
    getProjectMembers()
  },
  {
    immediate: true,
  }
)

const delConfirm = async (item: TeamMemberItem) => {
  item.loading = true
  try {
    if (
      item.subjectType === SubjectTypeEnum.TeamMember ||
      item.subjectType === SubjectTypeEnum.TeamDept
    ) {
      await delMember((item as TeamMember).teamMemberId)
    } else {
      await delSubGroup((item as Team).teamId)
    }
  } finally {
    item.loading = false
  }
}

/**
 * 删除团队组成员
 */
const delMember = async (teamMemberId: string) => {
  const { status } = await TeamAPI.removeMember(teamMemberId)
  if (status) {
    ElMessage.success('删除成员成功')
    await getProjectMembers()
  }
}

/**
 * 删除团队
 */
const delSubGroup = async (teamId: string) => {
  const { status } = await TeamAPI.remove(teamId)
  if (status) {
    ElMessage.success('删除团队成功')
    await getProjectMembers()
  }
}

/**
 * 删除标签
 */
const removeTag = async (row: any, index: number) => {
  const tags = cloneDeep(row.tags)
  tags.splice(index, 1)
  console.log(tags)
  const tagsStr = tags.length > 0 ? JSON.stringify(tags) : ''
  await updateMemberTag(row.teamMemberId, tagsStr)
}

const addTag = (row: any) => {
  row.showAdd = true
  nextTick(() => {
    const input = document.getElementById(`input-${row.teamMemberId}`)
    input?.focus()
  })
}

const closeAdd = (row: any) => {
  row.tempTag = ''
  row.showAdd = false
}

const blurInput = async (row: any) => {
  console.log(row)
  row.showAdd = false
  if (row.tempTag?.trim()) {
    row.tags.push(row.tempTag.trim())
  } else {
    row.tempTag = ''
    return
  }
  row.tempTag = ''
  const tagsStr = JSON.stringify(row.tags)
  await updateMemberTag(row.teamMemberId, tagsStr)
}

const updateMemberTag = async (teamMemberId: string, tagsStr: string) => {
  const { status } = await TeamAPI.updateMemberTag(teamMemberId, tagsStr)
  if (status) {
    ElMessage.success('标签更新成功')
    await getProjectMembers()
  }
}

onMounted(() => {
  eventbus.$on('refreshProjectMembers', () => {
    getProjectMembers()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('refreshProjectMembers')
})
</script>

<style lang="scss" scoped>
.project-group-container {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.project-group-header {
  display: flex;
  height: 56px;
  align-items: center;
  border-bottom: 1px solid var(--border-dark);
  padding-left: 1rem;
  padding-right: 1rem;
}

.breadcrumb-container {
  margin-right: auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.breadcrumb-item {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.5rem;

  &--inactive {
    color: var(--text-placeholder);
  }

  &--active {
    color: var(--text-primary);
  }
}

.home-button {
  margin-bottom: 2px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.search-container {
  position: relative;
  width: 200px;
}

.search-input {
  width: 100%;
}

.button-text {
  margin-left: 0.25rem;
}

.details-table-container {
  flex: 1;
  overflow: hidden;
}

.table-content {
  margin-top: 8px;
}

.team-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.team-badge {
  display: flex;
  height: 2rem;
  width: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid var(--success-color);
  padding-bottom: 1px;
  color: var(--success-color);
}

.member-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.avatar-container {
  height: 2.25rem;
  width: 2.25rem;
}

.avatar-image {
  height: 2.25rem;
  width: 2.25rem;
  border-radius: 9999px;
}

.avatar-placeholder {
  display: flex;
  height: 2.25rem;
  width: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background-color: var(--primary-color);
  text-align: center;
  font-size: 0.875rem;
  line-height: 2.25rem;
  color: var(--text-white);
}

.dept-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.dept-badge {
  display: flex;
  height: 2rem;
  width: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid var(--primary-color);
  padding-bottom: 1px;
  color: var(--primary-color);
}

.team-info {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.member-info {
  display: inline-flex;
  max-height: 2.5rem;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  overflow-y: auto;
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}

.tag-input-container {
  position: relative;
  height: 26px;
  width: 6rem;
}

.tag-input {
  width: 100%;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

:deep(.vxe-table) {
  .vxe-table--render-wrapper {
    overflow: hidden;
    border-radius: 12px !important;
  }

  .vxe-table--header-wrapper {
    border-bottom: 1px solid var(--border-dark) !important;
  }

  .vxe-body--row {
    cursor: pointer;

    &:hover {
      background-color: var(--bg-page) !important;
    }
  }
}

:deep(.input-tag) {
  height: 26px;
  border-radius: 4px !important;
}
</style>
