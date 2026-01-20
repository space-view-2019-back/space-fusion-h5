import { ref, shallowRef } from 'vue'

import { defineStore } from 'pinia'

import { recursiveTree } from '@monorepo/utils'
import { cloneDeep } from 'lodash-es'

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

  // 表单流程数据
  const processDetail = ref<any>(null)
  const setProcessDetail = (data: any) => {
    processDetail.value = data
  }

  // 当前用户是否有发起权限
  const hasStartPermission = ref<boolean>(false)
  const setHasStartPermission = (data: boolean) => {
    hasStartPermission.value = data
  }

  // 表单设计数据
  const formDesignData = ref<any>(null)
  const setFormDesignData = (data: any) => {
    formDesignData.value = data
  }

  const embedFormDetail = ref<any>({})
  const setEmbedFormDetail = (data: any) => {
    embedFormDetail.value = cloneDeep(data)
  }

  // 部门列表
  const deptList = ref([])
  const deptListMap = ref<{ [key: string]: any }>({})
  const setDeptList = (data: any) => {
    deptList.value = data

    function flattenTree(data: any, result: any = []) {
      for (const node of data) {
        result.push(node) // 添加当前节点
        if (node.children && node.children.length > 0) {
          flattenTree(node.children, result) // 递归处理子节点
        }
      }
      return result
    }

    flattenTree(data).forEach((i: any) => {
      deptListMap.value[i.id] = i
    })
  }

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
    deptList,
    setDeptList,
    deptListMap,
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
    processDetail,
    setProcessDetail,
    hasStartPermission,
    setHasStartPermission,
    formDesignData,
    setFormDesignData,
    formComponentsChanged,
    setFormComponentsChanged,
    // controlConfigs,
    // setControlConfigs,
    embedFormDetail,
    setEmbedFormDetail,
  }
})
