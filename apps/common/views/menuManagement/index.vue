<template>
  <div class="index-container">
    <SystemSelect
      :selectList="selectList"
      v-loading="selectSystemLoading"
      @change="handleChangeSystem"
    />
    <div class="main-content">
      <ModuleList
        v-loading="loadings.moduleLoading"
        :moduleList="dirList"
        @handle-click="clickModule"
        @add-module="addModule"
        @remove-module="removeModule"
        @update-module="updateModule"
        @change-sort="changeSortModule"
        :current-module-id="currentModuleId"
      />
      <MenuList
        v-loading="loadings.menuLoading"
        :menu-list="menuList"
        @handle-click="clickMenu"
        @add-menu="addMenu"
        @remove-menu="removeMenu"
        @update-menu="updateMenu"
        @change-sort="changeSortMenu"
        :current-memu-id="currentMemuId"
      />
      <ResourceList
        v-loading="loadings.resourceLoading"
        :resourceList="resourceList"
        @add-resource="addResource"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep, uniqBy } from 'lodash-es'

import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import ResourceAPI from '../../api/sat-basic/Resource'
import { selectListApi, SystemVo } from '../../api/sat-basic/System'
import {
  ChangeSort,
  DirItem,
  LayoutTypeEnum,
  ManageResource,
  RelatedTypeEnum,
  ResourceFuncTypeEnum,
  ResourceItem,
  SystemTypeEnum,
  TransformResource,
} from '../../api/sat-basic/types/ResourceTypes'
import { MenuItem } from '../../api/sat-basic/types/ResourceTypes'
import SystemSelect from '../../components/SystemSelect.vue'
import { useAppStore } from '../../store'
import eventbus from '../../utils/eventbus'
import MenuList from './components/MenuList.vue'
import ModuleList from './components/ModuleList.vue'
import ResourceList from './components/ResourceList.vue'

const appStore = useAppStore()

const loadings = reactive({
  moduleLoading: false,
  menuLoading: false,
  resourceLoading: false,
})

const selectList = ref<SystemVo[]>([])

const getSystemList = async () => {
  const res = await selectListApi()
  if (res.status) {
    selectList.value = res.info
    if (!appStore.selectSystemId) {
      appStore.selectSystemId = appStore.systemId
    }
  }
}

getSystemList()

/**
 * 当前用户选择的系统，可能不是当前登录系统
 */
const selectSystemId = computed(() => appStore.selectSystemId)
const selectSystemLoading = ref(false)
const handleChangeSystem = async (value: string) => {
  selectSystemLoading.value = true
  try {
    await getDirList()
    setDefaultModuleId()
    await getMenuList()
    setDefaultMenuId()
    await getResourceList()
  } finally {
    selectSystemLoading.value = false
  }
}

/**
 * 模块列表索引
 */
const currentModuleId = ref<string>('')
const clickModule = async (id: string) => {
  if (id === currentModuleId.value) return
  currentModuleId.value = id
  await getMenuList()
  setDefaultMenuId()
}

/**
 * 获取目录列表
 */
const dirList = ref<DirItem[]>([])
const getDirList = async () => {
  loadings.moduleLoading = true
  try {
    const syetemId = selectSystemId.value || appStore.systemId
    const { status, info } = await ResourceAPI.getDirList(syetemId)
    if (status) {
      dirList.value = info
    }
  } finally {
    loadings.moduleLoading = false
  }
}
function setDefaultModuleId() {
  currentModuleId.value = dirList.value[0]?.id || ''
}

/**
 * 修改模块排序
 */
const changeSortModule = async (e: ChangeSort) => {
  try {
    const { status } = await ResourceAPI.changeSort(e)
    if (status) {
      ElMessage.success('移动成功')
    }
  } finally {
    await getDirList()
    eventbus.$emit('initSortableModule')
  }
}

/**
 * 修改菜单排序
 */
const changeSortMenu = async (e: ChangeSort) => {
  try {
    const { status } = await ResourceAPI.changeSort(e)
    if (status) {
      ElMessage.success('移动成功')
    }
  } finally {
    await getMenuList()
    eventbus.$emit('initSortableMenu')
  }
}

onBeforeMount(async () => {
  await getDirList()
  setDefaultModuleId()
  await getMenuList()
  setDefaultMenuId()
})

const defaultIcon = `<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
<path d="M24.344 16.2358L17.4303 9.56048C15.9583 7.95663 14.5695 9.56048 14.5695 9.56048L7.65582 15.9974C7.13123 18.0068 9.0862 17.4279 9.0862 17.4279L14.8079 12.183C16.1378 10.8538 17.1919 12.183 17.1919 12.183L23.1521 17.6663C24.9196 18.022 24.344 16.2358 24.344 16.2358Z" />
<path d="M16.9535 13.6133C16.9535 13.6133 15.885 12.6992 15.0464 13.6133L9.56311 18.6198V22.6726C9.56311 22.6726 9.80656 23.0307 10.2783 23.1495C10.5004 23.1178 14.3312 23.1495 14.3312 23.1495V20.527C14.3312 20.527 14.297 20.3394 14.5695 20.2886H17.4304C17.4304 20.2886 17.6404 20.1345 17.6688 20.527V23.1495H21.4833C21.4833 23.1495 22.1036 23.2247 22.1986 22.6726V18.6198L16.9535 13.6133Z"/>
</svg>`

/**
 * 添加模块
 */
const addModule = async () => {
  const sort = getSort(dirList.value)
  const newModule = {
    parentId: null,
    systemId: selectSystemId.value || appStore.systemId,
    name: '模块' + sort,
    description: '模块描述（双击可编辑）',
    sort: sort,
    icon: defaultIcon,
    status: true,
    systemType: SystemTypeEnum.SAT_MANGER,
  }
  const { status, info } = await ResourceAPI.manageDir(newModule)
  if (status) {
    ElMessage.success('添加成功')
    await getDirList()
    eventbus.$emit('initSortableModule')
    currentModuleId.value = info
    menuList.value = []
    setDefaultMenuId()
  }
}

const getSort = (list: DirItem[] | MenuItem[] | TransformResource[]) => {
  if (list.length === 0) return 1
  return Math.max(...list.map((item) => item.sort), 1) + 1
}

/**
 * 删除模块
 */
const removeModule = async (id: string) => {
  const { status } = await ResourceAPI.removeResource(id)
  if (status) {
    ElMessage.success('删除成功')
    await getDirList()
    eventbus.$emit('initSortableModule')
    setDefaultModuleId()
    await getMenuList()
    setDefaultMenuId()
  }
}

/**
 * 更新模块
 */
const updateModule = async (e: {
  id: string
  field: string
  value: string | boolean
}) => {
  const { id, field, value } = e
  const dir = dirList.value.find((item) => item.id === id)
  const query = cloneDeep(dir)
  // @ts-ignore
  query[field] = value

  if (dirList.value.length !== uniqBy(dirList.value, 'name').length) {
    ElMessage.error('模块名称不能重复')
    await getDirList()
    return
  }
  try {
    const { status } = await ResourceAPI.manageDir(query as DirItem)
    if (status) {
      ElMessage.success('目录更新成功')
    }
  } finally {
    // 无论成功与否，都要刷新，刷新时，保持当前的模块和菜单不变
    await getDirList()
  }
}

/**
 * 获取菜单列表
 */
const currentMemuId = ref('')
const menuList = ref<MenuItem[]>([])
const getMenuList = async () => {
  if (!currentModuleId.value) {
    menuList.value = []
    return
  }
  loadings.menuLoading = true
  try {
    const { status, info } = await ResourceAPI.getMenuList(
      currentModuleId.value
    )
    if (status) {
      menuList.value = info
    }
  } finally {
    loadings.menuLoading = false
  }
}

function setDefaultMenuId() {
  currentMemuId.value = menuList.value[0]?.id || ''
}

/**
 * 获取当前模块的系统类型
 */
const getSystemType = () => {
  const module = dirList.value.find((item) => item.id === currentModuleId.value)
  return module!.systemType
}

/**
 * 添加菜单
 */
const addMenu = async () => {
  if (dirList.value.length === 0) {
    ElMessage.error('请先添加模块')
    return
  }
  if (!currentModuleId.value) {
    ElMessage.error('请先选择模块')
    return
  }
  const sort = getSort(menuList.value)
  const newMenu = {
    parentId: currentModuleId.value,
    systemId: selectSystemId.value || appStore.systemId,
    name: getMenuName('菜单'),
    relatedType: RelatedTypeEnum.UN_RELATE,
    icon: defaultIcon,
    path: getPath('/template'),
    component: 'template/index',
    permissionCode: getMenuName('菜单'),
    sort: sort,
    layoutType: LayoutTypeEnum.NORMAL_LAYOUT,
    description: '菜单描述（双击可编辑）',
    status: true,
    systemType: getSystemType(),
    pubFlag: false,
    funcType: ResourceFuncTypeEnum.NORMAL,
  } as MenuItem
  const { status, info } = await ResourceAPI.manageMenu(newMenu)
  if (status) {
    ElMessage.success('添加成功')
    await getMenuList()
    currentMemuId.value = info
  }
}

/**
 * 查询是否存在同名菜单
 */
const checkDuplicate = (name: string, key: string) => {
  return !!menuList.value.find((item) => item[key as keyof MenuItem] === name)
}

const getMenuName = (name: string) => {
  if (checkDuplicate(name, 'name')) {
    name += '-1'
    return getMenuName(name)
  }
  return name
}

const getPath = (path: string) => {
  if (checkDuplicate(path, 'path')) {
    path += '-1'
    return getPath(path)
  }
  return path
}

/**
 * 更新菜单
 */
const updateMenu = async (e: {
  id: string
  field: string
  value: string | boolean
}) => {
  const { id, field, value } = e
  const menu = menuList.value.find((item) => item.id === id)!
  const query = cloneDeep(menu)
  // @ts-ignore
  query[field] = value
  // 权限标识和菜单名保持一致
  query.permissionCode = query.name
  try {
    const { status } = await ResourceAPI.manageMenu(query as MenuItem)
    if (status) {
      ElMessage.success('菜单更新成功')
    }
  } finally {
    // 无论成功与否，都要刷新，刷新时，保持当前的模块和菜单不变
    await getMenuList()
  }
}

const clickMenu = (id: string) => {
  currentMemuId.value = id
}

const removeMenu = async (id: string) => {
  const { status } = await ResourceAPI.removeResource(id)
  if (status) {
    ElMessage.success('删除成功')
    await getMenuList()
    setDefaultMenuId()
  }
}

/**
 * 获取资源列表
 */
const resourceList = ref<TransformResource[]>([])
const getResourceList = async () => {
  if (!currentMemuId.value) {
    resourceList.value = []
    return
  }
  loadings.resourceLoading = true
  try {
    const { status, info } = await ResourceAPI.getResList(currentMemuId.value)
    if (status) {
      resourceList.value = transformResource(info)
    }
  } finally {
    loadings.resourceLoading = false
  }
}

watch(currentMemuId, async () => {
  await getResourceList()
})

function transformResource(info: ResourceItem[]): TransformResource[] {
  return info.map((item) => {
    return {
      ...item,
      path: item.path ? JSON.parse(item.path) : [],
    }
  })
}

/**
 * 添加资源
 */
const addResource = async () => {
  if (!currentMemuId.value) {
    ElMessage.error('请先选择菜单')
    return
  }
  const sort = getSort(resourceList.value)
  const newResource = {
    systemId: selectSystemId.value || appStore.systemId,
    parentId: currentMemuId.value,
    name: '页面访问' + sort,
    apiList: [],
    permissionCode: '页面访问' + sort,
    relatedType: RelatedTypeEnum.UN_RELATE,
    sort: sort,
    status: true,
    systemType: getSystemType(),
  } as ManageResource
  const { status } = await ResourceAPI.manageResource(newResource)
  if (status) {
    ElMessage.success('添加资源成功')
    await getResourceList()
  }
}
const updateResource = async (e: TransformResource) => {
  if (
    resourceList.value.some((item) => item.id !== e.id && item.name === e.name)
  ) {
    ElMessage.error('资源名称不能重复')
    await getResourceList()
    return
  }
  if (e.name.trim() === '') {
    ElMessage.error('资源名称不能为空')
    await getResourceList()
    return
  }
  const newResource = {
    id: e.id,
    systemId: selectSystemId.value || appStore.systemId,
    parentId: e.parentId,
    name: e.name,
    apiList: e.path,
    permissionCode: e.name,
    relatedType: e.relatedType,
    sort: e.sort,
    status: true,
    systemType: getSystemType(),
  } as ManageResource
  const { status } = await ResourceAPI.manageResource(newResource)
  if (status) {
    ElMessage.success('资源更新成功')
    await getResourceList()
  }
}

const addResourceItem = async (id: string) => {
  const item = resourceList.value.find((item) => item.id === id)
  if (item) {
    if (item.path.includes('')) {
      ElMessage.error('请先配置空路径')
      return
    }
    item.path.push('')
    // await updateResource(item)
  }
}

const removeResource = async (id: string) => {
  console.log(id)
  const { status } = await ResourceAPI.removeResource(id)
  if (status) {
    ElMessage.success('资源删除成功')
    await getResourceList()
  }
}

onMounted(() => {
  eventbus.$on('updateResource', async (e: TransformResource) => {
    // 先前端更新
    const index = resourceList.value.findIndex((item) => item.id === e.id)
    if (index !== -1) {
      resourceList.value[index] = e
      // 再后端更新
      await updateResource(e)
    }
  })
  eventbus.$on('addResourceItem', addResourceItem)
  eventbus.$on('removeResource', removeResource)
})

onUnmounted(() => {
  eventbus.$off('updateResource')
  eventbus.$off('addResourceItem')
  eventbus.$off('removeResource')
})
</script>
<style lang="scss" scoped>
.index-container {
  display: flex;
  height: 100%;
  flex-direction: column;
}

.main-content {
  display: flex;
  flex: 1;
  border-radius: 0 0 1rem 1rem;
  padding: 0.75rem 0 0 0;
  overflow: hidden;
}
</style>
