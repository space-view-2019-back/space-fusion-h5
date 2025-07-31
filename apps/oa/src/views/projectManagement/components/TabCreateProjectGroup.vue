<template>
  <div class="relative h-full gap-2">
    <!-- header -->
    <div class="flex h-14 items-center gap-9">
      <div
        v-if="!isSubGroup && relatedSatellite"
        class="flex h-full items-center gap-2"
      >
        <!-- 文字不换行 -->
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
      <div
        v-if="isSubGroup && relatedSatellite"
        class="flex h-full items-center gap-2"
      >
        <span class="whitespace-nowrap">上级团队名</span>
        <CustomTreeSelect
          :modelValue="groupValue"
          :data="groupOptions"
          check-strictly
          class="!w-64"
          :render-after-expand="false"
          @change="changeGroup"
        />
      </div>
      <div class="flex h-full items-center gap-2">
        <span class="whitespace-nowrap">
          {{ isSubGroup ? '子团队名称' : '团队名称' }}
        </span>
        <Input class="w-44" v-model="name" placeholder="请输入团队名称" />
      </div>
      <div class="flex h-full items-center gap-2">
        <span class="whitespace-nowrap">
          {{ isSubGroup ? '子团队管理员' : '管理员' }}
        </span>
        <CustomTreeSelect
          class="!w-64"
          v-model="selectedUserList"
          :data="userOptions"
          multiple
          filterable
          :render-after-expand="false"
          show-checkbox
          collapse-tags
          collapse-tags-tooltip
        />
      </div>
      <Button
        class="ml-auto"
        type="primary"
        :loading="loading"
        @click="createProject"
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
          class="flex-1 overflow-y-auto bg-(--vxe-ui-layout-background-color) px-2 py-4"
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
            class="mr-[10px]"
            type="primary"
            plain
            @click="selectAllTelemetry('telemetry', true)"
          >
            全选
          </Button>
          <Button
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
              show-overflow
              border="none"
              :class="{ 'use-vxe-loading': telemetryLoading }"
              :row-config="{ useKey: true, keyField: 'v' }"
              :column-config="{ resizable: true }"
              :checkbox-config="{
                labelField: 'l',
                checkField: 'atv',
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
            class="mr-[10px]"
            type="primary"
            plain
            @click="selectAllTelemetry('command', true)"
          >
            全选
          </Button>
          <Button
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
            show-overflow
            border="none"
            :class="{ 'use-vxe-loading': commandLoading }"
            :row-config="{ useKey: true, keyField: 'v' }"
            :column-config="{ resizable: true }"
            :checkbox-config="{
              labelField: 'l',
              checkField: 'atv',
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
            class="mr-[10px]"
            type="primary"
            plain
            @click="selectAllTelemetry('resource', true)"
          >
            全选
          </Button>
          <Button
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
            class="px-3"
            :height="height"
            show-overflow
            border="none"
            :class="{ 'use-vxe-loading': resourceLoading }"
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
import { Option } from 'element-plus/es/components/select-v2/src/select.types'
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeMount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, TreeSelect as CustomTreeSelect, Input } from '@monorepo/ui'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  AssignTypeEnum,
  ManageProject,
  ManageProjectItem,
  PageTypeEnum,
  PermissionTypeEnum,
  QueryPermission,
  QueryPermissionRes,
  TransformUserItem,
  UserItem,
} from '@/api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '@/store'

interface Node {
  l: string
  v: string
  atv: boolean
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
  const findSystem = appStore.systemList.find((i) => i.id === systemId.value)
  if (!findSystem) {
    return false
  }
  return findSystem.relatedType === 1
})

/**
 * 卫星id和遥测、遥控映射
 */
const satellitePermissionMap: {
  [key: string]: {
    telemetry: Record<string, Node>
    telemetryCount: number
    command: Record<string, Node>
    commandCount: number
    /**
     * 是否有修改遥测，遥控同理
     * 如果没有修改，可以默认全选当前卫星的遥测和遥控，
     * 否则从satellitePermissionMap中获取之前的勾选
     */
    isTelemetryChanged: boolean
    isCommandChanged: boolean
  }
} = {}

/**
 * 卫星选择框
 */
const satellitesValue = ref<string[]>([])
const changeSatellite = async () => {
  const findCurrentSatelliteKey = satellitesValue.value.find(
    (item) => item === currentSatelliteKey.value
  )
  if (!findCurrentSatelliteKey) {
    const key = satellitesValue.value[0] || ''
    await changeCurrentSatellite(key)
  }
  setSatellitePermissionMap()
  await getResourceList()
}

const userOptions = ref<TransformUserItem[]>()
onBeforeMount(async () => {
  const groupId = projectStore.currentGroup?.id
  const { status, info } = await TeamAPI.userList(groupId)
  if (status) {
    const mapItem = (item: UserItem): TransformUserItem => {
      return {
        label: item.label,
        id: item.value,
        value: item.value,
        key: `${item.label}@${item.value}`,
        selectable: true,
        children: item.children?.map(mapItem), // 递归调用
      }
    }
    userOptions.value = info.map(mapItem)
  }
})

// 是否为创建子组
const isSubGroup = computed(() => projectStore.teamIdList.length > 0)
const loading = ref(false)

/**
 * 返回按钮
 */
const backToProjectList = () => {
  if (isSubGroup.value) {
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
        telemetry: {}, // 遥测详情
        telemetryCount: 0,
        command: {}, // 遥控详情
        commandCount: 0,
        isTelemetryChanged: false,
        isCommandChanged: false,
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
 * 获取菜单资源
 */
const resourceRef = ref<VxeTableInstance>()
const resourceLoading = ref(false)
const getResourceList = async () => {
  const satelliteIds = satellitesValue.value
  const satelliteId = satelliteIds[0]
  // if (!satelliteId) {
  //   resourceRef.value?.reloadData([])
  //   return
  // }

  let teamId = projectStore.currentGroup?.id || undefined
  let assignType = AssignTypeEnum.ProjectGroup
  if (isSubGroup.value) {
    teamId = groupValue.value
    assignType = AssignTypeEnum.TEAM_QUERY
  }
  const query = {
    systemId: systemId.value,
    teamId: teamId,
    satelliteIds,
    satelliteId,
    assignType,
    permissionType: PermissionTypeEnum.Resource,
  } as QueryPermission

  resourceLoading.value = true
  try {
    const { status, info } = await TeamAPI.queryPermission(query)
    if (status) {
      const list = flattenTree(info, '')
      resourceRef.value?.reloadData(list).then(() => {
        resourceRef.value?.setAllCheckboxRow(true)
      })
    }
  } finally {
    resourceLoading.value = false
  }
}
onMounted(getResourceList)

/**
 * 获取分组级联选择
 */
const groupOptions = ref<Option[]>([])
const getGroupOptions = async () => {
  const groupId = projectStore.currentGroup!.id
  const { status, info } = await TeamAPI.teamList(groupId)
  if (status) {
    groupOptions.value = info
  }
}

/**
 * 选择组名
 */
const groupValue = ref<string>('')
const changeGroup = async (e: string) => {
  if (!e) {
    return
  }
  groupValue.value = e

  // 组名变化之后，teamId变化，需要重新获取数据
  Object.keys(satellitePermissionMap).forEach((key) => {
    satellitePermissionMap[key] = {
      telemetry: {}, // 遥测详情
      telemetryCount: 0,
      command: {}, // 遥控详情
      commandCount: 0,
      isTelemetryChanged: false,
      isCommandChanged: false,
    }
  })

  await Promise.all([
    getPermission(PermissionTypeEnum.Parameter),
    getPermission(PermissionTypeEnum.Command),
    getResourceList(),
  ])
}

/**
 * 创建子组时，回显子组名，卫星列表获取
 */
if (isSubGroup.value) {
  const key = projectStore.teamIdList[projectStore.teamIdList.length - 1]
  groupValue.value = key
  // 设置卫星选择列表
  const satelliteList = projectStore.currentGroup!.satelliteList
  satellitesValue.value = []
  appStore.satelliteGroupCascader.forEach((e) => {
    if (e.children) {
      e.children.forEach((v) => {
        if (satelliteList.includes(v.id)) {
          satellitesValue.value.push(v.id)
        }
      })
    }
  })
}

/**
 * 子组的初始化
 */
onMounted(async () => {
  if (!isSubGroup.value) {
    return
  }
  setSatellitePermissionMap()
  await getGroupOptions()
  await changeCurrentSatellite(satellitesValue.value[0]!)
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
  if (key && key === currentSatelliteKey.value) return
  currentSatelliteKey.value = key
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
  const satelliteIds = satellitesValue.value
  const satelliteId = currentSatelliteKey.value

  let teamId = projectStore.currentGroup?.id || undefined
  let assignType = AssignTypeEnum.ProjectGroup
  if (isSubGroup.value) {
    // teamId = projectStore.teamIdList[projectStore.teamIdList.length - 1]
    teamId = groupValue.value
    assignType = AssignTypeEnum.TEAM_QUERY
  }

  if (permissionType === PermissionTypeEnum.Parameter) {
    telemetryLoading.value = true
  } else {
    commandLoading.value = true
  }

  const query = {
    teamId,
    systemId: systemId.value,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType,
  } as QueryPermission
  try {
    const { status, info } = await TeamAPI.queryPermission(query)
    if (status) {
      // 设置总包数
      setCount(permissionType, satelliteId, info.length)

      const list: Node[] = info.flatMap((p) => {
        const parentTelemetry = createItem(permissionType, p)
        const childTelemetry = (p.c || []).map((c) =>
          createItem(permissionType, c, p.v)
        )
        return [parentTelemetry, ...childTelemetry]
      })
      const ref =
        permissionType === PermissionTypeEnum.Parameter
          ? telemetryRef
          : commandRef

      ref.value?.reloadData(list)
      /**
       * 下面代码会导致卡顿
       */
      // if (
      //   permissionType === PermissionTypeEnum.Parameter &&
      //   !satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged
      // ) {
      //   // 忽略，因为已经全选
      // } else if (
      //   permissionType === PermissionTypeEnum.Command &&
      //   !satellitePermissionMap[currentSatelliteKey.value].isCommandChanged
      // ) {
      //   // 忽略，因为已经全选
      // } else {
      //   const checkedList = list.filter((item) => item.atv && item.parentId)
      //   nextTick(() => {
      //     ref.value?.setCheckboxRow(checkedList, true).then(() => {})
      //   })
      // }
    }
  } finally {
    telemetryLoading.value = false
    commandLoading.value = false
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

const setCount = (
  permissionType: PermissionTypeEnum,
  satelliteId: string,
  count: number
) => {
  // 初始化 satellitePermissionMap 对象，如果没有则创建默认值
  if (!satellitePermissionMap[satelliteId]) {
    satellitePermissionMap[satelliteId] = {
      telemetry: {}, // 遥测详情
      telemetryCount: 0,
      command: {}, // 遥控详情
      commandCount: 0,
      isTelemetryChanged: false,
      isCommandChanged: false,
    }
  }

  // 根据权限类型设置相应的 count
  if (permissionType === PermissionTypeEnum.Parameter) {
    satellitePermissionMap[satelliteId].telemetryCount = count
  } else if (permissionType === PermissionTypeEnum.Command) {
    satellitePermissionMap[satelliteId].commandCount = count
  }
}

const createItem = (
  permissionType: PermissionTypeEnum,
  data: { v: string; l: string; atv: boolean },
  parentId?: string
): Node => {
  let atv = false
  if (permissionType === PermissionTypeEnum.Parameter) {
    if (satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged) {
      atv =
        !!satellitePermissionMap[currentSatelliteKey.value]?.telemetry[data.v]
    } else {
      // 新创建团队或子团队，默认勾选上
      atv = true
    }
  } else if (permissionType === PermissionTypeEnum.Command) {
    if (satellitePermissionMap[currentSatelliteKey.value].isCommandChanged) {
      atv = !!satellitePermissionMap[currentSatelliteKey.value]?.command[data.v]
    } else {
      // 新创建团队或子团队，默认勾选上
      atv = true
    }
  } else {
    atv = false
  }
  return {
    v: data.v,
    l: data.l,
    atv,
    parentId,
  }
}

const height = computed(() => appStore.containerSize.height - 200)
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    resourceRef.value?.recalculate(true)
  }, 100)
)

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
  if (type === 'telemetry') {
    info = $table!.getData()
  } else if (type === 'command') {
    info = $table!.getData()
  } else if (type === 'resource') {
    $table?.setAllCheckboxRow(checked)
  }

  if ($table) {
    if (info && info.length) {
      const cloneInfo = cloneDeep(info)
      cloneInfo.forEach((e) => {
        e.atv = checked
      })
      $table.reloadData(cloneInfo)
      if (type === 'telemetry') {
        info.forEach((e: Node) => {
          satellitePermissionMap[currentSatelliteKey.value].telemetry[e.v] = e
        })
        satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged =
          true
      } else if (type === 'command') {
        info.forEach((e: Node) => {
          satellitePermissionMap[currentSatelliteKey.value].command[e.v] = e
        })
        satellitePermissionMap[currentSatelliteKey.value].isCommandChanged =
          true
      }
    }
  }
}

/**
 * 遥测部分
 */
const telemetryRef = ref<VxeTableInstance>()
const telemetryLoading = ref(false)
const selectTelemetry = () => {
  const $table = telemetryRef.value
  if ($table) {
    const records = $table.getCheckboxRecords()
    satellitePermissionMap[currentSatelliteKey.value].telemetry = {}
    satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged = true
    records.forEach((e: Node) => {
      satellitePermissionMap[currentSatelliteKey.value].telemetry[e.v] = e
    })
  }
}

/**
 * 遥控部分
 */
const commandRef = ref<VxeTableInstance>()
const commandLoading = ref(false)
const selectCommand = () => {
  const $table = commandRef.value
  if ($table) {
    const records = $table.getCheckboxRecords()
    satellitePermissionMap[currentSatelliteKey.value].command = {}
    satellitePermissionMap[currentSatelliteKey.value].isCommandChanged = true
    records.forEach((e: Node) => {
      satellitePermissionMap[currentSatelliteKey.value].command[e.v] = e
    })
  }
}

/**
 * 创建团队
 */
const createProject = async () => {
  if (!name.value?.trim()) {
    ElMessage.error('团队名称不能为空')
    return
  }

  const findDuplicateName = projectStore.projectList.find(
    (e) => e.name.trim() === name.value.trim()
  )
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

  // 获取 insMap和 paramMap
  let insMap: Record<string, ManageProjectItem[]> = {}
  let paramMap: Record<string, ManageProjectItem[]> = {}
  try {
    for (const satelliteId of Object.keys(satellitePermissionMap)) {
      const telemetryIdNodeMap = satellitePermissionMap[satelliteId].telemetry

      if (satellitePermissionMap[satelliteId].isTelemetryChanged) {
        paramMap[satelliteId] = getList(
          telemetryIdNodeMap,
          satelliteId,
          PermissionTypeEnum.SpecificPackage
        )
      } else {
        paramMap[satelliteId] = await getAsyncList(
          satelliteId,
          PermissionTypeEnum.Parameter
        )
      }

      if (satellitePermissionMap[satelliteId].isCommandChanged) {
        const commandIdNodeMap = satellitePermissionMap[satelliteId].command
        insMap[satelliteId] = getList(
          commandIdNodeMap,
          satelliteId,
          PermissionTypeEnum.CommandGroup
        )
      } else {
        insMap[satelliteId] = await getAsyncList(
          satelliteId,
          PermissionTypeEnum.Command
        )
      }
    }
  } catch (error) {
    loading.value = false
    return
  }

  // 获取resourceList
  const resourceList: ManageProjectItem[] = resourceRef
    .value!.getCheckboxRecords()
    .map((e) => ({
      dataId: e.v,
      type: PermissionTypeEnum.Resource,
      changeType: 0,
      satelliteId: '',
    }))
  const data = {
    systemId: systemId.value,
    paramMap,
    insMap,
    resourceList,
    name: name.value,
    satelliteList: satellitesValue.value,
    leaderList,
  } as ManageProject
  try {
    if (isSubGroup.value) {
      data['parentId'] = groupValue.value
      const { status } = await TeamAPI.manageChild(data)
      if (status) {
        ElMessage.success('子团队创建成功')
        projectStore.setPageType(PageTypeEnum.DETAIL)
      }
    } else {
      const { status } = await TeamAPI.manageProject(data)
      if (status) {
        ElMessage.success('团队创建成功')
        projectStore.setPageType(PageTypeEnum.LIST)
      }
    }
  } finally {
    loading.value = false
  }
}

const getAsyncList = async (
  satelliteId: string,
  type: PermissionTypeEnum.Parameter | PermissionTypeEnum.Command
) => {
  const satelliteIds = satellitesValue.value
  let teamId = projectStore.currentGroup?.id || undefined
  let assignType = AssignTypeEnum.ProjectGroup
  if (isSubGroup.value) {
    teamId = groupValue.value
    assignType = AssignTypeEnum.TEAM_QUERY
  }
  const query = {
    teamId,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType: type,
  } as QueryPermission
  const { status, info } = await TeamAPI.queryPermission(query)
  if (status) {
    return info.map((e) => ({
      dataId: e.v,
      type:
        type === PermissionTypeEnum.Parameter
          ? PermissionTypeEnum.SpecificPackage
          : PermissionTypeEnum.CommandGroup,
      changeType: 0,
      satelliteId,
    })) as ManageProjectItem[]
  }
  return []
}

/**
 * 对于手动修改的，调用缓存中的telemetry和command遍历其是否勾选
 */
const getList = (
  e: Record<string, Node>,
  satelliteId: string,
  type: PermissionTypeEnum.SpecificPackage | PermissionTypeEnum.CommandGroup
) => {
  const list: ManageProjectItem[] = []
  Object.values(e).forEach((v) => {
    if (!v.parentId && v.atv) {
      // 加入包
      list.push({
        dataId: v.v,
        type,
        changeType: 0,
        satelliteId,
      })
    } else if (v.parentId && !e[v.parentId] && e.atv) {
      // 加入包没有勾选，但是子项勾选了的具体参数
      list.push({
        dataId: v.v,
        type:
          type === PermissionTypeEnum.SpecificPackage
            ? PermissionTypeEnum.Parameter
            : PermissionTypeEnum.Command,
        changeType: 0,
        satelliteId,
      })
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
