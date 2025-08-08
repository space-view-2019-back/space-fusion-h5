<template>
  <Dialog
    v-model:visible="visible"
    modal
    :showHeader="false"
    contentClass="upload-dialog"
    class="param-select-dialog"
    :dismissableMask="true"
    width="80%"
  >
    <div class="param-select flex">
      <!-- 配置列表 -->
      <div class="config-list mr-[8px] flex w-[312px] flex-col pr-[8px]">
        <div
          class="flex h-[40px] items-center justify-between leading-[40px] select-none"
        >
          <div class="">配置内容</div>
          <div class="cunt text-[#8E8E8E]" v-if="PQStore.currentConfig">
            <span>{{ PQStore.currentConfig.authName }}</span>
          </div>
        </div>
        <div class="filter-satellite relative mb-[8px]">
          <Input
            class="mt-0.5 !w-full"
            v-model="searchText"
            :prefix-icon="Search"
            placeholder="请输入指令名称"
          />
          <span class="search-icon absolute">
            <svg-icon
              class="top-1 left-1"
              icon-class="search-3"
              size="20px"
              color="#e7eff9"
            />
          </span>
        </div>
        <vxe-table
          :data="PQStore.configList"
          border="none"
          height="300"
          align="center"
          class="flex-1"
          :scroll-y="{ enabled: true, gt: 0 }"
          :row-class-name="rowInstructClassName"
          @cell-click="instructRowClick"
          :row-config="{ height: 40 }"
        >
          <vxe-column field="groupName" title="分系统" show-overflow>
            <template #default="{ row }">
              <div>
                <CustomTag :value="row.groupName" severity="success" />
              </div>
            </template>
          </vxe-column>
          <vxe-column field="authName" title="配置名称" show-overflow />
          <vxe-column field="createAt" title="配置人" show-overflow>
            <template #default="{ row }">
              <div>
                <CustomTag :value="row.createAt" severity="success" />
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <!-- 遥测参数 -->
      <div class="realTimeTelemetry-param w-[400px]">
        <div class="constellation-satellite-title flex items-center">
          <!-- <Checkbox
            v-model="checkedParamsAll"
            :binary="true"
            :indeterminate="Boolean(selectedParamCunt) && !checkedParamsAll"
            @change="setCheckedParamsAll"
          /> -->
          <div class="satellite-name flex-1">遥测参数</div>
          <div class="length">
            <span>{{ selectedParamCunt }}</span>
            <span>/</span>
            <span>{{ paramCunt }}</span>
          </div>
        </div>
        <div class="filter-satellite relative">
          <Input
            v-model="searchParamText"
            id="username"
            autocomplete="off"
            placeholder="请输入参数代号/名称"
          />
          <span class="search-icon absolute">
            <svg-icon
              class="top-1 left-1"
              icon-class="search-3"
              size="20px"
              color="#ffff"
            />
          </span>
        </div>
        <div class="satellite-param-list flex">
          <!-- 遥测包 -->
          <div class="project-list">
            <div class="max-h-[300px] max-w-[150px] overflow-y-auto">
              <div
                v-for="item in satelliteParamList"
                :key="item.v"
                class="flex items-center"
              >
                <Checkbox
                  v-model="item.checked"
                  :binary="true"
                  :inputId="item.v"
                  @change="changePack(item)"
                  :indeterminate="
                    Boolean(
                      selectedParam[item.v] &&
                        selectedParam[item.v].length &&
                        !item.checked
                    )
                  "
                />
                <div
                  class="max-w-[110px] cursor-pointer overflow-hidden text-xs text-ellipsis whitespace-nowrap"
                  :class="{ 'text-blue-500': currentPack == item.v }"
                  @click.stop="changeItems(item)"
                  @mouseover="
                    Bus.$emit('exceed-tooltip', {
                      e: $event,
                      text: item.l,
                      fontSize: 12,
                    })
                  "
                  @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                >
                  {{ item.l }}
                </div>
              </div>
            </div>
          </div>
          <div class="param-list flex-1">
            <div class="herder h-[36px]">
              <div
                class="flex h-[36px] items-center border-b-[1px] border-[#565656]"
              >
                <div class="code ml-[8px] flex items-center">
                  <label for="ingredient1" class="ml-[20px]">参数代号</label>
                </div>
                <div class="code-name ml-[6px] flex-1 text-left">参数名称</div>
              </div>
            </div>
            <ListBox
              :options="paramList"
              optionLabel="name"
              style="height: 300px"
              listStyle="max-height: 400px"
              :virtualScrollerOptions="{ itemSize: 38 }"
            >
              <template #option="slotProps">
                <div class="param flex items-center">
                  <div class="flex w-full flex-1 items-center">
                    <Checkbox
                      v-model="slotProps.option.checked"
                      :binary="true"
                      :inputId="slotProps.option.l"
                      @change="changeParams(slotProps.option)"
                      style="flex: 1"
                    >
                      <div class="ml-2 flex flex-1">
                        <div
                          class="code cursor-pointer text-xs"
                          @mouseover="
                            Bus.$emit('exceed-tooltip', {
                              e: $event,
                              text: slotProps.option.l.split('_')[0],
                              fontSize: 12,
                            })
                          "
                          @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                        >
                          {{ slotProps.option.l.split('_')[0] }}
                        </div>
                        <div
                          class="name flex-1 cursor-pointer text-xs"
                          @mouseover="
                            Bus.$emit('exceed-tooltip', {
                              e: $event,
                              text: slotProps.option.l.split('_')[1],
                              fontSize: 12,
                            })
                          "
                          @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                        >
                          {{ slotProps.option.l.split('_')[1] }}
                        </div>
                      </div>
                    </Checkbox>
                  </div>
                </div>
              </template>
            </ListBox>
          </div>
        </div>
      </div>
      <!-- 已选参数 -->
      <div class="checked-param w-[428px]">
        <div class="header flex w-full items-center">
          <div class="label flex-1">已选参数</div>
          <div class="cunt">
            <span>{{ selectedKeys.length }}</span>
            <span>/</span>
            <span>{{ selectedParamCunt }}</span>
          </div>
        </div>

        <div class="param-list tree flex w-full">
          <Tree
            style="min-width: 200px; width: 100%"
            :data="_selectedParamTree"
            show-checkbox
            @check="checkNode"
            :default-expand-all="true"
          >
            <template #default="row">
              <div class="children-node flex w-full items-center">
                <div class="mr-[10px] flex flex-1 items-center">
                  <div
                    class="checked-param-label label w-[200px] overflow-hidden text-xs text-ellipsis whitespace-nowrap"
                    :class="{ 'node-label': row.data.l }"
                    @mouseover="
                      Bus.$emit('exceed-tooltip', {
                        e: $event,
                        text: row.data.label || row.data.l,
                        fontSize: 12,
                      })
                    "
                    @mouseleave="Bus.$emit('exceed-tooltip-leave')"
                  >
                    {{ row.data.label || row.data.l }}
                  </div>
                </div>
                <div v-if="row.data.p" @click.stop class="w-[130px]">
                  <AddMultiSelect
                    :optionList="groupOptions"
                    v-model="row.data.group"
                    @change="changeGroup($event, row)"
                  />
                </div>
              </div>
            </template>
          </Tree>
        </div>

        <div class="footer">
          <div class="export-btn text-right">
            <Button size="small" @click="_removeParamAll">清空</Button>
            <Button size="small" @click="removeParam">移除</Button>
          </div>
        </div>
      </div>
      <!-- 分组预览 -->
      <div class="grouping-view !min-w-[320px] flex-1">
        <div class="header flex w-full items-center justify-between">
          <div class="label flex-1">分组预览</div>

          <div>
            <Button size="small" @click="addGroup">添加分组</Button>
          </div>
        </div>
        <div class="tree overflow-hidden">
          <Tree
            :data="groupTree"
            class="w-full md:w-[30rem]"
            id="groupingTree"
            default-expand-all
            @node-drag-enter="nodeDragEnter"
            :props="{
              label: 'l',
              value: 'v',
              children: 'children',
            }"
            @node-expand="nodeExpand"
          >
            <template #default="row">
              <div>
                <div
                  v-if="
                    !row.data.p && row.data.children && row.data.children.length
                  "
                  @dblclick.stop
                >
                  <EditableText
                    :isTextarea="false"
                    v-model="row.data.l"
                    :id="row.data.v"
                    field="l"
                    class="mr-auto ml-1 w-full"
                    @save="saveGroupName($event, row.data)"
                    @click.stop
                  >
                    <template #default="{ text }">
                      <div
                        class="overflow-hidden text-sm tracking-wider text-ellipsis whitespace-nowrap"
                      >
                        {{ text }}
                      </div>
                    </template>
                  </EditableText>
                </div>

                <div v-else class="label">
                  {{ row.data.label || row.data.l }}
                </div>
              </div>
            </template>
          </Tree>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { Calendar, Search } from '@element-plus/icons-vue'
import ListBox from 'primevue/listbox'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  Cascader,
  Checkbox,
  Dialog,
  EditableText,
  Input,
  Select,
  SelectOption,
  Tree,
} from '@monorepo/ui'

import AddMultiSelect from '@/components/CustomForm/AddMultiSelect.vue'
import FormTree from '@/components/CustomForm/FormTree.vue'
import CustomTag from '@/components/CustomTag.vue'

import { queryAuthRangeList } from '@/api/data-query'
import { authQueryListApi } from '@/api/sat-basic/authRange'
import { ParamAssignInfo } from '@/api/sat-basic/constellation'
import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'
import { randomWarmColor } from '@/utils/globalFunction'

import { resetSelectedKeyStatus } from '../fun/index'
import { useConfigList } from '../hooks/configList'
import { useSelectDialog } from '../hooks/search'

const visible = ref(false)
const app = useAppStore()
const PQStore = useParamQueryStore()

const {
  satellite,
  satelliteId,
  setSatelliteId,
  satelliteParamList,
  setSatellitePackage,
  paramList,
  selectedParam,
  addSelectedParam,
  removeSelectedParam,
  checkAllParams,
  paramCunt,
  selectedParamCunt,
  setSearchParams,
  checkedParamsAll,
  setCheckedParamsAll,
  _selectedParamTree,
  selectedParamTree,
  delSelectedParam,
  removeParamAll,
  searchParamText,
  removeSearchParam,
  satellitePackage,
  expandedKeys,
  nodeExpand,
} = useSelectDialog()

const groupOptions = ref<{ id: number; label: string }[]>([])

type GroupOption = {
  id: number
  label: string
}
const setGroupOptions = () => {
  const options: GroupOption[] = []

  const deepParm = (data: any): any => {
    if (!Array.isArray(data)) {
      return []
    }

    return data.map((item: any) => {
      if (item.children) {
        // @ts-ignore
        return deepParm(item.children)
      } else if (item.group) {
        options.push(...item.group)
      }
    })
  }
  deepParm(_selectedParamTree.value)

  // @ts-ignore
  groupOptions.value = options.filter(
    (value: any, index: number, self: any) =>
      index ===
      self.findIndex((t: any) => t.id === value.id && t.label === value.label)
  )
}
// 更改分组
const changeGroup = (option: any, row: any) => {
  console.log(option, row, ' --changeGroup-- ')

  // 设置分组多选参数
  setGroupOptions()

  // 如果没有数据分组，择默认赋全部分组
  if (!PQStore.tableData.length) {
    initTableData()
  }

  // 更新Store上的数据
  updateTableData(option, row)
}

// 更新Store上的数据
const updateTableData = (option: any, row: any) => {
  if (option.checked) {
    addParamToGroup(option, row)
    return
  }

  deleteGroupParam(option, row)
}

// 添加参数到分组
const addParamToGroup = (option: any, row: any) => {
  const group = PQStore.tableData.find(
    (item) => item.value == option.Option.label
  )
  // 判断是否是已有分组
  if (group) {
    group.tableData.push({ ...row.node.data })
  } else {
    PQStore.tableData.push({
      label: option.Option.label,
      value: option.Option.label,
      tableData: [{ ...row.node.data }],
    })
  }
}

// 删除 分组中 单个参数
const deleteGroupParam = (option: string, row: any) => {
  const group = PQStore.tableData.find(
    // @ts-ignore
    (item) => item.value == option.Option.label
  )
  // 删除参数
  if (group) {
    group.tableData = group.tableData.filter((item: any) => {
      return item.v !== row.data.v
    })
  }

  // 删除分组
  if (group && group.tableData.length === 0) {
    PQStore.tableData = PQStore.tableData.filter((item: any) => {
      return item.value !== group.value
    })
  }
}

// 初始化Store表格数据
const initTableData = () => {
  const tableData: any = []

  const deepParm = (data: any): any => {
    if (!Array.isArray(data)) {
      return []
    }

    return data.map((item: any) => {
      if (item.children) {
        // @ts-ignore
        return deepParm(item.children)
      } else {
        item.color = randomWarmColor()
        item.visible = true
        tableData.push(item)
      }
    })
  }
  deepParm(_selectedParamTree.value)
  PQStore.tableData = [
    {
      label: '全部',
      value: '全部',
      tableData: tableData,
    },
  ]
}

const selectedKey = ref<any>({})
// 设置选中状态
const setCheckedParamsStatus = () => {
  const setSelectedKeyStatus = resetSelectedKeyStatus()
  const newKey = setSelectedKeyStatus(
    // @ts-ignore
    _selectedParamTree.value,
    selectedKey.value
  )
  selectedKey.value = newKey
}

const checkNode = (row: any) => {
  selectedKey.value[row.v] = row.checked
}

watch(
  [() => _selectedParamTree.value],
  () => {
    if (!_selectedParamTree.value) {
      return
    }
    // 设置选中状态
    setCheckedParamsStatus()

    // 设置分组多选参数
    setGroupOptions()

    const tableData: any = []
    const deepParm = (data: any): any => {
      if (!Array.isArray(data)) {
        return []
      }

      return data.map((item: any) => {
        if (item.children) {
          // @ts-ignore
          return deepParm(item.children)
        } else {
          tableData.push({ ...item, color: randomWarmColor() })
        }
      })
    }
    deepParm(_selectedParamTree.value)
    PQStore.tableData.find((item) => {
      if (item.value == '全部') {
        item.tableData = tableData
      }
    })
    // 如果没有数据分组，择默认赋全部分组
    if (!PQStore.tableData.length) {
      initTableData()
    }

    console.log(PQStore.tableData, 'PQStore.tableData ----------')
  },
  {
    immediate: true,
    deep: true,
  }
)

const selectedKeys = ref<string[]>([])

watch([() => visible.value], () => {
  if (!visible.value) {
    Bus.$emit('closeDataQueryParamSelectDialog', {
      satelliteId: satelliteId.value,
      selectedParam: selectedParam.value,
      selectedParamTree: selectedParamTree.value,
    })
  }
})

// 配置列表
const {
  configData,
  rowInstructClassName,
  radioInstructChangeEvent,
  instructRowClick,
  radioMap,
  searchText,
  getAuthQueryList,
} = useConfigList()

const groupTree = ref()

const addGroup = () => {
  const params: any = []
  Object.keys(selectedParam.value).forEach((key) => {
    params.push(...selectedParam.value[key])
  })

  _selectedParamTree.value.forEach((item: any) => {
    if (item.children) {
      item.children.forEach((i: any) => {
        if (i.group) {
          i.group.push({
            id: `新分组${PQStore.tableData.length}`,
            label: `新分组${PQStore.tableData.length}`,
          })
        }
      })
    }
  })

  PQStore.tableData.push({
    label: `新分组${PQStore.tableData.length}`,
    value: `新分组${PQStore.tableData.length}`,
    tableData: params,
  })

  nextTick(() => {
    setGroupOptions()
  })
}

const saveGroupName = (newText: any, node: any) => {
  const index = PQStore.tableData.findIndex((item) => item.label == node.label)
  if (index) {
    PQStore.tableData.splice(index, 1, {
      ...PQStore.tableData[index],
      label: newText,
    })
  }
}

const nodeDragEnter = (node: any, target: any) => {
  console.log(node, target, '--nodeDragEnter node---')
}

watch(
  [() => PQStore.tableData],
  () => {
    if (PQStore.tableData.length) {
      groupTree.value = PQStore.tableData
        .map((item) => {
          return {
            label: item.label,
            key: item.value,
            l: item.label,
            v: item.value,
            children: item.tableData,
          }
        })
        .filter((i) => i.label != '全部')
    }
  },
  {
    immediate: true,
    deep: true,
  }
)

// 遥测包
const selectedPack = ref()
const _selectedPack = ref()
watch([() => satellitePackage.value], () => {
  if (satellitePackage.value.v) {
    selectedPack.value = satellitePackage.value
    _selectedPack.value = satellitePackage.value
  }
})

const handleSelectedItem = (item: any) => {
  if (item.value) {
    _selectedPack.value = item.value
  } else if (!selectedPack.value) {
    nextTick(() => {
      selectedPack.value = _selectedPack.value
    })
  }
}

const currentPack = ref('')
const changeItems = (e: ParamAssignInfo) => {
  currentPack.value = e.v
  setSatellitePackage(e)
}

const changePack = (e: ParamAssignInfo) => {
  console.log(e, ' --e   ParamAssignInfo  -- ')

  checkAllParams({
    ...e.data,
    ...e,
  })
  // @ts-ignore
  if (!e.checked) {
    e.data.c.forEach((item: any) => {
      delete selectedKey.value[item.v]
    })
    delete selectedKey.value[`${e.v}pack`]
  }
}

const changeParams = (e: {
  l: string
  v: string
  k: string
  atv: number
  checked: boolean
}) => {
  if (!e.checked) {
    delete selectedKey.value[e.v]
  }

  // 设置已选参数状态
  nextTick(() => {
    const keys = Object.keys(selectedKey.value)
    const packs = keys.filter((i) => i.includes('pack'))
    packs.forEach((key) => {
      const packKey = key.split('pack')[0]
      const cID = selectedParam.value[packKey].map((i) => i.v)

      let partialChecked = false
      const checkedAll = cID.every((key) => {
        if (!selectedKey.value[key]) {
          return false
        }
        partialChecked = true
        return selectedKey.value[key].checked
      })
      if (checkedAll) {
        selectedKey.value[key].partialChecked = false
        selectedKey.value[key].checked = true
      }
      if (!checkedAll && partialChecked) {
        selectedKey.value[key].partialChecked = true
        selectedKey.value[key].checked = false
      }
      if (!checkedAll && !partialChecked) {
        selectedKey.value[key].partialChecked = false
        selectedKey.value[key].checked = false
      }
    })
  })
  if (searchParamText.value) {
    if (e.checked) {
      setSearchParams(e)
    } else {
      removeSearchParam(e)
    }
    return
  }

  if (e.checked) {
    addSelectedParam(e)
  } else {
    removeSelectedParam(e)
  }
}

const satelliteKey = ref()
// 已选参数
const setSatellite = (data: { id: string }) => {
  setSatelliteId(data.id)
}

watch(
  [() => selectedKey.value, () => _selectedParamTree.value],
  () => {
    selectedKeys.value = []
    Object.keys(selectedKey.value).forEach((key) => {
      if (/^\d+$/.test(key)) {
        selectedKeys.value.push(key)
      }
    })
  },
  {
    deep: true,
  }
)

const removeTableDataParam = (key: string[]) => {
  PQStore.tableData = PQStore.tableData.filter((item) => {
    item.tableData = item.tableData.filter((i: any) => {
      return !key.includes(i.v)
    })
    if (!item.tableData.length) {
      return false
    }
    return true
  })
}

const removeParam = () => {
  // 删除tableData 下所有分组中 对应的参数
  removeTableDataParam(selectedKeys.value)

  delSelectedParam(selectedKeys.value)
  nextTick(() => {
    const _selectedKeys = Object.keys(selectedKey.value)
    _selectedKeys.forEach((key) => {
      if (selectedKey.value[key]) {
        delete selectedKey.value[key]
        selectedKeys.value = []
      }
    })
  })
}
const _removeParamAll = () => {
  let ids: string[] = []
  Object.keys(selectedParam.value).forEach((key) => {
    ids = [...ids, ...selectedParam.value[key].map((i: any) => i.v)]
  })

  removeTableDataParam(ids)
  delSelectedParam(ids)
  nextTick(() => {
    const _selectedKeys = Object.keys(selectedKey.value)
    _selectedKeys.forEach((key) => {
      if (selectedKey.value[key]) {
        delete selectedKey.value[key]
        selectedKeys.value = []
      }
    })
  })
}

onMounted(() => {
  Bus.$on('configChange', () => {
    nextTick(() => {
      Bus.$emit('closeDataQueryParamSelectDialog', {
        satelliteId: satelliteId.value,
        selectedParam: selectedParam.value,
        selectedParamTree: selectedParamTree.value,
      })
    })
  })

  Bus.$on('updateTreeGroup', () => {
    nextTick(() => {
      Bus.$emit('closeDataQueryParamSelectDialog', {
        satelliteId: satelliteId.value,
        selectedParam: selectedParam.value,
        selectedParamTree: selectedParamTree.value,
      })
    })
  })
})

onMounted(() => {
  // 接受查询参数
  Bus.$on('openDataQueryParamSelectDialog', (query: any) => {
    visible.value = true
    console.log('openDataQueryParamSelectDialog')
    getAuthQueryList()
  })
})
onBeforeUnmount(() => {
  _removeParamAll()
  // 移除事件监听器
  Bus.$off('openDataQueryParamSelectDialog')
  Bus.$off('configChange')
  Bus.$off('updateTreeGroup')
})
</script>

<style scoped lang="scss">
:deep(.param-select-dialog) {
  background: var(--fill-dark) !important;
}

:deep(.el-tree-node) {
  .el-tree-node__children {
    .el-tree-node {
      .el-tree-node__content {
        height: auto !important;
      }
    }
  }
}

.param-select {
  height: 384px;
  background: var(--fill-dark);
  :deep(.el-input__wrapper) {
    border: 0 !important;
    box-shadow: none !important;
    border-bottom: 1px solid var(--border-dark) !important;
  }

  .project-list {
    .param {
      font-size: var(--text-12);
    }

    --p-listbox-option-focus-background: #000;
  }

  .config-list {
    border-right: 1px solid var(--border-dark);

    .filter-satellite {
      :deep(input) {
        width: 140px;
        font-size: var(--text-12);
        text-indent: 20px;
        border-radius: 12px;
      }

      :deep(.el-input__inner) {
        text-indent: 0 !important;
      }

      .search-icon {
        top: 55%;
        left: 8px;
        transform: translateY(-50%);
      }
    }

    :deep(.selected-row) {
      position: relative;

      &::after {
        position: absolute;
        top: 1px;
        left: 1px;
        width: calc(100% - 2px);
        height: calc(100% - 2px);
        pointer-events: none;
        content: '';
        border: 1px solid #a9dfd8 !important;
        border-radius: 12px;
      }
    }
  }

  .constellation-satellite {
    width: 160px;
    height: 100%;
    border-right: 1px solid var(--border-dark);

    .constellation-satellite-title {
      height: 40px;
      line-height: 40px;

      .satellite-name {
        margin-left: 12px;
      }

      .length {
        color: #8e8e8e;
      }
    }

    .filter-satellite {
      :deep(input) {
        width: 140px;
        height: 32px;
        font-size: var(--text-12);
        text-indent: 20px;
        border-radius: 12px;
      }

      .search-icon {
        top: 55%;
        left: 8px;
        transform: translateY(-50%);
      }
    }

    .tree {
      width: 100%;
      height: 290px !important;
    }
  }

  .realTimeTelemetry-param {
    padding: 0 8px;
    background: var(--fill-dark);

    .constellation-satellite-title {
      height: 40px;
      line-height: 40px;
    }

    .filter-satellite {
      :deep(input) {
        width: 100%;
        height: 32px;
        font-size: var(--text-12);
        text-indent: 20px;
        border-radius: 12px;
      }

      .search-icon {
        top: 55%;
        left: 8px;
        transform: translateY(-50%);
      }
    }

    .satellite-param-list {
      margin-top: 8px;
      user-select: none;

      .p-listbox {
        width: 140px !important;
        height: 294px !important;
        background: transparent;
        border: 0;

        :deep(.p-listbox-option) {
          height: auto !important;
          padding: 0 !important;
          cursor: auto !important;

          .param {
            width: 100%;
            height: 32px;

            label {
              height: 100%;
              line-height: 32px;
            }
          }
        }
      }

      :deep(.p-virtualscroller) {
        height: 294px !important;
        max-height: 294px !important;
      }

      .param-list {
        border: 0;
        border-left: 1px solid var(--border-dark);

        .herder {
          padding-left: 10px;

          .code {
            width: 86px;
          }
        }

        :deep(.p-listbox-option-selected) {
          color: #fff !important;
          border: 0 !important;
        }

        .p-listbox {
          width: 100% !important;
          height: 254px !important;
          background: transparent;
          border: 0;

          .code {
            width: 69px;
          }

          :deep(.p-listbox-option) {
            height: auto !important;
            padding: 0 !important;
            padding-left: 14px !important;
            cursor: auto !important;

            .param {
              width: 100%;
              height: 32px;

              & > div {
                height: 100%;
              }

              label {
                height: 100%;
                line-height: 32px;
              }

              .name {
                width: 130px;
                max-width: 130px;
                overflow: hidden; // 超出隐藏
                text-overflow: ellipsis; // 省略号
                white-space: nowrap; // 强制一行显示
              }
            }
          }

          :deep(.p-listbox-option-selected) {
            --p-listbox-option-selected-color: #fff !important;
          }
        }

        :deep(.p-virtualscroller) {
          height: 253px !important;
          max-height: 253px !important;
        }
      }

      :deep(.p-listbox-list) {
        padding-right: 0;

        .p-listbox-option-selected {
          border-right: 1px solid var(--primary-color);
          border-radius: 0;
        }
      }
    }
  }

  .checked-param {
    padding: 0 8px;
    border-left: 1px solid var(--border-dark);

    .header {
      height: 40px;
      padding: 0 8px;
      line-height: 40px;

      .satellite-name {
        margin-left: 12px;
      }
    }

    .param-list {
      height: 297px !important;

      :deep(.p-tree) {
        width: 100%;
        padding-right: 0;
      }

      .children-node {
      }
    }

    :deep(.p-tree-node-label) {
      flex: 1;

      .label {
        width: 95px;
        max-width: 95px;
        overflow: hidden; // 超出隐藏
        text-overflow: ellipsis; // 省略号
        white-space: nowrap; // 强制一行显示
      }

      .node-label {
        width: 140px !important;
        max-width: 140px !important;
      }

      .options {
        position: relative;
        display: flex;
        width: 60px;

        .split {
          position: absolute;
          top: 50%;
          left: 50%;
          font-size: var(--text-10);
          color: #a9dfd8;
          transform: translate(-50%, -50%);
        }

        input {
          width: 50%;
          height: 22px;
          padding: 2px 6px;
          font-size: 11px;
          text-align: center;
          border-radius: 6px;
        }

        .left {
          border-right: 0 !important;
          border-top-right-radius: 0 !important;
          border-bottom-right-radius: 0 !important;
        }

        .right {
          border-left: 0 !important;
          border-top-left-radius: 0 !important;
          border-bottom-left-radius: 0 !important;
        }
      }
    }

    .p-tree {
      padding-top: 0;
      padding-left: 0;

      --p-tree-background: transparent !important;
      --p-tree-node-selected-background: transparent !important;
    }

    .footer {
      padding: 12px 16px;
      padding-right: 12px;
      padding-bottom: 0;
    }
  }

  .grouping-view {
    width: 238px;
    padding: 8px;
    padding-top: 0;
    border-left: 1px solid var(--border-dark);

    .header {
      height: 40px;
      padding-left: 8px;
      line-height: 40px;

      .satellite-name {
        margin-left: 12px;
      }

      .add-grouping {
        width: 66px;
        height: 26px;
        padding: 4px 6px;
        line-height: 24px;
        text-align: center;
        cursor: pointer;
        user-select: none;
        background-color: #3d3c40;
        border-radius: 24px;

        .icon {
          width: 18px;
          height: 17px;
          margin-right: 4px;
        }

        span {
          font-size: var(--text-10);
        }
      }
    }

    .p-tree {
      padding-top: 0;
      padding-left: 0;

      --p-tree-background: transparent !important;
    }
  }
}
</style>

<style lang="scss">
.param-select-dialog {
  --vxe-table-column-padding-default: 5px 0;

  .p-dialog-content {
    padding: 16px !important;
    background: var(--bg-page) !important;
    border-radius: 4px;
  }

  .tree {
    height: 315px;
    margin-top: 8px;
    overflow: auto;

    .p-tree {
      background: transparent;

      .p-tree-node-content {
        padding-left: 0;

        --p-tree-node-toggle-button-hover-background: transparent !important;
        --p-tree-node-hover-background: transparent !important;
      }
    }
  }
}
</style>
