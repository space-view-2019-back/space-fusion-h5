<template>
  <div class="relative h-full gap-2">
    <!-- header -->
    <div class="flex h-14 items-center gap-9">
      <div class="flex h-full items-center gap-2">
        <span>选择子组</span>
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
        <span>选择成员</span>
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
        type="primary"
        class="save-button"
        :loading="loading"
        @click="updateProject"
      >
        保存
      </Button>
    </div>
    <!-- body -->
    <div class="flex h-[calc(100%-56px)] items-stretch">
      <!-- 卫星选择 -->
      <div class="flex h-full w-[260px] flex-col">
        <div class="h-10 rounded-tl-lg bg-[#3d3c40] text-center leading-10">
          卫星选择
        </div>
        <div class="flex-1 overflow-y-auto px-2 py-4">
          <div
            v-for="item in selectedSatellites"
            :key="item.key"
            class="mb-2 h-10 cursor-pointer rounded-lg border text-center leading-10 tracking-wider text-[#e7eff9]"
            :class="{
              'border-[#a9dfd8]': item.key === currentSatelliteKey,
              'border-transparent': item.key !== currentSatelliteKey,
            }"
            @click="changeCurrentSatellite(item.key)"
          >
            {{ item.label }}
          </div>
        </div>
      </div>
      <!-- 遥测权限 -->
      <div class="flex flex-1 flex-col bg-[#1c1e23]">
        <div class="h-10 bg-[#38373b] text-center leading-10">遥测权限</div>
        <div class="flex h-[calc(100%-40px)] flex-1 bg-[#232227]">
          <div
            class="project-table-container my-2 flex-1 overflow-y-auto"
            v-loading="telemetryLoading"
          >
            <vxe-table
              ref="telemetryRef"
              class="px-4"
              :height="height"
              show-overflow
              border="none"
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
            class="relative top-[38px] h-[calc(100%-76px)] w-1 rounded-lg bg-[#1c1e23]"
          ></div>
        </div>
      </div>
      <!-- 遥控权限 -->
      <div class="flex flex-1 flex-col bg-[#232227]">
        <div class="h-10 rounded-tr-lg bg-[#38373b] text-center leading-10">
          遥控权限
        </div>
        <div
          class="my-2 flex-1 overflow-y-auto bg-[#232227]"
          v-loading="commandLoading"
        >
          <vxe-table
            ref="commandRef"
            class="px-4"
            :height="height"
            show-overflow
            border="none"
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
      <div class="ml-2 flex flex-[1.5] flex-col bg-[#232227]">
        <div class="h-10 rounded-lg bg-[#38373b] text-center leading-10">
          菜单资源权限
        </div>
        <div
          class="my-2 flex-1 overflow-y-auto bg-[#232227]"
          v-loading="resourceLoading"
        >
          <vxe-table
            ref="resourceRef"
            class="px-4"
            :height="height"
            show-overflow
            border="none"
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
          >
            <vxe-column type="checkbox" tree-node />
          </vxe-table>
        </div>
      </div>
    </div>
    <!-- 返回按钮 -->
    <div
      class="absolute right-8 bottom-8 inline-block transition-all duration-300 hover:scale-110"
    >
      <Button circle class="" type="primary" @click="backToProjectList">
        <svg-icon icon-class="back" size="16px" />
      </Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Option } from 'element-plus/es/components/select-v2/src/select.types'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, TreeSelect as CustomTreeSelect } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import TeamAPI from '@/api/sat-basic/TeamModel'
import {
  AddMember,
  AssignTypeEnum,
  ManageProjectItem,
  PageTypeEnum,
  PermissionTypeEnum,
  QueryPermission,
  QueryPermissionRes,
  TransformUserItem,
  UserItem,
} from '@/api/sat-basic/types/TeamModelTypes'
import { useAppStore, useProject } from '@/store'

interface Item {
  label: string
  key: string
}

interface Node {
  k?: string
  l: string
  v: string
  atv: boolean
  parentId?: string
}

const selectedSatellites = ref<Item[]>([])

const appStore = useAppStore()
const projectStore = useProject()
const systemId = computed(() => appStore.selectSystemId || appStore.systemId)

const loading = ref(false)
const groupId = computed(() => projectStore.currentGroup!.id)
const groupValue = ref<string>('')

/**
 * 回显数据
 */
const key = projectStore.teamIdList[projectStore.teamIdList.length - 1]
groupValue.value = key
onMounted(async () => {
  // 获取子组列表和回显当前所在的组
  await getGroupOptions()
  await changeGroup(groupValue.value)
})

/**
 * 选择成员
 */
const userOptions = ref<TransformUserItem[]>([])
const getUserOptions = async () => {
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
}
onMounted(getUserOptions)

/**
 * 选择组名,groupValue可能不一定是和rootGroupId相等，可能是rootGroupId的子组id
 */
// 项目跟组Id
const changeGroup = async (e: string) => {
  if (!e) {
    return
  }
  satellitePermissionMap = {}
  groupValue.value = e
  // 回显卫星选择框和项目名
  showSelectedSatellites()
  // 设置当前卫星，并设置回显
  const satelliteId = selectedSatellites.value[0]!.key
  await changeCurrentSatellite(satelliteId)
}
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
 * 根据currentGroup!.satelliteList回显卫星选择框
 */
const showSelectedSatellites = () => {
  // ???
  const satelliteList = projectStore.currentGroup!.satelliteList
  selectedSatellites.value = []
  appStore.satelliteGroupCascader.forEach((e) => {
    if (e.children) {
      e.children.forEach((v) => {
        if (satelliteList.includes(v.id)) {
          selectedSatellites.value.push({
            key: v.id,
            label: v.label,
          })
        }
      })
    }
  })
  selectedSatellites.value.forEach((item) => {
    if (!satellitePermissionMap[item.key]) {
      satellitePermissionMap[item.key] = {
        telemetry: {}, // 遥测详情
        telemetryCount: 0,
        command: {}, // 遥控详情
        commandCount: 0,
        isTelemetryChanged: false,
        isCommandChanged: false,
      }
    }
  })
}

/**
 * 返回按钮
 */
const backToProjectList = () => {
  projectStore.setPageType(PageTypeEnum.DETAIL)
}

/**
 * 卫星id和遥测、遥控映射
 */
let satellitePermissionMap: {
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
 * 获取菜单资源
 */
const resourceRef = ref<VxeTableInstance>()
const resourceLoading = ref(false)
onMounted(async () => {
  resourceLoading.value = true
  await sleep(500)
  const satelliteIds = appStore.satelliteGroupCascader.reduce(
    (pre: Array<string>, item) => {
      return pre.concat(item.children.map((child) => child.id))
    },
    []
  )
  const satelliteId = satelliteIds[0]

  let teamId = groupValue.value
  if (!teamId) {
    await sleep(500)
    teamId = groupValue.value
  }

  let assignType = AssignTypeEnum.ProjectGroup
  if (teamId !== groupId.value) {
    assignType = AssignTypeEnum.ProjectSubGroup
  }

  const query = {
    systemId: systemId.value,
    teamId,
    satelliteIds,
    satelliteId,
    assignType,
    permissionType: PermissionTypeEnum.Resource,
  }
  const { status, info } = await TeamAPI.queryPermission(query)
  if (status) {
    // const list: Node[] = info.flatMap((p) => {
    //   const parentTelemetry = createItem(PermissionTypeEnum.Resource, p)
    //   const childTelemetry = (p.c || []).map((c) =>
    //     createItem(PermissionTypeEnum.Resource, c, p.v)
    //   )
    //   return [parentTelemetry, ...childTelemetry]
    // })
    const list = flattenTree(info, '')

    resourceRef.value?.reloadData(list).then(() => {
      resourceLoading.value = false
      // resourceRef.value?.setAllCheckboxRow(true).then(() => {
      //   resourceLoading.value = false
      // })
    })
  }
})

/**
 * 主任设计师
 */
const selectedUserList = ref<string[]>([])

/**
 * 列表卫星选择
 */
const currentSatelliteKey = ref('')
const changeCurrentSatellite = async (key: string) => {
  if (key && key === currentSatelliteKey.value) return
  currentSatelliteKey.value = key
  await getPermission(PermissionTypeEnum.Parameter) // 遥测
  await getPermission(PermissionTypeEnum.Command) // 遥控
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
  let teamId = groupValue.value
  let assignType = AssignTypeEnum.ProjectGroup
  if (teamId !== groupId.value) {
    assignType = AssignTypeEnum.ProjectSubGroup
  }

  const satelliteIds = selectedSatellites.value.map((item) => item.key)
  const satelliteId = currentSatelliteKey.value
  const query = {
    teamId,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType,
  } as QueryPermission
  const { status, info } = await TeamAPI.queryPermission(query)
  if (status) {
    // 设置总包数
    setCount(permissionType, satelliteId, info.length)
    const list: Node[] = info.flatMap((p) => {
      const parentTelemetry = createItem(p)
      const childTelemetry = (p.c || []).map((c) => createItem(c, p.v))
      return [parentTelemetry, ...childTelemetry]
    })
    const ref =
      permissionType === PermissionTypeEnum.Parameter
        ? telemetryRef
        : commandRef
    ref.value?.reloadData(list)
  }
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

// const createItem = (
//   permissionType: PermissionTypeEnum,
//   data: QueryPermissionRes,
//   parentId?: string
// ): Node => {
//   let atv = false
//   if (permissionType === PermissionTypeEnum.Parameter) {
//     if (satellitePermissionMap[currentSatelliteKey.value].isTelemetryChanged) {
//       atv =
//         !!satellitePermissionMap[currentSatelliteKey.value]?.telemetry[data.v]
//     } else {
//       atv = true
//     }
//   } else if (permissionType === PermissionTypeEnum.Command) {
//     if (satellitePermissionMap[currentSatelliteKey.value].isCommandChanged) {
//       atv = !!satellitePermissionMap[currentSatelliteKey.value]?.command[data.v]
//     } else {
//       atv = true
//     }
//   } else {
//     atv = false
//   }
//   return {
//     k: data.k,
//     v: data.v,
//     l: data.l,
//     atv,
//     parentId,
//   }
// }

const createItem = (data: QueryPermissionRes, parentId?: string): Node => {
  return {
    v: data.v,
    l: data.l,
    k: data.k,
    atv: data.atv,
    parentId,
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
      cacheAtv: node.atv,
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

const height = ref(0)
onMounted(() => {
  height.value =
    document.querySelector('.project-table-container')?.clientHeight || 0
})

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
 * 创建项目
 */
const updateProject = async () => {
  // 获取新增成员
  const userList: string[] = selectedUserList.value

  if (userList.length === 0) {
    ElMessage.error('请选择成员')
    return
  }
  loading.value = true

  // 获取 insMap和 paramMap
  let paramMap: Record<string, ManageProjectItem[]> = {}
  let insMap: Record<string, ManageProjectItem[]> = {}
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
      satelliteId: '1',
    }))

  const data = {
    paramMap,
    insMap,
    resourceList,
    teamId: groupValue.value,
    userList: userList,
    groupId: projectStore.currentGroup!.id,
  } as AddMember
  try {
    const { status } = await TeamAPI.addMember(data)
    if (status) {
      ElMessage.success('成员添加成功')
      projectStore.setPageType(PageTypeEnum.DETAIL)
    }
  } finally {
    loading.value = false
  }
}

/**
 * 对于没有点击的卫星，获取跟组一样的权限
 */
const getAsyncList = async (
  satelliteId: string,
  type: PermissionTypeEnum.Parameter | PermissionTypeEnum.Command
) => {
  const satelliteIds = selectedSatellites.value.map((item) => item.key)
  const teamId = groupValue.value
  let assignType = AssignTypeEnum.ProjectGroup
  if (teamId !== groupId.value) {
    assignType = AssignTypeEnum.ProjectSubGroup
  }
  const query = {
    teamId,
    satelliteIds,
    satelliteId, // satelliteIds的第一项
    assignType,
    permissionType: type,
  } as QueryPermission
  const { status, info } = await TeamAPI.queryPermission(query)
  const list: ManageProjectItem[] = []
  if (status) {
    info.forEach((e) => {
      if (e.atv) {
        list.push({
          dataId: e.v,
          type:
            type === PermissionTypeEnum.Parameter
              ? PermissionTypeEnum.SpecificPackage
              : PermissionTypeEnum.CommandGroup,
          changeType: 0,
          satelliteId,
        })
      } else if (!e.atv && e.c) {
        e.c.forEach((v) => {
          if (v.atv) {
            list.push({
              dataId: v.v,
              type,
              changeType: 0,
              satelliteId,
            })
          }
        })
      }
    })
    return list
  }
  return []
}

/**
 * 获取新增，不存在删除（新用户的权限是空的）
 */
const getList = (
  e: Record<string, Node>,
  satelliteId: string,
  type: PermissionTypeEnum.SpecificPackage | PermissionTypeEnum.CommandGroup
) => {
  const list: ManageProjectItem[] = []
  Object.values(e).forEach((v) => {
    if (!v.parentId) {
      list.push({
        dataId: v.v,
        type,
        changeType: 0,
        satelliteId,
      })
    } else if (v.parentId && !e[v.parentId]) {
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
.save-button {
  padding: 2px;
  margin-left: auto;
  color: #1c1e23 !important;
  background-color: #a9dfd8 !important;
  border-color: #dcdfe6 !important;
}

:deep(.vxe-table) {
  background-color: transparent !important;
  border-color: 1px solid #f00 !important;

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
