<template>
  <div
    class="relative h-full rounded-xl border border-(--border-dark) bg-(--fill-dark)"
  >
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
          <span>{{ item }}</span>
          <i
            class="pi pi-angle-right"
            :class="{
              'text-(--text-placeholder)': index < breadcrumb.length - 2,
              'text-(--text-regular)': index === breadcrumb.length - 2,
            }"
            v-if="index < breadcrumb.length - 1"
          ></i>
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

        <Button type="primary" v-if="hasCreateAuth" @click="createSubGroup">
          <template #icon>
            <svg-icon size="16px" icon-class="subGroup" />
          </template>
          <span class="ml-1">创建子组</span>
        </Button>
        <!-- <Button label="申请子组" class="header-button">
          <template #icon>
            <svg-icon size="16px" icon-class="apply" />
          </template>
        </Button> -->
        <Button v-if="hasCreateAuth" type="success" @click="addMember">
          <template #icon>
            <svg-icon size="16px" icon-class="addUser" />
          </template>
          <span class="ml-1">添加成员</span>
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
        :class="{ 'use-vxe-loading': tableLoading }"
        show-overflow
        border="none"
        :row-config="{ useKey: true, keyField: 'id' }"
        :cell-config="{
          height: 48,
        }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :data="filterTableData"
        @cell-click="handleCellClick"
      >
        <vxe-column type="seq" title="序号" min-width="80" />
        <vxe-column title="名称" width="220" align="left" header-align="center">
          <template #default="{ row }">
            <div
              v-if="row.subjectType === SubjectTypeEnum.Team"
              class="inline-flex items-center gap-2"
            >
              <img class="h-9 w-9" :src="groupUrl" alt="" />
              <span>{{ row.name }}</span>
            </div>
            <div v-else class="inline-flex items-center gap-2">
              <!-- 图片头像 -->
              <div v-if="row.avatar" class="h-9 w-9"></div>
              <div
                v-else
                class="flex h-9 w-9 items-center justify-center rounded-full bg-(--primary-color) text-center text-sm leading-9 text-(--text-white)"
              >
                {{ row.name?.slice(-1) }}
              </div>
              <span>{{ row.name }}</span>
              <Tag v-if="row.userInfo?.leader" type="primary">管理员</Tag>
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

              <Button
                v-if="row.editFlag"
                type="info"
                size="small"
                @click="addTag(row)"
              >
                <template #icon>
                  <svg-icon size="12px" icon-class="plus" />
                </template>
              </Button>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="操作" min-width="180">
          <template #default="{ row }">
            <div class="flex items-center justify-center gap-2">
              <Button
                v-if="row.queryFlag"
                type="primary"
                @click.stop="queryDetail(row)"
              >
                权限查看
              </Button>
              <Button
                v-if="row.assignFlag"
                type="primary"
                @click.stop="queryDetail(row)"
              >
                权限分配
              </Button>

              <Popconfirm
                v-if="row.removeFlag"
                title="确认删除?"
                @confirm="delConfirm(row)"
              >
                <template #reference>
                  <Button type="danger" :loading="row.loading" @click.stop>
                    移除
                  </Button>
                </template>
              </Popconfirm>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <!-- 返回按钮 -->
    <div
      class="absolute right-2 bottom-8 inline-block transition-all duration-300 hover:scale-110"
    >
      <Button circle class="" type="primary" @click="backToProjectList">
        <svg-icon icon-class="back" size="16px" />
      </Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, nextTick, onBeforeMount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input, Popconfirm, Tag } from '@monorepo/ui'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  PageTypeEnum,
  SubjectTypeEnum,
  Team,
  TeamMember,
  TeamMemberItem,
} from '@/api/sat-basic/types/TeamModelTypes'
import groupUrl from '@/assets/images/group.png'
import { useProject } from '@/store'

const projectStore = useProject()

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

/**
 * 是否有创建权限
 */
const hasCreateAuth = ref(false)
onBeforeMount(async () => {
  const { status, info } = await TeamAPI.validCreate(
    projectStore.currentGroup!.id
  )
  if (status) {
    hasCreateAuth.value = info
  }
})

const teamIdList = computed(() => projectStore.teamIdList)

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
  projectStore.setPageType(PageTypeEnum.TAB)
  projectStore.setCurrentTab('0')
}

const addMember = () => {
  projectStore.setPageType(PageTypeEnum.TAB)
  projectStore.setCurrentTab('2')
}

const tableRef = ref<VxeTableInstance>()

/**
 *查看成员
 */
const handleCellClick = async ({ row }: { row: TeamMemberItem }) => {
  if (row.subjectType === SubjectTypeEnum.Team) {
    const teamId = (row as Team).teamId
    await getProjectMembers(teamId)
    breadcrumb.value.push(row.name)
  } else {
    // const data = {
    //   satelliteId: '1',
    //   satelliteIds: ['1'],
    //   teamId: teamIdList.value[teamIdList.value.length - 1],
    //   userId: (row as TeamMember).userInfo!.id,
    //   assignType: AssignTypeEnum.ProjectGroupMember,
    //   permissionType: PermissionTypeEnum.Resource,
    // } as QueryPermission
    // const { status, info } = await TeamAPI.queryPermission(data)
    // if (status) {
    //   console.log(info)
    // }
  }
}

/**
 * 查看权限
 */
const queryDetail = async (row: TeamMemberItem) => {
  // 查看子团队、或人的权限分配
  projectStore.setCurrentSubGroup(row as Team)
  projectStore.setPageType(PageTypeEnum.TAB)
  projectStore.setCurrentTab('1')
}

/**
 * 获取团队组成员列表
 */
const getProjectMembers = async (teamId?: string) => {
  tableLoading.value = true
  try {
    const groupId = projectStore.currentGroup!.id
    let tempTeamId = ''
    if (teamId) {
      // 进入子组走这里
      tempTeamId = teamId
    } else {
      // 刷新走这里
      if (teamIdList.value.length > 0) {
        tempTeamId = teamIdList.value[teamIdList.value.length - 1]
      } else {
        tempTeamId = groupId
      }
    }

    const { status, info } = await TeamAPI.teamMemberList(groupId, tempTeamId)
    if (status) {
      const list = transform(info)
      tableList.value = list
      handleFilterTableData()
      if (
        teamIdList.value.length === 0 ||
        teamIdList.value[teamIdList.value.length - 1] !== tempTeamId
      ) {
        // 进入组内部
        const tempTeamIdList = [...teamIdList.value, tempTeamId]
        projectStore.setTeamIdList(tempTeamIdList)
      }
    }
  } catch (error) {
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

onMounted(() => {
  getProjectMembers()
})

const delConfirm = async (item: TeamMemberItem) => {
  item.loading = true
  try {
    if (item.subjectType === SubjectTypeEnum.TeamMember) {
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

const backToProjectList = async () => {
  if (teamIdList.value.length > 1) {
    teamIdList.value.pop()
    const lastTeamId = teamIdList.value[teamIdList.value.length - 1]
    await getProjectMembers(lastTeamId)
  } else {
    projectStore.setPageType(PageTypeEnum.LIST)
  }
  breadcrumb.value.pop()
}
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
