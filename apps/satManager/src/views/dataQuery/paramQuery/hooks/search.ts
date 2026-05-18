import { ParamAssignInfo } from '@common/api/sat-basic/constellation'
import { QuerySourceEnum } from '@common/api/sat-basic/constellation'
import { cloneDeep } from 'lodash-es'
import Sortable from 'sortablejs'

import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'
import { randomWarmColor } from '@/utils/globalFunction'
import { getUUID } from '@/utils/globalFunction'

export const useSearch = () => {
  const AppStore = useAppStore()

  const form = ref({
    satelliteId: AppStore.satellite?.id,
    timeType: '0',
    selectedParam: {},
    paramTree: [],
    time: [],
    paramTypes: ['1'],
    paramIds: [],
    params: [],
    showInstructionInfo: false,
    accurateSatelliteTime: false,
    showErrorSatelliteTimeData: false,
  })

  const typeList = [
    {
      name: '星上时间',
      code: '0',
    },
    {
      name: '入库时间',
      code: '1',
    },
  ]

  const queryTypeList = [
    {
      name: '指令日志',
      code: 'showInstructionInfo',
    },
    {
      name: '星上毫秒值',
      code: 'accurateSatelliteTime',
    },
    {
      name: '星时错误数据',
      code: 'showErrorSatelliteTimeData',
    },
  ]

  const showTypes = ref<string[]>([])
  const setQueryType = (type: string) => {
    if (showTypes.value.find((i) => i == type)) {
      showTypes.value = showTypes.value.filter((i) => i != type)
      return
    }
    showTypes.value.push(type)
  }

  /**
   * 校验参数
   */
  const validate = () => {
    if (!form.value.satelliteId) {
      ElMessage.error('请选择卫星')
      return false
    }
    if (!form.value.params.length) {
      ElMessage.error('请选择参数')
      return false
    }
    if (!form.value.time.length) {
      ElMessage.error('请选择查询时间')
      return false
    }
    return true
  }

  onMounted(() => {
    Bus.$on('searchParamsChange', (data: any) => {
      if (typeof data.paramGroup == 'object') {
        if (Array.isArray(data.paramGroup)) {
          form.value.params = data.paramGroup
        } else {
          form.value.params = []
          Object.keys(data.paramGroup).forEach((key) => {
            if (Array.isArray(data.paramGroup[key])) {
              // @ts-ignore
              form.value.params.push(...data.paramGroup[key])
            }
          })
        }
      }

      if (data.paramTypes) {
        form.value.paramTypes = data.paramTypes
      }
      if (data.time) {
        // @ts-ignore
        form.value.time = data.time
      }
      if (data.timeType) {
        form.value.timeType = data.timeType
      }
      if (data.showTypes) {
        showTypes.value = data.showTypes
      }
    })
  })

  return {
    form,
    typeList,
    queryTypeList,
    showTypes,
    setQueryType,
    validate,
  }
}

export const useSelectDialog = (satelliteMultiple: boolean = false) => {
  const AppStore = useAppStore()
  const PQStore = useParamQueryStore()
  /**
   * 星座
   */
  const constellation = ref<{ label: string; key: string }>()
  const satellite = ref<{ label: string; key: string; id: string }>()
  const setConstellation = () => {
    const _constellation = AppStore.satelliteGroupCascader.find((item) => {
      return item.children.find((i) => {
        if (i.id == satelliteId.value) {
          satellite.value = i
          return true
        }
        return false
      })
    })
    if (_constellation) {
      constellation.value = {
        label: _constellation.label,
        key: _constellation.key,
      }
    }
  }

  /**
   * 卫星Id
   */
  const satelliteId = ref<number | string>()
  watch(
    [() => AppStore.satellite?.id, () => AppStore.satelliteGroupCascader],
    () => {
      if (AppStore.satellite?.id) {
        setSatelliteId(AppStore.satellite.id)
      }
    }
  )

  watch([() => AppStore.satellite?.id], () => {
    // @ts-ignore
    satellitePackage.value = { c: [] }
  })

  onMounted(() => {
    if (AppStore.satellite?.id) {
      setSatelliteId(AppStore.satellite.id)
    }
  })

  const setSatelliteId = (id: number | string) => {
    if (!id) {
      satelliteId.value = ''
      searchParamText.value = ''
      // @ts-ignore
      satellitePackage.value = { c: [] }
      satelliteParamList.value = []
      satellite.value = {
        label: '',
        key: '',
        id: '',
      }
      paramCunt.value = 0
      selectedParam.value = {}
      selectedParamTree.value = []
      return
    }
    searchParamText.value = ''
    satelliteId.value = id
    // @ts-ignore
    if (!satelliteMultiple) {
      removeParamAll()
    }
    if (!AppStore.satelliteGroupCascader.length) {
      return
    }
    setConstellation()
  }

  /**
   * 遥测包
   */
  // @ts-ignore
  const satellitePackage = ref<ParamAssignInfo>({ checked: false, c: [] })
  const setSatellitePackage = (pack: ParamAssignInfo) => {
    if (selectedParam.value[pack.v]) {
      const ids = selectedParam.value[pack.v].map((item) => {
        return item.v
      })
      pack.c = pack.c.map((i) => {
        return {
          ...i,
          checked: ids.includes(i.v),
        }
      })
    } else {
      pack.c = pack.c.map((i) => {
        return {
          ...i,
          checked: false,
        }
      })
    }
    satellitePackage.value = pack
  }

  /**
   * 遥测参数是否全选
   */
  const checkedParamsAll = ref<boolean>(false)
  const setCheckedParamsAll = (e: any) => {
    if (e.target.checked) {
      satelliteParamList.value.forEach((item) => {
        // @ts-ignore
        item.checked = true
        selectedParam.value[item.v] = item.c.map((i) => {
          // @ts-ignore
          i.checked = true
          return i
        })
        setSelectedParamsTree(item)
      })
    } else {
      satelliteParamList.value.forEach((item) => {
        // @ts-ignore
        item.checked = false
        selectedParam.value[item.v] = []
        delSelectedParamsTree(item)
      })
      satellitePackage.value.c.forEach((item) => {
        // @ts-ignore
        item.checked = false
      })
    }
  }

  /**
   * 全选参数
   */
  const checkAllParams = (pack: ParamAssignInfo) => {
    // @ts-ignore
    if (pack.checked) {
      selectedParam.value[pack.v] = pack.c.map((item) => {
        return {
          l: item.l,
          k: item.k,
          v: item.v,
          checked: true,
          atv: item.atv,
          satelliteName: satellite.value?.label,
          satelliteId: String(satelliteId.value),
          group: [],
        }
      })
      setSelectedParamsTree(pack)
    } else {
      selectedParam.value[pack.v] = []
      // 删除结构树中多个参数
      delSelectedParamsTree(pack)
    }

    // 设置遥测包
    setSatellitePackage(satellitePackage.value)
  }

  /**
   * 筛选参数
   */
  const searchParamText = ref('')
  const paramList = computed(() => {
    if (!searchParamText.value) {
      return satellitePackage.value.c
    }
    const data = satelliteParamList.value
      .map((pack) => {
        return pack.c
          .filter((item: any) => {
            if (
              item.l.toLowerCase().includes(searchParamText.value.toLowerCase())
            ) {
              item.packId = pack.v
              return true
            }
            return false
          })
          .flat()
      })
      .filter((i) => i.length)
      .flat()
    return data
  })
  // 筛选参数添加到已选参数
  const setSearchParams = (param: Param & { packId?: string }) => {
    const pack = satelliteParamList.value.find((i) => i.v == param.packId)
    if (!param.packId || !pack) {
      return
    }
    if (selectedParam.value[param.packId]) {
      selectedParam.value[param.packId].push(param)
    } else {
      selectedParam.value[param.packId] = [param]
    }
    setSelectedParamTree(param, pack)

    if (selectedParam.value[param.packId].length == pack.c.length) {
      // @ts-ignore
      pack.checked = true
    }
  }
  // 删除已选的筛选参数
  const removeSearchParam = (param: Param & { packId?: string }) => {
    const pack = satelliteParamList.value.find((i) => i.v == param.packId)
    if (!param.packId || !pack) {
      ElMessage.error('参数异常')
      return
    }
    // @ts-ignore
    pack.checked = false
    if (selectedParam.value[param.packId]) {
      selectedParam.value[param.packId] = selectedParam.value[
        param.packId
      ].filter((item) => {
        return item.l != param.l
      })
    }

    delSelectedParamTree(param, pack)
  }

  /**
   * 已选参数
   */
  type Param = {
    l: string
    k: string
    v: string
    atv: number
    packId?: string
    satelliteName?: string
    satelliteId?: string
    constellation?: string
    key?: string
    group?: any[]
  }
  const selectedParam = ref<{ [key: string]: Param[] }>({})
  const selectedParamCunt = computed(() => {
    let count = 0
    for (const key in selectedParam.value) {
      count += selectedParam.value[key].length
    }
    return count
  })
  // 添加已选参数
  const addSelectedParam = (param: Param) => {
    let _param: any = param
    _param = {
      ...param,
      packId: satellitePackage.value.v,
      satelliteName: satellite.value?.label,
      satelliteId: satelliteId.value,
      constellation: constellation.value?.key,
      visible: true,
      color: randomWarmColor(),
    }
    if (selectedParam.value[satellitePackage.value.v]) {
      selectedParam.value[satellitePackage.value.v].push(_param)
    } else {
      selectedParam.value[satellitePackage.value.v] = [_param]
    }
    setSelectedParamTree(_param)

    if (
      selectedParam.value[satellitePackage.value.v].length ==
      satellitePackage.value.c.length
    ) {
      // @ts-ignore
      satellitePackage.value.checked = true
    }
  }
  // 删除已选参数
  const removeSelectedParam = (param: Param) => {
    // @ts-ignore
    satellitePackage.value.checked = false
    if (selectedParam.value[satellitePackage.value.v]) {
      selectedParam.value[satellitePackage.value.v] = selectedParam.value[
        satellitePackage.value.v
      ].filter((item) => {
        return item.l != param.l
      })
    }

    delSelectedParamTree(param)

    // 删除tableData 下所有分组中 对应的参数
    removeTableDataParam(param)

    // 触发图表刷新
    nextTick(() => {
      Bus.$emit('refreshGroupChart')
    })
  }

  const removeTableDataParam = (param: Param) => {
    const removedGroups: string[] = []

    PQStore.tableData = PQStore.tableData.filter((item) => {
      item.tableData = item.tableData.filter((i: any) => {
        return i.v != param.v
      })
      if (!item.tableData.length) {
        removedGroups.push(item.value)
        return false
      }
      return true
    })

    // 如果删除的分组包含当前选中的分组，切换到"全部"分组
    if (removedGroups.includes(PQStore.currentGroup)) {
      PQStore.setCurrentGroup('全部')
    }
  }

  /**
   * 已选参数树形结构
   */
  interface ParamTree {
    key: string
    v: string
    label?: string
    l?: string
    children: Child[]
  }

  interface Child {
    key: string
    label: string
    v?: string
    children: Child[] | Param[]
  }
  const selectedParamTree = ref<ParamTree[]>([])
  const _selectedParamTree = computed(() => {
    if (selectedParamTree.value?.length) {
      if (selectedParamTree.value[0].children) {
        return selectedParamTree.value[0].children[0].children
      }
    }
    return []
  })
  const setSelectedParamTree = (param: Param, p?: ParamAssignInfo) => {
    const _data = {
      ...param,
      key: param.v,
      group: [],
    }

    const Pack = p ? p : satellitePackage.value

    // 星座
    const _constellation = selectedParamTree.value.find(
      (i) => i.v == constellation.value?.key
    )
    // 第一个卫星参数
    if (!_constellation && constellation.value && satellite.value) {
      selectedParamTree.value.push({
        key: constellation.value?.key + 'constellation',
        v: constellation.value?.key,
        label: constellation.value?.label,
        children: [
          {
            key: satellite.value?.key,
            label: satellite.value?.label,
            children: [
              {
                key: Pack.v + 'pack',
                label: Pack.l,
                v: Pack.v,
                children: [_data],
              },
            ],
          },
        ],
      })
      return
    }

    if (!_constellation) {
      return
    }
    const _satellite = _constellation.children.find(
      (i: any) => i.key == satellite.value?.key
    )
    if (_satellite) {
      const findPack = _satellite.children.find((i: any) => {
        if (i.v == Pack.v) {
          i.children.push(_data)
          return true
        }
        return false
      })

      if (!findPack) {
        _satellite.children.push({
          k: Pack.v + 'pack',
          l: Pack.l,
          atv: 0,
          key: Pack.v + 'pack',
          v: Pack.v,
          label: Pack.l,
          children: [_data],
        })
      }
      return
    }
    if (satellite.value) {
      _constellation.children.push({
        key: satellite.value?.key,
        label: satellite.value?.label,
        children: [
          {
            key: Pack.v + 'pack',
            v: Pack.v,
            label: Pack.l,
            children: [_data],
          },
        ],
      })
    }
  }
  // 多选
  const setSelectedParamsTree = (pack: ParamAssignInfo) => {
    const _data = {
      ...pack,
      c: undefined,
      key: pack.v + 'pack',
      label: pack.l,
      children: pack.c.map((i) => {
        return {
          ...i,
          checked: true,
          key: i.v,
        }
      }),
    }

    // 星座
    const _constellation = selectedParamTree.value.find(
      (i) => i.v == constellation.value?.key
    )
    // 第一个卫星参数
    if (!_constellation && constellation.value && satellite.value) {
      selectedParamTree.value.push({
        key: constellation.value?.key + 'constellation',
        v: constellation.value?.key,
        label: constellation.value?.label,
        children: [
          {
            key: satellite.value?.key,
            label: satellite.value?.label,
            children: [_data],
          },
        ],
      })
      return
    }

    if (!_constellation) return
    const _satellite = _constellation.children.find(
      (i: any) => i.key == satellite.value?.key
    )
    if (_satellite) {
      const _pack = _satellite.children.find((i: any) => i.v == pack.v) as Child
      if (_pack) {
        _pack.children = pack.c.map((i: Param) => {
          return {
            ...i,
            checked: true,
            key: i.v,
          }
        })
      } else {
        _satellite.children.push(_data)
      }
      return
    }
    if (satellite.value) {
      _constellation.children.push({
        key: satellite.value?.key,
        label: satellite.value?.label,
        children: [_data],
      })
    }
  }
  // 删除
  const delSelectedParamTree = (param: Param, p?: ParamAssignInfo) => {
    const Pack = p ? p : satellitePackage.value

    // 星座
    const _constellation = selectedParamTree.value.find(
      (i) => i.v == constellation.value?.key
    )
    // 卫星
    const _satellite = _constellation?.children.find(
      (i: any) => i.key == satellite.value?.key
    )
    if (_satellite) {
      const pack = _satellite.children.find((i: any) => {
        if (i.v == Pack.v) {
          return true
        }
        return false
      }) as Child
      if (pack) {
        // @ts-ignore
        pack.children = pack.children.filter((i: any) => i.l != param.l)
        if (!pack.children.length) {
          // @ts-ignore
          _satellite.children = _satellite.children.filter((i: any) => {
            return i.v != pack.v
          })
          if (!_satellite.children.length && _constellation) {
            _constellation.children = _constellation.children.filter(
              (i: any) => {
                return i.key != satellite.value?.key
              }
            )
            if (!_constellation.children.length) {
              selectedParamTree.value = selectedParamTree.value.filter(
                (i: any) => {
                  return i.v != constellation.value?.key
                }
              )
            }
          }
        }
      }
    }
  }
  // 删除多个
  const delSelectedParamsTree = (pack: ParamAssignInfo) => {
    const _constellation = selectedParamTree.value.find(
      (i) => i.v == constellation.value?.key
    )
    if (!_constellation) return
    const _satellite = _constellation.children.find(
      (i: any) => i.key == satellite.value?.key
    )
    if (_satellite) {
      _satellite.children = _satellite.children.filter((i: any) => {
        return i.v != pack.v
      }) as Child[]
      if (!_satellite.children.length) {
        _constellation.children = _constellation.children.filter((i: any) => {
          return i.key != satellite.value?.key
        })
        if (!_constellation.children.length) {
          selectedParamTree.value = selectedParamTree.value.filter((i: any) => {
            return i.v != constellation.value?.key
          })
        }
      }
    }
  }

  function deleteNodesById(treeData: any, targetIds: string[]) {
    // 将目标ID转换为Set以提高查找效率
    const idSet = new Set(Array.isArray(targetIds) ? targetIds : [targetIds])

    let pack: any = {}
    // 用于递归删除节点的辅助函数
    function deleteNodes(nodes: any) {
      if (!Array.isArray(nodes)) return nodes

      // 过滤当前层级的节点
      const filteredNodes = nodes.filter((node) => {
        const shouldKeep = !idSet.has(node.key) && !idSet.has(node.v)

        // 如果节点需要保留且有子节点，递归处理子节点
        if (shouldKeep && node.children) {
          pack = node
          node.children = deleteNodes(node.children)
          // 如果处理后的children为空数组，则也删除该节点
          if (node.children.length === 0) {
            return false
          }
        }

        if (!shouldKeep) {
          delCheckedParam(pack, node)
          resetSelectedParam(pack)
          delGroupItem(node)
        }

        return shouldKeep
      })

      return filteredNodes
    }

    if (!treeData) {
      return []
    }

    // 创建树数据的深拷贝，避免修改原数据
    const newTreeData = JSON.parse(JSON.stringify(treeData))

    // 调用递归函数处理树数据
    return deleteNodes(newTreeData)
  }

  // 删除已选参数
  const delCheckedParam = (pack: ParamAssignInfo, node: Param) => {
    selectedParam.value[pack.v] = selectedParam.value[pack.v].filter((i) => {
      return i.l != node.l
    })
    selectedParam.value = {
      ...selectedParam.value,
    }
  }
  // 重置已选包
  const resetSelectedParam = (pack: ParamAssignInfo) => {
    satelliteParamList.value.forEach((i) => {
      if (i.v == pack.v) {
        // @ts-ignore
        i.checked = false
      }
    })
  }

  // 移除已选参数
  const delSelectedParam = (keys: string[]) => {
    const result = deleteNodesById(selectedParamTree.value, keys)
    selectedParamTree.value = result

    setSatellitePackage(satellitePackage.value)

    if (searchParamText.value) {
      paramList.value.forEach((item) => {
        if (keys.includes(item.v)) {
          // @ts-ignore
          item.checked = false
        }
      })
    }
  }
  // 移除组内所有参数
  const removeParamAll = () => {
    const ids: string[] = []
    Object.keys(selectedParam.value).map((i) => {
      ids.push(...selectedParam.value[i].map((param) => param.v))
    })
    delSelectedParam(ids)

    // 判断是否筛选了参数
    if (searchParamText.value) {
      paramList.value.forEach((item) => {
        // @ts-ignore
        item.checked = false
      })
    }
  }

  /**
   * 获取当前卫星参数
   */
  const satelliteParamList = ref<ParamAssignInfo[]>([])
  const paramCunt = ref(0)
  const getParamAssignInfo = async (info: ParamAssignInfo[]) => {
    if (!info.length) {
      return setTimeout(() => {
        getParamAssignInfo(AppStore.satelliteParamList)
      }, 100)
    }

    // 判断遥测包下是否全选
    info.forEach((item) => {
      if (selectedParam.value[item.v]) {
        if (selectedParam.value[item.v].length == item.c.length) {
          // @ts-ignore
          item.checked = true
        }
      }
    })
    satelliteParamList.value = info.filter((i) => i.c)
    // 默认第一个包
    if (info.length) {
      setSatellitePackage(info[0])
    } else {
      ElMessage.error('未查询到参数')
    }

    paramCunt.value = info.reduce(
      (total, item) => total + (item.c?.length || 0),
      0
    )
  }

  // 分组预览
  const groupingTree = ref<any>([])
  const groupingTreeKeys = ref<any>({})
  // 添加组
  const addGroup = () => {
    const newTree: any = []
    Object.keys(selectedParam.value).forEach((key) => {
      newTree.push(...selectedParam.value[key])
    })
    groupingTree.value.push({
      key: getUUID(),
      label: `默认分组${groupingTree.value.length ? groupingTree.value.length : ''}`,
      children: newTree,
    })

    setSortable()
  }
  // 删除组内成员
  const delGroupItem = (param: Param) => {
    groupingTree.value.forEach((item: any) => {
      item.children = item.children.filter((i: any) => {
        return i.v != param.v
      })
    })
    groupingTree.value = groupingTree.value.filter((item: any) => {
      return item.children.length
    })
  }

  const timer: any = 0
  const setSortable = () => {
    nodeExpand()
  }

  const expandedKeys = ref({})
  const nodeExpand = () => {
    nextTick(() => {
      // @ts-ignore
      document
        .querySelectorAll('.grouping-view ul  li  ul')

        .forEach(function (list, index) {
          // @ts-ignore
          new Sortable(list, {
            group: {
              name: 'level-2',
            },
            handle: '.p-tree-node-leaf',
            animation: 150,
            onEnd: function (evt: any) {
              const deepData = cloneDeep(groupingTree.value)

              const newParentTxt = evt.to.parentNode.ariaLabel
              const fromParentTxt = evt.from.parentNode.ariaLabel
              const target = evt.item as HTMLElement

              const _target = target.querySelector('.label')
              if (_target) {
                // 数据调换
                const newItem = deepData.find(
                  (item: any) => item.label == newParentTxt
                )
                const fromItem = deepData.find(
                  (item: any) => item.label == fromParentTxt
                )
                // @ts-ignore
                const itemKey = _target.getAttribute('nodekey')
                const data = fromItem.children.find(
                  (item: any) => item.v == itemKey
                )

                // 判断数据是否已经存在
                if (
                  newItem.children.find((item: any) => item.v == data.v) &&
                  newItem.key != fromItem.key
                ) {
                  ElMessage.info('已存在相同的参数')
                  const __expandedKeys = cloneDeep(expandedKeys.value)
                  expandedKeys.value = {}
                  nextTick(() => {
                    groupingTree.value = [...deepData]
                    expandedKeys.value = __expandedKeys
                    nodeExpand()
                  })
                  return
                }

                // 上一个元素的id
                const prevTrElem = target.previousElementSibling as HTMLElement
                if (prevTrElem) {
                  if (newItem.key == fromItem.key) {
                    newItem.children = newItem.children.filter((i: any) => {
                      return i.v != data.v
                    })
                  } else {
                    fromItem.children.splice(fromItem.children.indexOf(data), 1)
                  }
                  // @ts-ignore
                  const _prevId = prevTrElem
                    .querySelector('.label')
                    .getAttribute('nodekey')

                  newItem.children.splice(
                    newItem.children.findIndex((i: any) => i.v == _prevId) + 1,
                    0,
                    data
                  )
                } else {
                  if (newItem.key == fromItem.key) {
                    newItem.children = newItem.children.filter((i: any) => {
                      return i.v != data.v
                    })
                  } else {
                    fromItem.children.splice(fromItem.children.indexOf(data), 1)
                  }
                  newItem.children.unshift(data)
                }

                // 树结构
                const __expandedKeys = cloneDeep(expandedKeys.value)
                expandedKeys.value = {}
                nextTick(() => {
                  groupingTree.value = [...deepData]
                  expandedKeys.value = __expandedKeys
                  nodeExpand()
                })
              } else {
                console.log('没有找到')
              }
            },
          })
        })
    })
  }

  /**
   * 卫星 Id变化 获取当前卫星参数
   */
  watch([() => AppStore.satellite?.id], () => {
    if (AppStore.satellite?.id) {
      AppStore.getParamAssignInfo(false, QuerySourceEnum.HISTORY_TELEMETRY)

      getParamAssignInfo(AppStore.satelliteParamList)
    }
  })

  watch([() => AppStore.satelliteParamList], () => {
    if (AppStore.satelliteParamList.length) {
      getParamAssignInfo(AppStore.satelliteParamList)
    }
  })

  watch([() => selectedParamCunt.value], () => {
    if (selectedParamCunt.value == paramCunt.value) {
      checkedParamsAll.value = true
    } else {
      checkedParamsAll.value = false
    }
  })

  /**
   * 卫星个数
   */
  const satelliteCunt = computed(() => {
    return AppStore.satelliteGroupCascader
      .map((item) => {
        return item.children.length
      })
      .reduce((total, item) => total + item, 0)
  })

  // 同步参数配置到树形结构的函数
  const syncParamsToTree = (
    params: { [key: string]: Param[] }, // configChange 传入的参数配置
    satelliteParamList: ParamAssignInfo[], // 卫星参数列表
    constellation: { label: string; key: string }, // 星座信息
    satellite: { label: string; key: string } // 卫星信息
  ) => {
    const selectedParamTree: any[] = []

    // 如果有参数,创建星座节点
    if (Object.keys(params).length > 0) {
      const constellationNode = {
        key: constellation.key + 'constellation',
        v: constellation.key,
        label: constellation.label,
        children: [
          {
            key: satellite.key,
            label: satellite.label,
            children: [] as any[],
          },
        ],
      }

      // 遍历每个遥测包
      Object.entries(params).forEach(([packageId, packageParams]) => {
        // 从 satelliteParamList 中找到对应的包信息
        const packageInfo = satelliteParamList.find((p) => p.v === packageId)

        if (packageInfo) {
          // 创建包节点
          const packageNode = {
            key: packageId + 'pack',
            v: packageId,
            label: packageInfo.l,
            children: packageParams.map((param) => ({
              ...param,
              key: param.v,
              checked: true,
            })),
          }

          // 将包添加到卫星的 children 中
          constellationNode.children[0].children.push(packageNode)
        }
      })

      selectedParamTree.push(constellationNode)
    }

    return selectedParamTree
  }

  // configChange 事件处理函数
  const handleConfigChange = (param: { [key: string]: Param[] }) => {
    // 重置包的选中状态
    satelliteParamList.value = satelliteParamList.value.map((pack) => ({
      ...pack,
      checked: param[pack.v]?.length === pack.c.length,
    }))

    // 更新 selectedParamTree
    selectedParamTree.value = syncParamsToTree(
      param,
      satelliteParamList.value,
      constellation.value!,
      satellite.value!
    )

    // 更新当前包视图
    setSatellitePackage(satellitePackage.value)
    // 重置包绑定对象索引
    nextTick(() => {
      const pack = satelliteParamList.value.find(
        (i) => i.v == satellitePackage.value.v
      )
      if (pack) {
        setSatellitePackage(pack)
      }
    })
  }

  // 更新树形结构中的参数分组
  const updateTreeGroup = (data: Param) => {
    const constellation = selectedParamTree.value.find(
      (i) => i.v == data.constellation
    )

    if (constellation) {
      const satellite = constellation.children.find(
        (i) => i.label == data.satelliteName
      )

      if (satellite) {
        const pack = satellite.children.find((i) => i.v == data.packId) as Child

        if (pack) {
          const param = pack.children.find((i) => i.v == data.v) as Param

          if (param) {
            console.log('更新参数')
            param.group = data.group || []
          }
        }
      }
    }
  }

  onMounted(() => {
    AppStore.getSatelliteGroup()
    AppStore.getParamAssignInfo(false, QuerySourceEnum.HISTORY_TELEMETRY)
    getParamAssignInfo(AppStore.satelliteParamList)
    Bus.$on('configChange', (data: any[]) => {
      if (!Array.isArray(data)) {
        return
      }
      console.log(data, '--data[0][0]--')
      selectedParam.value = {}
      satellitePackage.value.c.forEach((item) => {
        // @ts-ignore
        item.checked = false
      })
      // 星座
      data.forEach((item) => {
        // 卫星
        item.children.forEach((_satellite: any) => {
          const id = _satellite.key.split('@')[1]
          // 遥测包
          _satellite.children.forEach((pack: Child) => {
            if (pack.v) {
              if (satellite.value?.id == id) {
                selectedParam.value[pack.v] = pack.children as Param[]
              }

              if (pack.v == satellitePackage.value.v) {
                const paramIds = pack.children.map((i) => i.v)
                // @ts-ignore
                satellitePackage.value.c =
                  satelliteParamList.value
                    .find((i) => i.v == pack.v)
                    ?.c.map((i) => {
                      // @ts-ignore
                      i.checked = paramIds.includes(i.v)
                      return i
                    }) || []
              }
            }
          })

          if (satellite.value?.id == id) {
            handleConfigChange(selectedParam.value)
          }
        })
      })
    })

    Bus.$on('updateTreeGroup', (data: Param) => {
      updateTreeGroup(data)
    })
  })
  onBeforeUnmount(() => {
    Bus.$off('configChange')
    Bus.$off('updateTreeGroup')
  })

  return {
    setSearchParams,
    satellite,
    satelliteId,
    setSatelliteId,
    satelliteParamList,
    satellitePackage,
    setSatellitePackage,
    selectedParam,
    addSelectedParam,
    removeSelectedParam,
    checkAllParams,
    paramCunt,
    selectedParamCunt,
    satelliteCunt,
    checkedParamsAll,
    setCheckedParamsAll,
    selectedParamTree,
    groupingTree,
    addGroup,
    nodeExpand,
    expandedKeys,
    delSelectedParam,
    removeParamAll,
    searchParamText,
    paramList,
    removeSearchParam,
    _selectedParamTree,
  }
}
