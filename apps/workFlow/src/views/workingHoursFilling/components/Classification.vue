<template>
  <div class="Classification">
    <div class="tool">
      <div class="search-box">
        <Input
          v-model="searchText"
          class="m-2 w-50"
          placeholder="搜索分类名称"
          clearable
          @change="searchEvent"
          @keyup="searchEvent"
        />
        <img src="@/assets/icons/search.svg" alt="" />
      </div>

      <div class="right" v-auto-animate>
        <Button class="add" @click="expandAll">
          <img src="@/assets/icons/展开_收起.svg" alt="" />
          {{ isExpand ? '一键收起' : '一键展开' }}
        </Button>
        <Button
          v-if="checkoutFilling"
          class="add"
          @click="setShowConfigList(true)"
        >
          <img src="@/assets/icons/show.svg" alt="" />
          批量显示
        </Button>

        <Button
          v-if="checkoutFilling"
          class="add"
          @click="setShowConfigList(false)"
        >
          <img src="@/assets/icons/hide.svg" alt="" />
          批量隐藏
        </Button>

        <Button v-if="!checkoutFilling" class="add" @click="addEvent">
          <SvgIcon
            icon-class="add"
            size="14px"
            color="var(--working)"
            class="mr-[8px]"
          />
          创建
        </Button>

        <Switch
          v-model="checkoutFilling"
          class="mx-[12px]"
          inline-prompt
          @change="checkoutHide"
          :width="60"
          style="
            --el-switch-on-color: var(--primary-color);
            --el-switch-off-color: var(--success-color);
          "
          active-text="显隐"
          inactive-text="配置"
        />

        <Button link class="checkout" @click="backWorkingHours">
          返回工时填报
        </Button>
      </div>
    </div>
    <vxe-table
      ref="xTableRef"
      show-overflow
      stripe
      :height="height"
      :loading="loading"
      :data="list"
      border="none"
      align="center"
      :tree-config="{
        children: 'children',
        showLine: true,
      }"
      :row-config="{ keyField: 'id', isCurrent: true, isHover: true }"
      :edit-config="{ trigger: 'click', mode: 'row' }"
      :scroll-y="{ enabled: true }"
    >
      <vxe-column type="checkbox" width="60" v-if="checkoutFilling" />
      <vxe-column field="path" title="序号" tree-node align="left" />
      <vxe-column field="name" title="分类名称" :edit-render="{}">
        <template #edit="{ row }">
          <el-input
            v-if="hideRemove(row)"
            ref="autoFocusRef"
            v-model="row.name"
            autofocus
            @keyup.enter="cloneEdit(row)"
            @blur="saveAddData(row)"
          />
          <div v-else>{{ row.name }}</div>
        </template>
      </vxe-column>
      <vxe-column field="createUser" title="创建人" />
      <vxe-column field="createTime" title="创建时间" />
      <vxe-column title="设置显隐" v-if="checkoutFilling">
        <template #default="{ row }">
          <el-switch
            v-model="row.show"
            size="small"
            @click="setShowConfig(row)"
          />
        </template>
      </vxe-column>
      <vxe-column title="操作" v-if="!checkoutFilling">
        <template #default="{ row }">
          <Button
            type="primary"
            link
            @click="insertEvent(row)"
            style="color: var(--el-color-primary)"
            v-if="row.id && row.level < 3"
          >
            插入
          </Button>
          <el-popconfirm
            v-if="row.id && hideRemove(row)"
            :title="`是否确认删除${row.name}?`"
            @confirm="remove(row)"
            width="200"
          >
            <template #reference>
              <Button
                type="danger"
                style="color: var(--error-color)"
                link
                :loading="row.removeLoading"
              >
                删除
              </Button>
            </template>
          </el-popconfirm>

          <div v-else-if="hideRemove(row)">
            <Button
              type="danger"
              style="color: var(--error-color)"
              @click="remove(row)"
              link
              :loading="row.removeLoading"
            >
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
// api
import Sortable from 'sortablejs'
// vxe插件
import { VXETable, VxeTableInstance } from 'vxe-table'
import XEUtils from 'xe-utils'

import { nextTick, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input, Switch } from '@monorepo/ui'

import {
  showConfig,
  workTypeList,
  workTypeRemove,
  workTypeSave,
  workTypeSwap,
  workTypeUpdate,
} from '@/api/workingHoursFilling/index'
import { WorkTypeList } from '@/api/workingHoursFilling/types'
// store
import { useUserStore, useWorkingHours } from '@/store'

/**
 * 表格数据
 */
const tableData = ref<WorkTypeList[]>([])

/**
 *  过滤
 */
const searchText = ref('')

/**
 * 切换填报
 */
const checkoutFilling = ref(true)

const user = useUserStore()

/**
 * 获取列表
 */
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await workTypeList(checkoutFilling.value)
  setDataLevel(tableData.value, 0)

  tableData.value = res.info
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
}

/**
 * 切换隐藏
 */
const checkoutHide = async () => {
  // checkoutFilling.value = !checkoutFilling.value
  await getList()
  isExpand.value = false
}

/**
 * 是否展示删除
 */
const hideRemove = (row: WorkTypeList): boolean => {
  if (checkoutFilling.value) {
    return false
  }
  if (row.name == '型号项目' && row.level == 1) {
    return false
  }
  return true
}

/**
 * 设置数据层级
 */
const setDataLevel = (data: any[], level: number) => {
  data.forEach((item) => {
    item.level = level
    if (item.children) {
      setDataLevel(item.children, level + 1)
    }
  })
}

/**
 * 表格自使用高度
 */
const height = ref(0)
const getHeight = () => {
  const dialogHeight =
    document.querySelector('.CalendarView-main .setting')?.clientHeight || 0
  if (!dialogHeight) {
    return setTimeout(() => {
      getHeight()
    }, 10)
  }
  height.value = dialogHeight - 110
}

/**
 * 初始化
 */
onMounted(() => {
  getHeight()
  getList()
  rowDrop()
})

const xTableRef = ref<VxeTableInstance>()
const _sortable = ref()

// 刷新结构体
const resetTree = (newArray: string) => {
  list.value = []
  nextTick(() => {
    list.value = JSON.parse(newArray)
  })
}

/**
 * 交换位置
 */
const setWorkTypeSwap = async (currRow: any, nextNode: any) => {
  const query = {
    swapId: currRow.id,
    topId: nextNode.item.id,
  }
  if (nextNode.item.parentId != currRow.parentId) {
    delete query.topId
  }

  try {
    const res = await workTypeSwap(query)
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

/**
 * 拖拽
 */
const rowDrop = () => {
  let xTable: any = xTableRef.value
  if (!xTable) {
    return setTimeout(() => {
      rowDrop()
    }, 10)
  }
  let timer: any = 0

  const dom = xTable.$el.querySelector('.body--wrapper .vxe-table--body tbody')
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
          (row) => row.id === selfRow.id,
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
            (row) => row.id === prevRow.id,
            options
          )
          if (
            XEUtils.findTree(
              selfRow[options.children],
              (row) => prevRow === row,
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

/**
 * 保存数据
 */
const saveAddData = async (row: any, title?: string) => {
  if (!row.name) return
  try {
    const data = {
      id: row.id,
      name: row.name,
      parentId: row.parentId,
    }
    if (String(data.id)) {
      if (
        String(data.id).indexOf('_') > -1 ||
        String(data.id).indexOf('row') > -1
      ) {
        delete data.id
      }
    }
    let res: any = null
    if (data.id) {
      res = await workTypeUpdate(data)
    } else {
      res = await workTypeSave(data)
    }

    if (title && res.success) {
      ElMessage.success(title + '成功')
    } else if (res.success) {
      ElMessage.success('保存成功')
    }
  } catch (error) {
    console.log(error)
  }

  await getList()
}

/**
 * 关闭编辑状态
 */
const cloneEdit = (row: any) => {
  saveAddData(row)
  xTableRef.value?.clearEdit()
}

/**
 * 新增
 */
const autoFocusRef = ref<HTMLElement>()
const addEvent = async () => {
  const data: any = {
    id: null,
    name: '',
    type: '',
    isShow: false,
    parentId: null,
    level: 1,
    date: '',
  }
  list.value.push(data)
  const newArray = list.value.slice(0)
  list.value = []

  xTableRef.value?.clearTreeExpand()
  nextTick(() => {
    list.value = newArray
  })
  setTimeout(() => {
    xTableRef.value?.setEditRow(data, 'name')
    setTimeout(() => {
      autoFocusRef.value?.focus()
    }, 10)
  }, 10)
}

/**
 * 插入数据
 */
const insertEvent = (row: any) => {
  const data = {
    id: null,
    name: '',
    type: '',
    isShow: false,
    level: (row.level || 0) + 1,
    parentId: row.id,
    date: '',
    _id: Date.now(),
  }
  if (!row.children) {
    row.children = [data]
    nextTick(() => {
      xTableRef.value?.setTreeExpand(row, true)
    })
    setTimeout(() => {
      xTableRef.value?.setTreeExpand(row, true)
      xTableRef.value?.setEditRow(data)
    }, 100)
    return
  }
  row.children.push(data)
  xTableRef.value?.setTreeExpand(row, true)
  setTimeout(() => {
    xTableRef.value?.setEditRow(data)
  }, 100)
}

/**
 * 删除
 */
const remove = async (row: WorkTypeList) => {
  if (!row.id || row.id?.indexOf('row') > -1) {
    xTableRef.value?.remove(row)
    getList()
    return
  }
  row.removeLoading = true
  await workTypeRemove(row.id)
  ElMessage.success('删除成功')
  row.removeLoading = false
  getList()
}

/**
 * 过滤
 */
let timer: any = 0
const list = ref<WorkTypeList[]>([])
const searchProps = ['name']
const searchEvent = () => {
  clearTimeout(timer)
  setTimeout(() => {
    const filterVal = XEUtils.toValueString(searchText.value)
      .trim()
      .toLowerCase()

    if (filterVal) {
      const deepSearchValue = (children: WorkTypeList[], tentative: any) => {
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

          let isTest = searchProps.some((key) => {
            return String(item[key]).toLowerCase().indexOf(filterVal) > -1
          })

          if (isTest) {
            tentative.children.push(_tentative)
          }
        }
      }

      const rest: any = []
      for (let i = 0; i < tableData.value.length; i++) {
        const item = tableData.value[i]
        let tentative = { ...item, children: [] }
        let isTest = searchProps.some((key) => {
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
      list.value = tableData.value
    }
  }, 300)
}

/**
 * 批量显示隐藏数据
 */
const setShowConfigList = async (isShow: boolean) => {
  const $table = xTableRef.value
  if ($table) {
    const selectRecords = $table.getCheckboxRecords()
    if (!selectRecords.length) {
      return ElMessage.warning('请先勾选数据')
    }
    await showConfig({
      hide: !isShow,
      idList: selectRecords.map((i) => i.id),
    })
  }

  getList()
}

/**
 * 单条数据显示隐藏
 */
const deepId = (data: any[]): number[] => {
  return data.map((element) => {
    if (element.children?.length) {
      return [element.id, ...deepId(element.children).flat()]
    }
    return element.id
  })
}
const setShowConfig = async (row: any) => {
  const childrenIds: number[] = []

  if (row.children?.length) {
    childrenIds.push(...deepId(row.children).flat())
  }
  const res = await showConfig({
    hide: !row.show,
    idList: [row.id, ...childrenIds],
  })

  if (res.success) {
    ElMessage.success('更新成功')
  }
  getList()
}

const isExpand = ref(false)
const expandAll = () => {
  const $table = xTableRef.value
  if ($table) {
    $table.setAllTreeExpand(!isExpand.value)
    isExpand.value = !isExpand.value
  }
}

const backWorkingHours = () => {
  const workingHours = useWorkingHours()
  workingHours.setIsShowWorkingHours(false)
  workingHours.setIsShowWorkingHours(true)
}
</script>

<style scoped lang="scss">
.tool {
  display: flex;
  align-items: center;
  height: 70px;
  margin-bottom: 20px;

  .right {
    flex: 1;
    margin-right: 0;
    text-align: right;

    .add {
      margin-right: 0;
    }
  }
}

:deep(.vxe-table) {
  .vxe-checkbox--icon {
    color: var(--el-color-primary) !important;
  }
}

.search-box {
  position: relative;
  display: inline-block;
  width: 240px;

  .el-input {
    margin: 0;
    color: #9e9e9e;

    :deep(.el-input__wrapper) {
      padding-right: 25px;
      font-size: 12px;
      border: 0 !important;
      border-bottom: 1px solid #9e9e9e !important;
      border-radius: 0;
      box-shadow: none;
      transition: all 0.3s;

      input {
        height: 38px;
      }
    }

    :deep(.is-focus) {
      border-bottom-color: var(--el-color-primary) !important;
      transition: all 0.3s;
    }
  }

  img {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translateY(-50%);
  }
}

.right {
  margin-right: 20px;

  .add {
    margin-right: 10px;
    font-size: 12px;
    font-weight: 700;
    color: var(--working);
    text-align: center;
    border-color: var(--btn-primary-border);
    font-family: monospace;
  }

  img {
    margin-right: 5px;
  }

  .checkout {
    font-weight: bold;
    font-size: 12px;
    color: var(--working);
  }
}

:deep(.vxe-table--body-wrapper) {
  input {
    text-align: center;
  }

  .el-switch {
    --el-switch-on-color: var(--el-color-primary);
    --el-switch-off-color: #979797;
  }
}

:deep(.vxe-body--row.row--stripe) {
  background-color: var(--fill-base) !important;
}

:deep(.vxe-body--row) {
  background-color: var(--vxe-body-row) !important;
}

:deep(.vxe-header--row) {
  background-color: var(--reply-color);

  th {
    border-top: 1px solid var(--form-border) !important;
  }
}
</style>
