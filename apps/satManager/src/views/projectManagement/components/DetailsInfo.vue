<template>
  <div class="relative flex-1">
    <!-- 头部 -->
    <div
      class="flex h-[56px] items-center border-b border-(--border-dark) px-4"
    >
      <div class="mr-auto flex items-center gap-2">
        <div
          class="flex flex-nowrap items-center gap-2"
          :class="{
            'text-(--text-placeholder)': index < breadcrumb.length - 1,
            'text-(--text-primary)': index === breadcrumb.length - 1,
          }"
          v-for="(item, index) in breadcrumb"
          :key="index"
        >
          <Button
            v-if="index === 0"
            link
            :type="index === breadcrumb.length - 1 ? 'primary' : 'info'"
            @click="handleBreadcrumbClick(item.value)"
            style="margin-bottom: 2px"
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
      <div class="flex items-center gap-3">
        <div class="relative w-[200px]">
          <Input
            class="w-full"
            type="text"
            placeholder="请输入搜索内容"
            v-model="value"
            @input="handleFilterTableData"
            :suffix-icon="Search"
          />
        </div>
        <Button type="success" @click="addMember">
          <template #icon>
            <svg-icon size="16px" icon-class="addUser" />
          </template>
          <span class="ml-1">添加授权</span>
        </Button>
        <Button type="primary" @click="createSubGroup">
          <template #icon>
            <svg-icon size="16px" icon-class="subGroup" />
          </template>
          <span class="ml-1">创建子组</span>
        </Button>
      </div>
    </div>
    <!-- 表格 -->
    <div class="details-table-container my-2 flex-1">
      <vxe-table
        align="center"
        ref="tableRef"
        class="px-4"
        :height="height"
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
              class="flex items-center justify-center gap-2"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full border border-(--success-color) pb-px text-(--success-color)"
              >
                团
              </div>
              <span>{{ row.name }}</span>
            </div>
            <!-- 项目组-成员 -->
            <div
              v-else-if="row.subjectType === SubjectTypeEnum.TeamMember"
              class="flex items-center justify-center gap-2"
            >
              <div v-if="row.userInfo?.avatar" class="h-9 w-9">
                <img
                  class="h-9 w-9 rounded-full"
                  :src="row.userInfo?.avatar"
                  alt=""
                />
              </div>
              <div
                v-else
                class="flex h-9 w-9 items-center justify-center rounded-full bg-(--primary-color) text-center text-sm leading-9 text-(--text-white)"
              >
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
              class="flex items-center justify-center gap-2"
            >
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full border border-(--primary-color) pb-px text-(--primary-color)"
              >
                部
              </div>
              <div>{{ row.name }}</div>
            </div>
          </template>
        </vxe-column>

        <vxe-column title="信息" min-width="220">
          <template #default="{ row }">
            <div
              v-if="row.subjectType === SubjectTypeEnum.Team"
              class="inline-flex items-center gap-2"
            >
              <span>{{ getNicknames(row.teamMemberList) }}</span>
              <Tag v-if="row.teamMemberList.length - 3 > 0" type="info" hit>
                +{{ row.teamMemberList.length - 3 }}
              </Tag>
            </div>
            <div
              v-else
              class="inline-flex max-h-10 flex-wrap items-center gap-2 overflow-y-auto py-1"
            >
              <Tag
                type="info"
                v-for="(item, index) in row.tags || []"
                :key="index"
                closable
                @close="removeTag(row, index)"
              >
                {{ item }}
              </Tag>
              <div v-if="row.showAdd" class="relative h-[26px] w-24">
                <Input
                  :id="`input-${row.teamMemberId}`"
                  class="input-tag w-full"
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
              class="flex flex-wrap items-center justify-center"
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
            <div class="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="warning"
                link
                v-if="
                  row.userRole !== UserRoleEnum.ADMIN &&
                  row.subjectType === SubjectTypeEnum.TeamMember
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
                v-if="row.userRole === UserRoleEnum.COMMON"
                @click.stop="setAdmin(row, true)"
              >
                设为管理员
              </Button>
              <Button
                type="warning"
                link
                v-else-if="
                  row.userRole === UserRoleEnum.SUB_ADMIN ||
                  row.userRole === UserRoleEnum.ADMIN
                "
                @click.stop="setAdmin(row, false)"
              >
                设为普通用户
              </Button>
              <Button
                type="primary"
                link
                @click.stop="queryDetail(row)"
                v-if="getAuthAssign(row)"
              >
                权限分配
              </Button>

              <Popconfirm title="确认删除?" @confirm="delConfirm(row)">
                <template #reference>
                  <Button type="danger" link :loading="row.loading" @click.stop>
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
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Input, Popconfirm, Tag } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  PageTypeEnum,
  PermissionTypeEnum,
  SubjectTypeEnum,
  Team,
  TeamMember,
  TeamMemberItem,
  UserRoleEnum,
} from '@/api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '@/store'
import eventbus from '@/utils/eventbus'

import AddMember from './AddMember.vue'
import CreateSubGroup from './CreateSubGroup.vue'
import EditProjectGroupDialog from './EditProjectGroupDialog.vue'

const projectStore = useProject()
const appstore = useAppStore()

const value = ref('')
const tableLoading = ref(false)

const height = ref(0)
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

onMounted(() => {
  height.value =
    document.querySelector('.details-table-container')?.clientHeight || 0
})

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
    const systemId = appstore.selectSystemId || appstore.systemId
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
  if (appstore.systemList.length === 0 || !appstore.selectSystemId) {
    await sleep(100)
    await updateBreadcrumb()
    return
  }
  const newBreadcrumb: Array<{ label: string; value: string }> = []
  const findSystem = appstore.systemList.find(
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
  async () => {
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

.details-table-container {
  height: calc(100% - 56px - 18px);
}

:deep(.input-tag) {
  height: 26px;
  border-radius: 4px !important;
}
</style>
