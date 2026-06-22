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

const defaultIcon = `<svg width="42" height="42" viewBox="0 0 42 42" xmlns="http://www.w3.org/2000/svg">
<path d="M18.2347 19.9379V22.9024H16.9343C15.501 22.9024 14.3333 24.0351 14.3333 25.4754C14.3333 26.9157 15.494 28.0833 16.9343 28.0833C18.3606 28.0833 19.5282 26.9157 19.5282 25.4754V24.1889H22.4718V25.4754C22.4718 26.9157 23.6394 28.0833 25.0657 28.0833C26.506 28.0833 27.6667 26.9157 27.6667 25.4754C27.6667 24.0351 26.499 22.9024 25.0657 22.9024H23.7653V19.9379H25.0657C26.499 19.9309 27.6667 18.7982 27.6667 17.3579C27.6667 15.9246 26.506 14.75 25.0657 14.75C23.6394 14.75 22.4718 15.9246 22.4718 17.3579V18.6514H19.5282V17.3579C19.5282 15.9246 18.3606 14.75 16.9343 14.75C15.494 14.75 14.3333 15.9246 14.3333 17.3579C14.3333 18.7982 15.501 19.9309 16.9343 19.9379H18.2347ZM16.9553 18.6654C16.2281 18.6654 15.6408 18.0781 15.6408 17.3579C15.6408 16.6448 16.2281 16.0575 16.9343 16.0575C17.6404 16.0575 18.2278 16.6448 18.2278 17.3789V18.6654H16.9553ZM25.0517 18.6654H23.7722V17.3789C23.7722 16.6448 24.3596 16.0575 25.0657 16.0575C25.7789 16.0575 26.3592 16.6448 26.3592 17.3579C26.3592 18.0781 25.7719 18.6654 25.0517 18.6654ZM19.5352 22.9094V19.9239H22.4718V22.9094H19.5352ZM16.9553 24.1679H18.2278V25.4544C18.2278 26.1816 17.6404 26.7689 16.9343 26.7689C16.2281 26.7689 15.6408 26.1886 15.6408 25.4684C15.6408 24.7552 16.2281 24.1679 16.9553 24.1679ZM25.0517 24.1679C25.7719 24.1679 26.3592 24.7552 26.3592 25.4684C26.3592 26.1886 25.7789 26.7689 25.0657 26.7689C24.3596 26.7689 23.7722 26.1816 23.7722 25.4544V24.1679H25.0517Z"/>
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
    icon: '',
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
