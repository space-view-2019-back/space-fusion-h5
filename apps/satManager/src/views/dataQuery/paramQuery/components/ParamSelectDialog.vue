<template>
  <BaseDialog
    v-model:visible="visible"
    :showFullScreen="true"
    :isFullScreen="false"
    :showHeader="false"
    contentClass="upload-dialog"
    class="param-select-dialog"
    :dismissableMask="true"
    width="80%"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">参数选择</div>
      </div>
    </template>
    <el-splitter
      class="param-select"
      layout="horizontal"
      ref="paramSelectContainer"
    >
      <!-- 配置列表（可收起） -->
      <el-splitter-panel
        v-model:size="configPanelSize"
        :min="0"
        :max="400"
        collapsible
      >
        <div class="config-list flex w-full flex-col px-[8px]">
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
            :height="containerHeight - 90"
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
            <vxe-column field="createUser" title="配置人" show-overflow>
              <template #default="{ row }">
                <div>
                  <CustomTag :value="row.createUser" severity="success" />
                </div>
              </template>
            </vxe-column>
            <vxe-column title="操作" width="90">
              <template #default="{ row }">
                <div
                  class="flex w-full items-center justify-center"
                  v-if="App.satellite"
                >
                  <div
                    class="btn-danger btn-sm flexcursor-pointer flex items-center"
                  >
                    <svg-icon
                      icon-class="remove"
                      size="15px"
                      @click="deleteConfig(row)"
                    />
                  </div>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </el-splitter-panel>

      <!-- 遥测参数 -->
      <el-splitter-panel v-model:size="telemetryPanelSize">
        <div class="realTimeTelemetry-param">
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
              <div
                :style="{
                  height: containerHeight - 100 + 'px',
                  paddingBottom: '8px',
                  overflow: 'auto',
                }"
              >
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
                    class="max-w-[240px] cursor-pointer overflow-hidden text-xs text-ellipsis whitespace-nowrap"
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
              <vxe-table
                border="none"
                :data="paramList"
                :height="containerHeight - 100"
                :scroll-y="{ enabled: true, gt: 0 }"
                :row-config="{ height: 38, isHover: true }"
                @cell-click="handleParamCellClick"
                :show-header="true"
                size="mini"
              >
                <vxe-column width="40" align="center" fixed="left">
                  <template #default="{ row }">
                    <Checkbox
                      v-model="row.checked"
                      :binary="true"
                      @change="changeParams(row)"
                      @click.stop
                    />
                  </template>
                </vxe-column>
                <vxe-column
                  title="参数代号"
                  width="80"
                  show-overflow
                  align="center"
                >
                  <template #default="{ row }">
                    <span>{{ row.l.split('_')[0] }}</span>
                  </template>
                </vxe-column>
                <vxe-column title="参数名称" min-width="120" show-overflow>
                  <template #default="{ row }">
                    <span>{{ row.l.split('_')[1] }}</span>
                  </template>
                </vxe-column>
              </vxe-table>
            </div>
          </div>
        </div>
      </el-splitter-panel>

      <!-- 已选参数 -->
      <el-splitter-panel v-model:size="checkedPanelSize">
        <div class="checked-param">
          <div class="header flex w-full items-center">
            <div class="label flex-1">已选参数</div>
            <div class="cunt">
              <span>{{ selectedKeys.length }}</span>
              <span>/</span>
              <span>{{ selectedParamCunt }}</span>
            </div>
          </div>

          <div
            ref="checkedParamListRef"
            class="param-list tree flex w-full"
            :style="{
              height: containerHeight - 100 + 'px',
              overflow: 'auto',
            }"
          >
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
                      class="checked-param-label label overflow-hidden text-xs text-ellipsis whitespace-nowrap"
                      :class="{ 'node-label': row.data.l }"
                      :style="{
                        width: checkedParamLabelWidth + 'px',
                        maxWidth: checkedParamLabelWidth + 'px',
                      }"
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
                  <!-- <div v-if="row.data.p" @click.stop class="w-[130px]">
                    <AddMultiSelect
                      :optionList="groupOptions"
                      v-model="row.data.group"
                      placeholder="请选择分组配置"
                      @change="changeGroup($event, row)"
                    />
                  </div> -->
                </div>
              </template>
            </Tree>
          </div>

          <div class="footer">
            <div class="export-btn text-right">
              <Button size="small" @click="_removeParamAll">清空</Button>
              <Button size="small" @click="removeParam">移除</Button>
              <Button size="small" type="primary" @click="visible = false">
                确定
              </Button>
            </div>
          </div>
        </div>
      </el-splitter-panel>

      <!-- 分组预览 -->
      <!-- <el-splitter-panel v-model:size="groupPanelSize">
        <div class="grouping-view">
          <div class="header flex w-full items-center justify-between">
            <div class="label flex-1">曲线分组预览</div>

            <div class="w-[130px] text-right">
              <Button size="small" @click="addGroup">添加曲线分组</Button>
            </div>
          </div>
          <div ref="groupTreeRef" class="tree overflow-hidden">
            <Tree
              :data="groupTree"
              class="w-full"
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
                      !row.data.p &&
                      row.data.children &&
                      row.data.children.length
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

                  <div
                    v-else
                    class="label overflow-hidden text-xs text-ellipsis whitespace-nowrap"
                    :style="{
                      width: groupTreeLabelWidth + 'px',
                      maxWidth: groupTreeLabelWidth + 'px',
                    }"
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
              </template>
            </Tree>
          </div>
        </div>
      </el-splitter-panel> -->
    </el-splitter>
  </BaseDialog>

  <ConfirmDialog
    v-model:visible="deleteDialogVisible"
    :confirm-text="`确定`"
    :title="`确定删除参数配置【${currentRow?.authName}】吗？`"
    :confirm-type="`danger`"
    @confirm="deleteConfirm"
    :loading="deleteLoading"
    append-to-body
  />
</template>

<script setup lang="ts">
import {
  authQueryListRES,
  authRangeRemoveApi,
} from '@common/api/sat-basic/authRange'
import { ParamAssignInfo } from '@common/api/sat-basic/constellation'
import { Calendar, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  EditableText,
  Input,
  Tree,
} from '@monorepo/ui'

import AddMultiSelect from '@/components/CustomForm/AddMultiSelect.vue'
import CustomTag from '@/components/CustomTag.vue'

import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'
import { randomWarmColor } from '@/utils/globalFunction'

import { resetSelectedKeyStatus } from '../fun/index'
import { useConfigList } from '../hooks/configList'
import { useSelectDialog } from '../hooks/search'

const visible = ref(false)
const App = useAppStore()
const PQStore = useParamQueryStore()

// 配置列表面板宽度（像素），支持 splitter 收起/展开
const configPanelSize = ref(312)
// 遥测参数面板宽度
const telemetryPanelSize = ref(400)
// 已选参数面板宽度
const checkedPanelSize = ref(328)
// 分组预览面板宽度
const groupPanelSize = ref(320)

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

const paramSelectContainer = ref<HTMLElement>()
const { height: containerHeight } = useElementSize(paramSelectContainer)

const checkedParamListRef = ref<HTMLElement>()
const { width: checkedParamListWidth } = useElementSize(checkedParamListRef)
const checkedParamLabelWidth = computed(() =>
  Math.max(0, checkedParamListWidth.value - 230)
)

const groupTreeRef = ref<HTMLElement>()
const { width: groupTreeWidth } = useElementSize(groupTreeRef)
const groupTreeLabelWidth = computed(() =>
  Math.max(0, groupTreeWidth.value - 64)
)

const groupOptions = ref<{ id: number; label: string }[]>([])

type GroupOption = {
  id: number
  label: string
}

// 已选参数中生成选项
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

  console.log(groupOptions.value, 'groupOptions.value----')
}

const updataTableGroupOptions = () => {
  // 根据TableData生成选项
  const tableDataOptions: GroupOption[] = []
  const allData = PQStore.tableData.find((item) => item.value == '全部')
  allData.tableData.forEach((i: any) => {
    if (i.group && i.group.length) {
      i.group.forEach((j: any) => {
        tableDataOptions.push({
          id: j.value,
          label: j.label,
        })
      })
    }
  })

  groupOptions.value = tableDataOptions
}
Bus.$on('updataTableGroupOptions', () => {
  updataTableGroupOptions()
})

onBeforeUnmount(() => {
  Bus.$off('updataGroupOptions')
})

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
  } else {
    deleteGroupParam(option, row)
  }

  // 触发图表刷新，确保曲线图更新
  nextTick(() => {
    Bus.$emit('refreshGroupChart')
  })
}

// 添加参数到分组
const addParamToGroup = (option: any, row: any) => {
  const group = PQStore.tableData.find(
    (item) => item.value == option.Option.label
  )

  // 从"全部"分组中查找对应的参数对象，确保使用同一个引用
  const allGroup = PQStore.tableData.find((item) => item.value == '全部')
  const originalParam = allGroup?.tableData.find(
    (item: any) => item.v === row.node.data.v
  )
  const paramToAdd = originalParam || row.node.data

  // 判断是否是已有分组
  if (group) {
    // 检查是否已经存在该参数
    const exists = group.tableData.some((item: any) => item.v === paramToAdd.v)
    if (!exists) {
      group.tableData.push(paramToAdd)
    }
  } else {
    PQStore.tableData.push({
      label: option.Option.label,
      value: option.Option.label,
      tableData: [paramToAdd],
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
    const groupValue = group.value
    PQStore.tableData = PQStore.tableData.filter((item: any) => {
      return item.value !== groupValue
    })

    // 如果删除的是当前选中的分组，切换到"全部"分组
    if (PQStore.currentGroup === groupValue) {
      PQStore.setCurrentGroup('全部')
    }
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
  if (row.children && Array.isArray(row.children)) {
    row.children.forEach((item: any) => {
      selectedKey.value[item.v] = item.checked
    })

    return
  }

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
          // 不使用浅拷贝，直接修改原对象，确保所有分组中的同一参数都指向同一个引用
          if (!item.color) {
            item.color = randomWarmColor()
          }
          tableData.push(item)
        }
      })
    }
    deepParm(_selectedParamTree.value)

    // 建立参数v到新对象的映射
    const paramMap = new Map()
    tableData.forEach((param: any) => {
      paramMap.set(param.v, param)
    })

    // 更新"全部"分组
    const allGroup = PQStore.tableData.find((item) => item.value == '全部')
    if (allGroup) {
      allGroup.tableData = tableData
    }

    // 同步更新其他分组中的参数对象引用
    PQStore.tableData.forEach((group) => {
      if (group.value !== '全部') {
        group.tableData = group.tableData
          .map((param: any) => paramMap.get(param.v))
          .filter((param: any) => param !== undefined)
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

// 删除配置相关
const deleteDialogVisible = ref(false)
const currentRow = ref<authQueryListRES>()
const deleteLoading = ref(false)

const deleteConfig = (row: authQueryListRES) => {
  deleteDialogVisible.value = true
  currentRow.value = row
}

const deleteConfirm = async () => {
  if (!currentRow.value || !App.satellite?.id) {
    return
  }
  deleteLoading.value = true
  const res = await authRangeRemoveApi({
    id: currentRow.value.id,
    satelliteId: App.satellite?.id,
  })
  if (res.status) {
    deleteDialogVisible.value = false
    ElMessage.success('删除成功')
    getAuthQueryList()
  }
  deleteLoading.value = false
}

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

  setTimeout(() => {
    changeItems(e)
  }, 10)
}

const handleParamCellClick = ({ row, column }: any) => {
  // Prevent toggling if clicking on the checkbox column itself, as it's handled by the checkbox
  if (column.type === 'seq' || column.type === 'checkbox' || !column.title) {
    return
  }
  row.checked = !row.checked
  changeParams(row)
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
  const removedGroups: string[] = []

  PQStore.tableData = PQStore.tableData.filter((item) => {
    item.tableData = item.tableData.filter((i: any) => {
      return !key.includes(i.v)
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

    // 触发图表刷新
    Bus.$emit('refreshGroupChart')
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

    // 触发图表刷新
    Bus.$emit('refreshGroupChart')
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
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-header {
    background: var(--fill-dark) !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-dark) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }

  .el-splitter-bar__dragger:before {
    background-color: var(--border-dark) !important;
  }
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
  height: 100%;
  width: 100%;
  background: var(--fill-dark);

  // el-splitter 样式适配
  :deep(.el-splitter-bar__button) {
    background-color: var(--fill-dark);
    border-color: var(--border-dark);
  }

  :deep(.el-splitter__bar) {
    background-color: var(--bg-page) !important;
  }

  :deep(.el-input__wrapper) {
    border: 0 !important;
    box-shadow: none !important;
    border-bottom: 1px solid var(--border-dark) !important;
  }

  .project-list {
    .param {
      font-size: var(--text-12);
    }
  }

  .config-list {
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

    .btn-danger {
      width: 30px;
      height: 18px;
      padding: 2px 8px;
      background: var(--label-switch-background);
      border-radius: 12px;
      transition: all 0.2s;

      &:hover {
        background: rgb(162 63 57 / 40%);

        :deep(use) {
          color: #ff867f;
        }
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
      max-width: 100%;

      .param-list {
        width: calc(100% - 150px);
        overflow-x: hidden;
        border: 0;
        border-left: 1px solid var(--border-dark);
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
      :deep(.p-tree) {
        width: 100%;
        padding-right: 0;
      }

      .children-node {
      }
    }

    :deep(.p-tree-node-label) {
      flex: 1;

      .checked-param-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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

    .label {
      font-size: var(--text-12);
    }

    .p-tree {
      padding-top: 0;
      padding-left: 0;

      --p-tree-background: transparent !important;
    }
  }
}

// :deep(.vxe-table) {
//   .vxe-table--header-wrapper {
//     background-color: var(--bg-page) !important;
//   }

//   color: var(--text-primary);
//   background-color: var(--bg-page) !important;
//   .vxe-header--column {
//     background-color: var(--bg-page) !important;
//   }
//   .vxe-table--header-inner-wrapper {
//     background-color: var(--bg-page) !important;
//   }
//   .vxe-table--body-inner-wrapper {
//     background-color: var(--bg-page) !important;
//   }
//   .vxe-table--scroll-y-virtual {
//     display: none;
//   }

//   .vxe-table--body-wrapper {
//     background-color: var(--bg-page) !important;
//   }
// }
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
    margin-top: 8px;
    overflow: auto;
  }
}
</style>
