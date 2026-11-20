import {
  ConfigTypeEnum,
  getBudgetConfigListApi,
  removeBudgetConfigApi,
  saveBudgetConfigApi,
  SaveBudgetConfigDTO,
  sortSwapBudgetConfigApi,
} from '@bizOps/api/budgetConfig'
import Sortable from 'sortablejs'
import { VxeTablePropTypes } from 'vxe-table'
import { VXETable, VxeTableInstance } from 'vxe-table'
import XEUtils from 'xe-utils'

import { nextTick, ref, type Ref } from 'vue'

import { ElMessage } from 'element-plus'

export const useBudgetConfigList = (
  budgetTemplateId: Ref<number | string | undefined | null> | any = null
) => {
  const classifyList = ref<any[]>([])
  const xTableRef = ref<VxeTableInstance>()

  const getBudgetTemplateId = () => {
    if (
      typeof budgetTemplateId === 'object' &&
      budgetTemplateId !== null &&
      'value' in budgetTemplateId
    ) {
      return budgetTemplateId.value
    }
    return budgetTemplateId
  }

  const treeConfig = ref<VxeTablePropTypes.TreeConfig>({
    transform: true,
    rowField: 'id',
    parentField: 'parentId',
    showLine: true,
  })

  const rowConfig = ref<VxeTablePropTypes.RowConfig>({
    useKey: true,
  })

  /**
   * 保存数据
   */
  const saveAddData = async (row: any, title?: string) => {
    const templateId = getBudgetTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      ElMessage.warning('请先选择预算模板')
      await getList()
      return
    }
    if (
      !row.name ||
      row.name.trim().length > 20 ||
      row.name.trim().length < 2
    ) {
      ElMessage.error('配置名称长度为2-20')
      await getList()
      return
    }
    try {
      const data: SaveBudgetConfigDTO = {
        id: row.id,
        name: row.name,
        level: row.level || 1,
        budgetTemplateId: row.budgetTemplateId || templateId,
        configType: row.configType || ConfigTypeEnum.NORMAL,
        code: (row.code || '').trim() || undefined,
        allowDetail: row.allowDetail ? 1 : 0,
        matchAlias: (row.matchAlias || '').trim() || undefined,
      }
      if (row.parentId) {
        data.parentId = row.parentId
      }
      if (String(data.id)) {
        if (
          String(data.id).indexOf('_') > -1 ||
          String(data.id).indexOf('row') > -1
        ) {
          delete data.id
        }
      }
      const res: any = await saveBudgetConfigApi(data)

      if (res.status) {
        let successTitle = ''
        if (row.id) {
          if (String(row.id).includes('row')) {
            successTitle = '新增成功'
          } else {
            successTitle = '更新成功'
          }
        } else {
          successTitle = '新增成功'
        }
        ElMessage.success(successTitle)
      }
    } catch (error) {
      console.log(error)
    } finally {
      await getList()
    }
  }

  /**
   * 关闭编辑状态
   */
  const cloneEdit = (row: any) => {
    saveAddData(row)
    xTableRef.value?.clearEdit()
  }

  /**
   * 删除
   */
  const remove = async (row: any) => {
    if (!row.id || row.id?.indexOf('row') > -1) {
      xTableRef.value?.remove(row)
      getList()
      return
    }
    row.removeLoading = true
    const res = await removeBudgetConfigApi(String(row.id))
    if (res.status) {
      ElMessage.success('删除成功')
    }
    row.removeLoading = false
    getList()
  }

  /**
   * 新增
   */
  const autoFocusRef = ref<HTMLElement>()
  const addEvent = async () => {
    const templateId = getBudgetTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      ElMessage.warning('请先选择预算模板')
      return
    }
    const data: any = {
      id: null,
      name: '',
      configType: ConfigTypeEnum.NORMAL,
      budgetTemplateId: templateId,
      isShow: false,
      parentId: null,
      level: 1,
      date: '',
    }
    classifyList.value.push(data)
    const newArray = classifyList.value.slice(0)
    classifyList.value = []

    xTableRef.value?.clearTreeExpand()
    nextTick(() => {
      classifyList.value = newArray
    })
    setTimeout(() => {
      xTableRef.value?.setEditRow(data, 'name')
      setTimeout(() => {
        autoFocusRef.value?.focus()
      }, 10)
    }, 10)
  }

  /**
   * 设置数据层级
   */
  const setDataParentId = (data: any[], parentId: string | null) => {
    data.forEach((item) => {
      item.parentId = parentId
      if (item.children) {
        setDataParentId(item.children, item.id)
      }
    })
  }

  /**
   * 获取列表
   */
  const loading = ref(false)
  const getList = async () => {
    const templateId = getBudgetTemplateId()
    if (templateId === undefined || templateId === null || templateId === '') {
      classifyList.value = []
      list.value = []
      return
    }
    loading.value = true
    try {
      const res = await getBudgetConfigListApi({
        budgetTemplateId: templateId,
      })
      setDataParentId(res.info || [], null)

      classifyList.value = res.info || []
      searchEvent()
      if (!res.info) {
        loading.value = false
        searchEvent()
        return
      }
      setTimeout(() => {
        searchEvent()
        loading.value = false
      }, 300)
    } catch (error) {
      loading.value = false
      console.error('获取列表失败:', error)
    }
  }

  /**
   * 过滤
   */
  const timer: any = 0
  const searchText = ref('')
  const list = ref<any[]>([])
  const searchProps = ['name']
  const searchEvent = () => {
    clearTimeout(timer)
    setTimeout(() => {
      const filterVal = XEUtils.toValueString(searchText.value)
        .trim()
        .toLowerCase()

      if (filterVal) {
        const deepSearchValue = (children: any[], tentative: any) => {
          for (let i = 0; i < children.length; i++) {
            const item = children[i]
            const _tentative = { ...item, children: [] }
            if (Array.isArray(item.children) && item.children.length) {
              deepSearchValue(item.children, _tentative)

              if (_tentative.children.length) {
                tentative.children.push(_tentative)
                continue
              }
            }

            const isTest = searchProps.some((key) => {
              return String(item[key]).toLowerCase().indexOf(filterVal) > -1
            })

            if (isTest) {
              tentative.children.push(_tentative)
            }
          }
        }

        const rest: any = []
        for (let i = 0; i < classifyList.value.length; i++) {
          const item = classifyList.value[i]
          const tentative = { ...item, children: [] }
          const isTest = searchProps.some((key) => {
            return String(item[key]).toLowerCase().indexOf(filterVal) > -1
          })

          if (Array.isArray(item.children) && item.children.length) {
            deepSearchValue(item.children, tentative)
            if (tentative.children.length) {
              rest.push(tentative)
              continue
            }
          }

          if (isTest) {
            rest.push(tentative)
          }
        }

        list.value = rest

        // 搜索之后默认展开所有子节点
        nextTick(() => {
          const $table = xTableRef.value
          if ($table) {
            $table.setAllTreeExpand(true)
          }
        })
      } else {
        list.value = classifyList.value
      }
    }, 300)
  }

  /**
   * 交换位置
   */
  const setWorkTypeSwap = async (currRow: any, nextNode: any) => {
    const query: {
      swapId: string
      topId?: string
    } = {
      swapId: String(currRow.id),
    }
    if (nextNode.item.id) {
      query.topId = String(nextNode.item.id)
    }
    if (nextNode.item.parentId != currRow.parentId) {
      delete query.topId
    }

    try {
      const res = await sortSwapBudgetConfigApi(query.swapId, query.topId)
      if (res.status) {
        ElMessage.success('更改成功')
        getList()
      } else {
        ElMessage.warning('更改失败')
        return res.info
      }
    } catch (error) {
      return '交换失败'
    }
  }

  // 刷新结构体
  const resetTree = (newArray: string) => {
    list.value = []
    nextTick(() => {
      list.value = JSON.parse(newArray)
    })
  }

  /**
   * 拖拽
   */
  const _sortable = ref()
  const rowDrop = () => {
    const xTable: any = xTableRef.value
    if (!xTable) {
      return setTimeout(() => {
        rowDrop()
      }, 10)
    }
    const timer: any = 0

    const dom = xTable.$el.querySelector(
      '.body--wrapper .vxe-table--body tbody'
    )
    if (!dom) {
      return setTimeout(() => {
        rowDrop()
      }, 10)
    }
    _sortable.value = Sortable.create(dom, {
      handle: '.vxe-body--row',
      fallbackOnBody: false,
      animation: 200,
      onEnd: (sortableEvent: any) => {
        clearTimeout(timer)
        setTimeout(async () => {
          const newArray = JSON.stringify(list.value)
          const targetTrElem = sortableEvent.item
          const oldIndex = sortableEvent.oldIndex as number
          const options = { children: 'children' }
          const wrapperElem = targetTrElem.parentNode as HTMLElement
          const prevTrElem = targetTrElem.previousElementSibling as HTMLElement
          const tableTreeData = list.value as any[]
          const targetRowNode = xTable.getRowNode(targetTrElem)
          if (!targetRowNode) {
            return
          }
          const selfRow = targetRowNode.item
          const selfNode = XEUtils.findTree(
            tableTreeData,
            (row) => {
              return row.id == selfRow.id
            },
            options
          )

          // 子节点不可移动到顶层
          if (selfRow.level > 1 && !prevTrElem) {
            resetTree(newArray)
            ElMessage.warning('移动不可改变层级')
            return
          }
          if (prevTrElem) {
            // 移动到节点
            const prevRowNode = xTable.getRowNode(prevTrElem)
            if (!prevRowNode) {
              return
            }
            const prevRow = prevRowNode.item
            const prevNode = XEUtils.findTree(
              tableTreeData,
              (row) => row.id == prevRow.id,
              options
            )
            if (
              XEUtils.findTree(
                selfRow[options.children],
                (row: any) => prevRow.id == row.id,
                options
              )
            ) {
              // 错误的移动
              const oldTrElem = wrapperElem.children[oldIndex]
              wrapperElem.insertBefore(targetTrElem, oldTrElem)
              resetTree(newArray)
              ElMessage.warning('移动不可改变层级')
              return VXETable.modal.message({
                content: '不允许自己给自己拖动！',
                status: 'error',
              })
            }
            const currRow = selfNode.items.splice(selfNode.index, 1)[0]
            if (xTable.isTreeExpandByRow(prevRow)) {
              // 当前节点展开且数据为空同级别
              if (!prevRow.children.length && prevRow.level == selfRow.level) {
                // 移动到节点下方
                prevNode.items.splice(
                  prevNode.index + (selfNode.index < prevNode.index ? 0 : 1),
                  0,
                  currRow
                )
              } else if (selfRow.level != prevRow.level + 1) {
                resetTree(newArray)
                ElMessage.warning('移动不可改变层级')
                return
              } else {
                // 移动到当前的子节点
                prevRow[options.children].splice(0, 0, currRow)
                if (currRow.parentId != prevRow.id) {
                  currRow.parentId = prevRow.id
                  saveAddData({ ...currRow, parentId: prevRow.id }, '更新')
                } else {
                  const res = await setWorkTypeSwap(currRow, prevRowNode)
                  if (res) {
                    resetTree(newArray)
                    return
                  }
                }
              }
            } else {
              if (selfRow.level != prevRow.level) {
                resetTree(newArray)
                ElMessage.warning('移动不可改变层级')
                return
              }
              // 移动到相邻节点
              prevNode.items.splice(
                prevNode.index + (selfNode.index < prevNode.index ? 0 : 1),
                0,
                currRow
              )

              if (currRow.parentId != prevRow.parentId) {
                currRow.parentId = prevRow.parentId
                saveAddData({ ...currRow, parentId: prevRow.parentId }, '更新')
              } else {
                const res = await setWorkTypeSwap(currRow, prevRowNode)
                if (res) {
                  resetTree(newArray)
                  return
                }
              }
            }

            xTableRef.value?.setTreeExpand(currRow, false)
          } else {
            // 移动到第一行
            const currRow = selfNode.items.splice(selfNode.index, 1)[0]
            tableTreeData.unshift(currRow)
            xTableRef.value?.setTreeExpand(currRow, false)
            //
            const res = await setWorkTypeSwap(currRow, { item: { id: null } })
            if (res) {
              resetTree(newArray)
              return
            }
          }

          // 如果变动了树层级，需要刷新数据
          list.value = [...tableTreeData]
        }, 10)
      },
    })
  }

  return {
    classifyList,
    treeConfig,
    rowConfig,
    xTableRef,
    cloneEdit,
    saveAddData,
    remove,
    addEvent,
    searchText,
    searchEvent,
    loading,
    list,
    getList,
    autoFocusRef,
    rowDrop,
  }
}
