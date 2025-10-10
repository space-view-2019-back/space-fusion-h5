import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { recursiveTree } from '../../../../utils'
import { FormDetailRes } from '../../api/low-code/types'

export const useLowCode = defineStore('lowCode', () => {
  // 表单详情
  const formDetail = ref<FormDetailRes | null>(null)

  const setFormDetail = (value: FormDetailRes) => {
    formDetail.value = value
  }

  const step = ref<number>(0)
  const setStep = (value: number) => {
    step.value = value

    if (value === 0) {
      formDesign.value = null
      processDefinitionList.value = []
      processDefinition.value = null
    }
  }

  const formDesign = ref<any>(null)
  const setFormDesign = (value: any) => {
    formDesign.value = value
  }

  const drawerVisible = ref(false)
  const setDrawerVisible = (value: boolean) => {
    drawerVisible.value = value
    if (!value) {
      currentNode.value = null
    }
  }

  const processDefinitionList = shallowRef<any>([])
  const setProcessDefinitionList = (value: any) => {
    processDefinitionList.value = value
  }

  const processDefinition = ref<any>(null)
  const setProcessDefinition = (value: any) => {
    processDefinition.value = value
  }

  const currentNode = ref<any>(null)
  const setCurrentNode = (value: any) => {
    currentNode.value = value
  }

  const userSelect = shallowRef<any>([])
  const setUserSelect = (data: any) => {
    userSelect.value = data
    setDepartmentList(
      data.map((i: any) => ({
        label: i.label,
        value: i.value,
      }))
    )

    // 递归设置用户昵称
    setUserNicknameMap(data)
  }

  const departmentList = shallowRef<any>([])
  const setDepartmentList = (data: any) => {
    departmentList.value = data
  }

  const userNicknameMap = ref<{ [key: string]: string }>({})
  const userMap = ref<{ [key: string]: any }>({})
  const setUserNicknameMap = (data: any) => {
    data.forEach((i: any) => {
      userNicknameMap.value[i.value] = i.label
      userMap.value[i.value] = i
      if (i.children) {
        setUserNicknameMap(i.children)
      }
    })
  }

  const groupSelect = shallowRef<any>([])
  const setGroupSelect = (data: any) => {
    groupSelect.value = data.map((i: any) => ({
      ...i,
      label: i.groupName,
      value: i.id,
    }))
  }

  const roleTreeList = shallowRef<any[]>([])
  const roleNicknameMap = shallowRef<{ [key: string]: string }>({})
  const setRoleTreeList = (data: any) => {
    const _maps: { [key: string]: string } = {}
    roleTreeList.value = recursiveTree(data, (item: any) => {
      item.label = item.groupName ? item.groupName : item.roleName
      item.value = item.id
      item.roles && ((item.children = item.roles), delete item.roles)
      _maps[item.value] = item.label
    })
    roleNicknameMap.value = _maps
  }

  const searchConfig = ref<any>({})
  const setSearchConfig = (data: any) => {
    searchConfig.value = data
  }

  const formComponentsChanged = ref<boolean>(false)
  const setFormComponentsChanged = (data: boolean) => {
    formComponentsChanged.value = data
  }

  // const controlConfigs = ref<any>([])
  // const setControlConfigs = (data: any) => {
  //   controlConfigs.value = data
  // }

  return {
    formDetail,
    setFormDetail,
    step,
    setStep,
    formDesign,
    setFormDesign,
    drawerVisible,
    setDrawerVisible,
    processDefinitionList,
    setProcessDefinitionList,
    processDefinition,
    setProcessDefinition,
    currentNode,
    setCurrentNode,
    userSelect,
    setUserSelect,
    departmentList,
    setDepartmentList,
    userNicknameMap,
    setUserNicknameMap,
    userMap,
    roleTreeList,
    roleNicknameMap,
    setRoleTreeList,
    groupSelect,
    setGroupSelect,
    searchConfig,
    setSearchConfig,
    formComponentsChanged,
    setFormComponentsChanged,
    // controlConfigs,
    // setControlConfigs,
  }
})
