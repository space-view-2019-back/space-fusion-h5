<template>
  <div class="relative h-full gap-2">
    <!-- header-编辑团队或子团队 -->
    <div
      v-if="
        (!currentSubGroup ||
          currentSubGroup.subjectType === SubjectTypeEnum.Team) &&
        relatedSatellite
      "
      class="flex h-[56px] items-center gap-9"
    >
      <div class="flex h-full items-center gap-2">
        <span class="whitespace-nowrap">星座卫星</span>
        <CustomTreeSelect
          v-model="satellitesValue"
          :data="appStore.satelliteGroupCascader"
          placeholder="请选择卫星"
          show-checkbox
          collapse-tags
          multiple
          filterable
          collapse-tags-tooltip
          class="!w-64"
          @change="changeSatellite"
        />
      </div>
      <div class="flex h-full items-center gap-2">
        <span class="whitespace-nowrap">
          {{ currentSubGroup ? '子团队名称' : '团队名称' }}
        </span>
        <Input class="w-44" v-model="name" placeholder="请输入团队名称" />
      </div>
      <div class="flex h-full items-center gap-2">
        <span class="whitespace-nowrap">
          {{ currentSubGroup ? '子团队管理员' : '管理员' }}
        </span>
        <CustomTreeSelect
          class="!w-64"
          v-model="selectedUserList"
          :data="projectStore.userCascader"
          multiple
          filterable
          :render-after-expand="false"
          show-checkbox
          collapse-tags
          collapse-tags-tooltip
        />
      </div>
      <Button
        v-if="hasAssignFlag"
        type="primary"
        :loading="loading"
        @click="updateProject"
      >
        保存
      </Button>
    </div>
    <!-- header-编辑或查看人的权限时 -->
    <div v-else class="flex h-14 items-center gap-1">
      <span>成员姓名：</span>
      <span>{{ name }}</span>
      <Button
        v-if="hasAssignFlag"
        class="ml-auto"
        type="primary"
        :loading="loading"
        @click="updateProject"
      >
        保存
      </Button>
    </div>

    <!-- body -->
    <div class="flex h-[calc(100%-56px)] items-stretch">
      <!-- 卫星选择 -->
      <div
        class="flex h-full w-[360px] flex-col rounded-tl-lg bg-(--bg-page)"
        v-if="relatedSatellite"
      >
        <div
          class="h-10 rounded-tl-lg bg-(--bg-page) text-center text-sm leading-10"
        >
          卫星选择
        </div>
        <div
          class="ml-3 flex-1 overflow-y-auto bg-(--vxe-ui-layout-background-color) px-2 py-4"
        >
          <div
            v-for="item in satellitesValue"
            :key="item"
            class="mb-2 h-10 cursor-pointer rounded-lg border text-center leading-10 tracking-wider"
            :class="{
              'border-(--primary-color)': item === currentSatelliteKey,
              'border-transparent': item !== currentSatelliteKey,
            }"
            @click="changeCurrentSatellite(item)"
          >
            {{ appStore.satelliteIdNameMap[item]?.cnName }}
          </div>
        </div>
      </div>
      <!-- 遥测权限 -->
      <div class="flex flex-1 flex-col bg-(--bg-page)" v-if="relatedSatellite">
        <div class="h-10 bg-(--bg-page) text-center text-sm leading-10">
          遥测权限
        </div>
        <div class="pt-2 pl-8">
          <Button
            :disabled="!hasAssignFlag"
            class="mr-[10px]"
            type="primary"
            plain
            :loading="false"
            @click="selectAllTelemetry('telemetry', true)"
          >
            全选
          </Button>
          <Button
            :disabled="!hasAssignFlag"
            plain
            type="info"
            @click="selectAllTelemetry('telemetry', false)"
          >
            取消
          </Button>
        </div>
        <div class="flex h-[calc(100%-72px)] flex-1 bg-(--bg-page)">
          <div class="project-table-container my-2 flex-1 overflow-y-auto">
            <vxe-table
              ref="telemetryRef"
              class="px-3"
              :height="height"
              :class="{ 'use-vxe-loading': telemetryLoading }"
              show-overflow
              border="none"
              :row-config="{ useKey: true, keyField: 'v' }"
              :column-config="{ resizable: true }"
              :checkbox-config="{
                labelField: 'l',
                checkField: 'atv',
                checkMethod: checkMethod,
              }"
              :scroll-y="{ enabled: true, gt: 0 }"
              :tree-config="{
                transform: true,
                rowField: 'v',
                childrenField: 'c',
                showLine: true,
              }"
              :show-header="false"
              @checkbox-change="selectTelemetry"
            >
              <vxe-column type="checkbox" tree-node />
            </vxe-table>
          </div>
          <!-- 分割线 -->
          <div
            class="relative top-[38px] h-[calc(100%-76px)] w-1 rounded-lg bg-(--fill-dark)"
          ></div>
        </div>
      </div>
      <!-- 遥控权限 -->
      <div
        class="flex flex-1 flex-col rounded-tr-lg bg-(--bg-page)"
        v-if="relatedSatellite"
      >
        <div
          class="h-10 rounded-tr-lg bg-(--bg-page) text-center text-sm leading-10"
        >
          遥控权限
        </div>
        <div class="pt-2 pl-8">
          <Button
            :disabled="!hasAssignFlag"
            class="mr-[10px]"
            type="primary"
            plain
            @click="selectAllTelemetry('command', true)"
          >
            全选
          </Button>
          <Button
            :disabled="!hasAssignFlag"
            plain
            type="info"
            @click="selectAllTelemetry('command', false)"
          >
            取消
          </Button>
        </div>
        <div class="my-2 flex-1 overflow-y-auto bg-(--bg-page)">
          <vxe-table
            ref="commandRef"
            class="px-3"
            :height="height"
            :class="{ 'use-vxe-loading': commandLoading }"
            show-overflow
            border="none"
            :row-config="{ useKey: true, keyField: 'v' }"
            :column-config="{ resizable: true }"
            :checkbox-config="{
              labelField: 'l',
              checkField: 'atv',
              checkMethod: checkMethod,
            }"
            :scroll-y="{ enabled: true, gt: 0 }"
            :tree-config="{
              transform: true,
              rowField: 'v',
              childrenField: 'c',
              showLine: true,
            }"
            :show-header="false"
            @checkbox-change="selectCommand"
          >
            <vxe-column type="checkbox" tree-node />
          </vxe-table>
        </div>
      </div>
      <!-- 菜单资源权限 -->
      <div
        class="ml-2 flex flex-col rounded-lg bg-(--bg-page)"
        :class="{ 'w-full': !relatedSatellite, 'flex-[1.3]': relatedSatellite }"
      >
        <div
          class="h-10 rounded-lg bg-(--bg-page) text-center text-sm leading-10"
        >
          菜单资源权限
        </div>
        <div class="pt-2 pl-8">
          <Button
            :disabled="!hasAssignFlag"
            class="mr-[10px]"
            type="primary"
            plain
            @click="selectAllTelemetry('resource', true)"
          >
            全选
          </Button>
          <Button
            :disabled="!hasAssignFlag"
            plain
            type="info"
            @click="selectAllTelemetry('resource', false)"
          >
            取消
          </Button>
        </div>
        <div class="my-2 mr-8 flex-1 overflow-y-auto bg-(--bg-page)">
          <vxe-table
            ref="resourceRef"
            :class="{ 'use-vxe-loading': resourceLoading }"
            class="px-3"
            :height="height"
            show-overflow
            border="none"
            :row-config="{ useKey: true, keyField: 'v' }"
            :column-config="{ resizable: true }"
            :checkbox-config="{
              labelField: 'l',
              checkField: 'atv',
              checkMethod: checkMethod,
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
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, TreeSelect as CustomTreeSelect, Input } from '@monorepo/ui'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  AssignTypeEnum,
  ManageProject,
  ManageProjectItem,
  MemberPermissionAssign,
  PageTypeEnum,
  PermissionTypeEnum,
  QueryPermission,
  QueryPermissionRes,
  SubjectTypeEnum,
} from '@/api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '@/store'

interface Node {
  l: string
  v: string
  atv: boolean
  initAtv: boolean
  k: string
  c?: Node[]
  cacheAtv: boolean // 每次勾选之后，把atv的值给cacheAtv一份
  parentId?: string
}

const appStore = useAppStore()
const projectStore = useProject()
const systemId = computed(() => appStore.selectSystemId || appStore.systemId)

/**
 * 是否与卫星相关
 * 1-相关，0-不相关，2-卫星分系统
 */
const relatedSatellite = computed(() => {
  return (
    appStore.systemList.find((i) => i.id === systemId.value)?.relatedType === 1
  )
})

/**
 * 卫星id和遥测、遥控映射
 */
const satellitePermissionMap: {
  [key: string]: {
    isTelemetryChanged: boolean
    cacheTelemetry: Node[]
    isCommandChanged: boolean
    cacheCommand: Node[]
  }
} = {}

const satellitesValue = ref<string[]>([])
const changeSatellite = async (e: any) => {
  const findCurrentSatelliteKey = satellitesValue.value.find(
    (item) => item === currentSatelliteKey.value
  )
  if (!findCurrentSatelliteKey) {
    const key = satellitesValue.value[0] || ''
    await changeCurrentSatellite(key)
  }
  setSatellitePermissionMap()
}

// 子组或成员信息
const currentSubGroup = computed(() => projectStore.currentSubGroup)
const loading = ref(false)

/**
 * 根据currentGroup!.satelliteList回显卫星选择框
 */
const showSelectedSatellites = () => {
  const satelliteList = projectStore.currentGroup!.satelliteList
  satellitesValue.value = satelliteList
}

/**
 * 回显数据
 */
// 回显卫星选择框
showSelectedSatellites()
onMounted(async () => {
  // 回显团队名
  showGroupName()
  // 回显管理员
  showSelectedUserList()
  // 设置当前卫星，并设置回显
  const satelliteId = satellitesValue.value[0]
  await changeCurrentSatellite(satelliteId)
})

/**
 * 回显组名
 */
const showGroupName = () => {
  if (currentSubGroup.value) {
    name.value = currentSubGroup.value.name
  } else {
    name.value = projectStore.currentGroup!.name
  }
}

/**
 * 根据currentGroup!.satelliteList回显卫星选择框
 */
const showSelectedUserList = () => {
  let chiefDesignerList: string[] = []
  if (
    currentSubGroup.value &&
    currentSubGroup.value.subjectType === SubjectTypeEnum.Team
  ) {
    chiefDesignerList = currentSubGroup.value.teamMemberList.map((e) => e.id)
  } else {
    // 根团队
    chiefDesignerList = projectStore.currentGroup!.chiefDesignerList.map(
      (e) => e.id
    )
  }

  selectedUserList.value = chiefDesignerList
}

/**
 * 返回按钮
 */
const backToProjectList = () => {
  if (currentSubGroup.value) {
    projectStore.setPageType(PageTypeEnum.DETAIL)
  } else {
    projectStore.setPageType(PageTypeEnum.LIST)
  }
}

const setSatellitePermissionMap = () => {
  // 根据selectedSatellites更新satellitePermissionMap
  satellitesValue.value.forEach((item) => {
    if (!satellitePermissionMap[item]) {
      satellitePermissionMap[item] = {
        isTelemetryChanged: false,
        cacheTelemetry: [],
        isCommandChanged: false,
        cacheCommand: [],
      }
    }
  })
  // 删除satellitePermissionMap中selectedSatellites不存在的key
  Object.keys(satellitePermissionMap).forEach((key) => {
    if (!satellitesValue.value.find((item) => item === key)) {
      delete satellitePermissionMap[key]
    }
  })
}

/**
 * 获取teamId和assignType
 */

const getTeamIdAndAssignType = computed(() => {
  let teamId
  let assignType
  if (currentSubGroup.value) {
    if (currentSubGroup.value.subjectType === SubjectTypeEnum.Team) {
      // 子团队
      teamId = currentSubGroup.value.teamId
      assignType = AssignTypeEnum.ProjectSubGroup
    } else {
      // 人员
      teamId = projectStore.teamIdList[projectStore.teamIdList.length - 1]
      if (currentSubGroup.value.userInfo.leader) {
        // 管理员
        assignType = AssignTypeEnum.ProjectGroupLeader
      } else {
        // 成员
        assignType = AssignTypeEnum.ProjectGroupMember
      }
    }
  } else {
    // 根团队
    teamId = projectStore.currentGroup!.id
    assignType = AssignTypeEnum.ProjectGroup
  }
  return { teamId, assignType }
})

/**
 * 获取菜单资源
 */
const resourceRef = ref<VxeTableInstance>()
const resourceLoading = ref(false)
onMounted(async () => {
  const satelliteIds = satellitesValue.value
  const satelliteId = satelliteIds[0]

  const { teamId, assignType } = getTeamIdAndAssignType.value
  const query = {
    systemId: systemId.value,
    teamId,
    satelliteIds,
    satelliteId,
    assignType,
    permissionType: PermissionTypeEnum.Resource,
  } as QueryPermission
  if (
    projectStore.currentSubGroup?.subjectType === SubjectTypeEnum.TeamMember
  ) {
    // 疑问？？？
    query.userId = projectStore.currentSubGroup?.teamMemberId
    // delete query.teamId
  }
  resourceLoading.value = true

  try {
    const { status, info } = await TeamAPI.queryPermission(query)
    if (status) {
      const list = flattenTree(info, '')
      resourceRef.value?.reloadData(list).then(() => {
        resourceLoading.value = false
      })
    }
  } finally {
    resourceLoading.value = false
  }
})

/**
 * 团队名称
 */
const name = ref('')

/**
 * 管理员
 */
const selectedUserList = ref<string[]>([])

/**
 * 列表卫星选择
 */
const currentSatelliteKey = ref('')
const changeCurrentSatellite = async (key: string) => {
  if ((key && key === currentSatelliteKey.value) || !key) return
  currentSatelliteKey.value = key
  if (!satellitePermissionMap[key]) {
    satellitePermissionMap[key] = {
      isTelemetryChanged: false,
      cacheTelemetry: [],
      isCommandChanged: false,
      cacheCommand: [],
    }
  }

  await Promise.all([
    getPermission(PermissionTypeEnum.Parameter),
    getPermission(PermissionTypeEnum.Command),
  ])
}

/**
 * 获取遥测或遥控的权限分配，并回显勾选
 */
const getPermission = async (permissionType: PermissionTypeEnum) => {
  if (!currentSatelliteKey.value) {
    telemetryRef.value?.reloadData([])
    commandRef.value?.reloadData([])
    return
  }

  const { teamId, assignType } = getTeamIdAndAssignType.value

  const satelliteIds = satellitesValue.value
  const satelliteId = currentSatelliteKey.value
  const query = {
    teamId,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType,
  } as QueryPermission
  if (
    projectStore.currentSubGroup?.subjectType === SubjectTypeEnum.TeamMember
  ) {
    // 疑问？？？
    query.userId = projectStore.currentSubGroup?.teamMemberId
    // delete query.teamId
  }

  /**
   * 如果缓存中存在，则直接使用缓存
   */
  let ref = telemetryRef
  let list: null | Node[] = null
  if (
    permissionType === PermissionTypeEnum.Parameter &&
    satellitePermissionMap[satelliteId]?.cacheTelemetry.length > 0
  ) {
    list = satellitePermissionMap[satelliteId].cacheTelemetry
    console.log(list)
  } else if (
    permissionType === PermissionTypeEnum.Command &&
    satellitePermissionMap[satelliteId].cacheCommand?.length > 0
  ) {
    ref = commandRef
    list = satellitePermissionMap[satelliteId].cacheCommand
  }
  if (list) {
    list.forEach((item) => {
      item.atv = item.cacheAtv
      if (item.c) {
        item.c.forEach((c) => {
          c.atv = c.cacheAtv
        })
      }
    })

    telemetryLoading.value = false
    commandLoading.value = false
    ref.value?.reloadData(list)
    /**
     * 下面代码会导致卡顿
     */
    // const checkedList = list.filter((item) => item.cacheAtv)
    // nextTick(() => {
    //   ref.value?.setCheckboxRow(checkedList, true).then(() => {
    //     telemetryLoading.value = false
    //     commandLoading.value = false
    //   })
    // })
  } else {
    /**
     * 缓存中不存在，请求数据
     */
    if (permissionType === PermissionTypeEnum.Parameter) {
      telemetryLoading.value = true
    } else {
      commandLoading.value = true
    }

    try {
      const { status, info } = await TeamAPI.queryPermission(query)
      if (status) {
        // 缓存
        let isNewSatellite = false
        if (
          !projectStore.currentGroup!.satelliteList.includes(
            currentSatelliteKey.value
          )
        ) {
          // 新加的卫星
          isNewSatellite = true
        }

        const list: Node[] = info.flatMap((p) => {
          const parentTelemetry = createItem(p, '', isNewSatellite)
          const childTelemetry = (p.c || []).map((c) =>
            createItem(c, p.v, isNewSatellite)
          )
          return [parentTelemetry, ...childTelemetry]
        })

        if (permissionType === PermissionTypeEnum.Parameter) {
          satellitePermissionMap[satelliteId].cacheTelemetry = list
        } else {
          satellitePermissionMap[satelliteId].cacheCommand = list
        }
        const ref =
          permissionType === PermissionTypeEnum.Parameter
            ? telemetryRef
            : commandRef

        ref.value?.reloadData(list)

        /**
         * 下面代码会导致卡顿
         */
        // const checkedList = list.filter((item) => item.atv)
        // nextTick(() => {
        //   ref.value?.setCheckboxRow(checkedList, true).then(() => {
        //     telemetryLoading.value = false
        //     commandLoading.value = false
        //   })
        // })
      }
    } finally {
      telemetryLoading.value = false
      commandLoading.value = false
    }
  }
}

const createItem = (
  data: QueryPermissionRes,
  parentId: string,
  isNewSatellite: boolean
): Node => {
  return {
    v: data.v,
    l: data.l,
    k: data.k,
    atv: isNewSatellite || data.atv,
    cacheAtv: isNewSatellite || data.atv,
    initAtv: data.atv,
    parentId,
  }
}

const flattenTree = (tree: QueryPermissionRes[], parentId = '') => {
  const flatList: Omit<Node, 'cacheAtv'>[] = []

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

const height = computed(() => appStore.containerSize.height - 200)
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    resourceRef.value?.recalculate(true)
  }, 100)
)

/**
 * 禁止选择
 */
const hasAssignFlag = computed(() => {
  if (!projectStore.currentSubGroup) {
    return true
  } else {
    return projectStore.currentSubGroup.assignFlag
  }
})
const checkMethod = () => {
  return hasAssignFlag.value
}

/**
 * 遥测部分
 */
const telemetryRef = ref<VxeTableInstance>()
const telemetryLoading = ref(false)
const selectTelemetry = () => {
  const $table = telemetryRef.value
  if ($table) {
    satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged = true
    const info = satellitePermissionMap[currentSatelliteKey.value]
      .cacheTelemetry as Node[]
    if (info && info.length) {
      info.forEach((e) => (e.cacheAtv = e.atv))
    }
  }
}

/**
 * 全选和反选
 */
const selectAllTelemetry = (
  type: 'telemetry' | 'command' | 'resource',
  checked: boolean
) => {
  let $table
  if (type === 'telemetry') {
    $table = telemetryRef.value
  } else if (type === 'command') {
    $table = commandRef.value
  } else if (type === 'resource') {
    $table = resourceRef.value
  }

  let info = [] as Node[]
  if (type === 'telemetry' && currentSatelliteKey.value) {
    info = satellitePermissionMap[currentSatelliteKey.value].cacheTelemetry
  } else if (type === 'command' && currentSatelliteKey.value) {
    info = satellitePermissionMap[currentSatelliteKey.value].cacheCommand
  } else if (type === 'resource') {
    $table?.setAllCheckboxRow(checked)
  }

  if ($table) {
    if (info && info.length) {
      const cloneInfo = cloneDeep(info)
      cloneInfo.forEach((e) => {
        e.atv = checked
        e.cacheAtv = checked
      })
      $table.reloadData(cloneInfo)
      if (type === 'telemetry' && currentSatelliteKey.value) {
        satellitePermissionMap[currentSatelliteKey.value].cacheTelemetry =
          cloneInfo
        satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged =
          true
      } else if (type === 'command' && currentSatelliteKey.value) {
        satellitePermissionMap[currentSatelliteKey.value].cacheCommand =
          cloneInfo
        satellitePermissionMap[currentSatelliteKey.value].isCommandChanged =
          true
      }
    }
  }
}

/**
 * 遥控部分
 */
const commandRef = ref<VxeTableInstance>()
const commandLoading = ref(false)
const selectCommand = () => {
  if (!currentSatelliteKey.value) {
    return
  }
  satellitePermissionMap[currentSatelliteKey.value].isCommandChanged = true
  const info = satellitePermissionMap[currentSatelliteKey.value].cacheCommand
  if (info && info.length) {
    // 选择之后，要备份，不然切换卫星时，atv全部变成false了
    info.forEach((e) => (e.cacheAtv = e.atv))
  }
}

/**
 * 创建团队
 */
const updateProject = async () => {
  if (!name.value?.trim()) {
    ElMessage.error('团队名称不能为空')
    return
  }

  const findDuplicateName = projectStore.projectList.find((e) => {
    if (!projectStore.currentSubGroup) {
      return e.name === name.value && e.id !== projectStore.currentGroup!.id
    }
  })
  if (findDuplicateName) {
    ElMessage.error('团队名称已存在，请修改')
    return
  }

  // 获取管理员
  const leaderList: string[] = selectedUserList.value

  if (leaderList.length === 0) {
    ElMessage.error('请选择管理员')
    return
  }
  loading.value = true

  // 获取已选择卫星的insMap和 paramMap
  let paramMap: Record<string, ManageProjectItem[]> = {}
  let insMap: Record<string, ManageProjectItem[]> = {}

  try {
    for (const satelliteId of Object.keys(satellitePermissionMap)) {
      const telemetryIdNodeMap =
        satellitePermissionMap[satelliteId].cacheTelemetry
      if (satellitePermissionMap[satelliteId].isTelemetryChanged) {
        paramMap[satelliteId] = getList(
          telemetryIdNodeMap,
          satelliteId,
          PermissionTypeEnum.SpecificPackage
        )
      } else if (
        !projectStore.currentGroup!.satelliteList.includes(satelliteId)
      ) {
        // 新增加的卫星
        paramMap[satelliteId] = await getAsyncList(
          satelliteId,
          PermissionTypeEnum.Parameter,
          0
        )
      }

      if (satellitePermissionMap[satelliteId].isCommandChanged) {
        const commandIdNodeMap =
          satellitePermissionMap[satelliteId].cacheCommand
        insMap[satelliteId] = getList(
          commandIdNodeMap,
          satelliteId,
          PermissionTypeEnum.CommandGroup
        )
      } else if (
        !projectStore.currentGroup!.satelliteList.includes(satelliteId)
      ) {
        insMap[satelliteId] = await getAsyncList(
          satelliteId,
          PermissionTypeEnum.Command,
          0
        )
      }
    }
  } catch (error) {
    loading.value = false
    return
  }

  // 获取删除卫星的insMap和 paramMap
  const deleteSatelliteList = projectStore.currentGroup?.satelliteList.filter(
    (e) => {
      return !satellitesValue.value.find((v) => v === e)
    }
  )
  try {
    for (const satId of deleteSatelliteList || []) {
      paramMap[satId] = await getAsyncList(
        satId,
        PermissionTypeEnum.Parameter,
        1
      )
      insMap[satId] = await getAsyncList(satId, PermissionTypeEnum.Command, 1)
    }
  } catch (error) {
    loading.value = false
    return
  }

  // 获取resourceList
  const resourceData = resourceRef.value?.getData()
  const resourceList: ManageProjectItem[] = []
  resourceData!.forEach((e: Node) => {
    if (!e.c || e.c.length === 0) {
      // 叶子节点的状态发生了变化
      if (e.initAtv != e.atv) {
        resourceList.push({
          id: e.k,
          dataId: e.v,
          type: PermissionTypeEnum.Resource,
          changeType: e.atv ? 0 : 1,
          satelliteId: '',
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
          type: PermissionTypeEnum.Resource,
          changeType: 0,
          satelliteId: '',
        })
      }
      /**
       * 3.【有-无】如果父级之前被勾选了，现在不勾选了，
       * 如果找到子节点存在勾选的情况，就不变
       * 如果找不到子节点存在勾选的情况，就删除父
       */
      if (e.initAtv && !e.atv) {
        const findChecked = e.c.find((v) => {
          if (v.atv) {
            return true
          } else if (v.c && v.c.length) {
            return v.c.find((k) => k.atv)
          }
        })
        if (!findChecked) {
          resourceList.push({
            id: e.k,
            dataId: e.v,
            type: PermissionTypeEnum.Resource,
            changeType: 1,
            satelliteId: '',
          })
        }
      }
      /**
       * 4.【无-无】如果父级之前没有被勾选，现在也没有勾选，
       * 那么需要判断children或孙子节点是否存在被勾选,
       * 找到就新增，否则就不变
       */
      if (!e.initAtv && !e.atv) {
        const findChecked = e.c.find((v) => {
          if (v.atv) {
            return true
          } else if (v.c && v.c.length) {
            return v.c.find((k) => k.atv)
          }
        })
        if (findChecked) {
          resourceList.push({
            id: e.k,
            dataId: e.v,
            type: PermissionTypeEnum.Resource,
            changeType: 0,
            satelliteId: '',
          })
        }
      }
    }
  })

  try {
    if (currentSubGroup.value) {
      if (currentSubGroup.value.subjectType === SubjectTypeEnum.Team) {
        // 编辑子团队
        const data = {
          systemId: systemId.value,
          id: currentSubGroup.value.teamId,
          parentId: projectStore.teamIdList[projectStore.teamIdList.length - 1],
          paramMap,
          insMap,
          resourceList,
          name: name.value,
          satelliteList: satellitesValue.value,
          leaderList,
        } as ManageProject
        const { status } = await TeamAPI.manageChild(data)
        if (status) {
          ElMessage.success('子团队编辑成功')
          projectStore.setPageType(PageTypeEnum.DETAIL)
        }
      } else {
        // 编辑人的权限
        const data = {
          systemId: systemId.value,
          paramMap,
          insMap,
          resourceList,
          teamId: projectStore.teamIdList[projectStore.teamIdList.length - 1],
          userId: currentSubGroup.value.teamMemberId,
          groupId: currentSubGroup.value.groupId,
        } as MemberPermissionAssign
        const { status } = await TeamAPI.memberPermissionAssign(data)
        if (status) {
          ElMessage.success('团队成员编辑成功')
          projectStore.setPageType(PageTypeEnum.DETAIL)
        }
      }
    } else {
      // 编辑根团队
      const data = {
        systemId: systemId.value,
        id: projectStore.currentGroup!.id,
        paramMap,
        insMap,
        resourceList,
        name: name.value,
        satelliteList: satellitesValue.value,
        leaderList,
      } as ManageProject
      const { status } = await TeamAPI.manageProject(data)
      if (status) {
        ElMessage.success('团队编辑成功')
        projectStore.setPageType(PageTypeEnum.LIST)
      }
    }
  } finally {
    loading.value = false
  }
}

/**
 * 获取新增或删除列表
 * changeType 0:新增 1:删除
 */
const getAsyncList = async (
  satelliteId: string,
  type: PermissionTypeEnum.Parameter | PermissionTypeEnum.Command,
  changeType: 0 | 1
) => {
  const { teamId, assignType } = getTeamIdAndAssignType.value

  const satelliteIds = satellitesValue.value
  const query = {
    systemId: systemId.value,
    teamId,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType: type,
  } as QueryPermission
  if (
    projectStore.currentSubGroup?.subjectType === SubjectTypeEnum.TeamMember
  ) {
    // 疑问？？？
    query.userId = projectStore.currentSubGroup?.teamMemberId
    // delete query.teamId
  }
  const { status, info } = await TeamAPI.queryPermission(query)
  if (status) {
    const list: ManageProjectItem[] = []
    info.forEach((v) => {
      if (v.atv || changeType === 0) {
        // 如果包全选或为新加入的星，则加入包
        list.push({
          id: v.k,
          dataId: v.v,
          type:
            type === PermissionTypeEnum.Parameter
              ? PermissionTypeEnum.SpecificPackage
              : PermissionTypeEnum.CommandGroup,
          changeType,
          satelliteId,
        })
      } else if (v.c && v.c.length > 0) {
        // 遍历包下面的参数
        v.c.forEach((e) => {
          if (e.atv) {
            list.push({
              id: v.k,
              dataId: v.v,
              type,
              changeType,
              satelliteId,
            })
          }
        })
      }
    })
    return list
    // return info.map((e) => ({
    //   dataId: e.v,
    //   type:
    //     type === PermissionTypeEnum.Parameter
    //       ? PermissionTypeEnum.SpecificPackage
    //       : PermissionTypeEnum.CommandGroup,
    //   changeType: 1,
    //   satelliteId,
    // })) as ManageProjectItem[]
  }
  return []
}

/**
 * 获取新增和删除状态列表
 */
const getList = (
  tree: Node[],
  satelliteId: string,
  type: PermissionTypeEnum.SpecificPackage | PermissionTypeEnum.CommandGroup
) => {
  if (tree.length === 0) {
    return []
  }

  const list: ManageProjectItem[] = []
  const nodeType =
    type === PermissionTypeEnum.SpecificPackage
      ? PermissionTypeEnum.Parameter
      : PermissionTypeEnum.Command

  tree.forEach((v) => {
    // 修改前后一直是勾选状态，就不用处理
    if (v.cacheAtv && v.initAtv) {
      return
    }
    if (!v.c || v.c.length === 0) {
      return
    }

    let pkgType = PermissionTypeEnum.SpecificPackage
    if (type === PermissionTypeEnum.SpecificPackage) {
      // 遥测
      pkgType = PermissionTypeEnum.SpecificPackage
    } else {
      // 遥控
      pkgType = PermissionTypeEnum.CommandGroup
    }

    if (v.initAtv && !v.cacheAtv) {
      // 之前父级勾选，现在父级不勾选
      // 需要删除父级（包），并新增cacheAtv所有的子元素
      list.push({
        id: v.k,
        dataId: v.v,
        type: pkgType,
        changeType: 1,
        satelliteId,
      })
      for (let i = 0; i < v.c.length; i++) {
        const e = v.c[i]
        if (e.cacheAtv) {
          list.push({
            dataId: e.v,
            type: nodeType,
            changeType: 0,
            satelliteId,
          })
        }
      }
    } else if (!v.initAtv && v.cacheAtv) {
      // 之前父级不勾选，现在父级勾选
      // 需要新增父级（包），只需要删除之前initAtv为true的子元素
      list.push({
        dataId: v.v,
        type: pkgType,
        changeType: 0,
        satelliteId,
      })
      for (let i = 0; i < v.c.length; i++) {
        const e = v.c[i]
        if (e.initAtv) {
          list.push({
            id: e.k,
            dataId: e.v,
            type: nodeType,
            changeType: 1,
            satelliteId,
          })
        }
      }
    } else if (!v.initAtv && !v.cacheAtv) {
      // 之前父级不勾选，现在父级也不勾选
      // 不需要新增父级（包），需要逐个判断子元素
      for (let i = 0; i < v.c.length; i++) {
        const e = v.c[i]
        if (e.initAtv != e.cacheAtv) {
          list.push({
            dataId: e.v,
            type: nodeType,
            changeType: e.cacheAtv ? 0 : 1,
            satelliteId,
          })
        }
      }
    }
  })
  return list
}
</script>

<style lang="scss" scoped>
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
