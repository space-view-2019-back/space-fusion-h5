<template>
  <div
    class="param-control-table relative h-full overflow-hidden"
    ref="dataQueryContent"
    :class="{
      'ml-[8px]': PQStore.showDataConfigContent,
      height: height + 'px',
    }"
  >
    <div
      class="contract flex items-center justify-center"
      :class="{ 'is-expand': PQStore.tableExpand }"
      @click="setTableExpand"
    >
      <div class="icon">
        <svg-icon icon-class="arrowtriangle" size="12px" color="#e7eff9" />
      </div>
    </div>
    <Tabs v-model="PQStore.currentGroup" @tab-change="updateValue">
      <TabPane
        :key="index"
        v-for="(item, index) in PQStore.tableData"
        :label="item.label"
        :name="item.value"
      >
        <!-- <div class="flex items-center font-normal text-white">
          <EditableText
            v-model="item.label"
            @save="editGroupName(item, $event)"
            :isEdit="editGroup == item.value"
            v-if="editGroup == item.value"
            @click.stop=""
          />
          <span class="tab-item-label" v-if="editGroup != item.value">
            {{ item.label }}
          </span>
          <i
            class="pi pi-pen-to-square ml-[8px] hover:text-[#a9dfd8]"
            @click.stop="editGroup = item.value"
            v-if="item.value != '全部'"
          ></i>
        </div> -->
      </TabPane>
      <div class="body relative">
        <vxe-table
          :data="tableData"
          align="center"
          :height="tableHeight"
          :style="{ width: width + 'px' }"
          class="max-w-full"
          border="none"
          ref="Table"
          :scroll-y="{ enabled: true, gt: 0 }"
        >
          <vxe-column field="sex" title="显隐" width="70">
            <template #default="{ row }">
              <Switch
                v-model="row.visible"
                size="small"
                @change="changeVisible(row)"
              />
            </template>
          </vxe-column>

          <vxe-column field="sex" title="颜色" width="50">
            <template #default="{ row }">
              <div>
                <el-color-picker
                  color-format="rgb"
                  v-model="row.color"
                  show-alpha
                  size="small"
                  @change="changeColor(row)"
                />
              </div>
            </template>
          </vxe-column>
          <vxe-column field="satelliteName" title="所属卫星" />
          <vxe-column field="l" title="参数名" show-overflow />
          <vxe-column field="data-query-search1" title="当前值">
            <template #default="{ row }">
              <div class="">{{ getCurrentValue(row) }}</div>
            </template>
          </vxe-column>

          <vxe-column field="dw" title="单位">
            <template #default>
              <div class="">M</div>
            </template>
          </vxe-column>
          <vxe-column
            field="data-query-search2"
            title="分组"
            width="300"
            v-if="PQStore.currentGroup == '全部'"
          >
            <template #default="{ row }">
              <div class="group-edit relative">
                <div class="flex items-center select-none">
                  <AddMultiSelect
                    v-model="row.group"
                    @change="changeGroup($event, row)"
                    :option-list="groupOptions"
                  />
                </div>
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  watchEffect,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Switch, TabPane, Tabs } from '@monorepo/ui'

import AddMultiSelect from '@/components/CustomForm/AddMultiSelect.vue'

import { useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'
import { intervalFun } from '@/utils/globalFunction'

const PQStore = useParamQueryStore()

const props = withDefaults(
  defineProps<{
    height: number
  }>(),
  {
    height: 0,
  }
)

const dataQueryContent = ref()
const { width } = useElementSize(dataQueryContent)

const tableHeight = computed(() => {
  return props.height - 40
})

const editGroup = ref('')

const groupOptions = computed(() => {
  return PQStore.tableData
    .find((item) => item.value == '全部')
    .tableData.map((item: any) => item.group)
    .flat()
    .filter(
      (value: any, index: number, self: any) =>
        index ===
        self.findIndex(
          (t: any) => t?.id === value?.id && t?.label === value?.label
        )
    )
})

const clearGroup = (row: any, data: any) => {
  if (Array.isArray(row.group)) {
    row.group = row.group.filter((item: any) => {
      return item.value !== data.value
    })
  }
}

const groupKey = ref(0)
const editGroupName = (data: any, newText: string) => {
  groupKey.value += 1
  editGroup.value = ''

  const group = PQStore.tableData.find((item) => item.value == '全部')
  group.tableData.forEach((item: any) => {
    item.group.forEach((item: any) => {
      if (item.label === data.value) {
        item.label = newText
      }
    })
  })

  console.log(data.value, PQStore.currentGroup)

  if (data.value == PQStore.currentGroup) {
    data.value = newText
    PQStore.setCurrentGroup({
      label: newText,
      value: newText,
    })
  }
  data.value = newText
}

const tableData = computed(() => {
  return (
    PQStore.tableData.find((item) => item.value == PQStore.currentGroup)
      ?.tableData || []
  )
})

/**
 * 动态高度
 */
watch([() => PQStore.contentHeight], () => {
  // getHeight()
  if (Table.value) {
    requestAnimationFrame(Table.value?.recalculate)
  }
})

/**
 * 动态宽度
 */

const Table = ref()
watch([() => width.value], () => {
  if (Table.value) {
    requestAnimationFrame(Table.value?.recalculate)
  }
})

watch([() => PQStore.showDataConfigContent], () => {
  if (Table.value) {
    intervalFun(() => {
      requestAnimationFrame(Table.value?.recalculate)
    }, 700)
  }
})

const setTableExpand = () => {
  PQStore.setTableExpand()
}

// 切换分组
const updateValue = (value: any) => {
  if (PQStore.tableData.find((i) => i.value == value)) {
    PQStore.setCurrentGroup(value)
  }
}

// 更新树形选择框对象中的分组
const updateTreeGroup = (row: any) => {
  Bus.$emit('updateTreeGroup', row)
}

/**
 * 更新分组
 */
const changeGroup = (option: any, row: any) => {
  if (option.checked) {
    addParamToGroup(option, row)
  } else {
    deleteGroupParam(option, row)
  }
  Bus.$emit('updataTableGroupOptions')
  updateTreeGroup(row)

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
    (item: any) => item.v === row.v
  )
  const paramToAdd = originalParam || row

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
const deleteGroupParam = (option: any, row: any) => {
  const group = PQStore.tableData.find(
    (item) => item.value == option.Option.label
  )
  // 判断是否是已有分组
  if (group) {
    const beforeLength = group.tableData.length
    group.tableData = group.tableData.filter((item: any) => {
      return item.v !== row.v
    })

    // 删除分组
    if (group.tableData.length === 0) {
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
}

const changeVisible = (row: any) => {
  console.log(row, '-------------row')
}

const getCurrentValue = (row: any) => {
  if (row.data && row.data.length > 0 && row.data[dataIndex.value]) {
    return row.data[dataIndex.value][2]
  }
}

const dataIndex = ref(0)
onMounted(() => {
  Bus.$on('changeDataIndex', (index: number) => {
    dataIndex.value = index
  })
})

onBeforeUnmount(() => {
  Bus.$off('changeDataIndex')
})

const changeColor = (row: any) => {
  if (PQStore.currentGroup != '全部') {
    return
  }

  row.group.forEach((gItem: { id: string; label: string }) => {
    PQStore.tableData.forEach((item: any) => {
      // 对应的分组
      if (item.label == gItem.label) {
        // 对应的分组下的参数
        item.tableData.forEach((tItem: any) => {
          // 对应的Id 更改颜色

          if (tItem.v == row.v) {
            tItem.color = row.color
          }
        })
      }
    })
  })
}
</script>

<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0 !important;
}

:deep(.vxe-table--header-wrapper) {
  background-color: transparent !important;
}

.param-control-table {
  flex: 1;
  overflow: hidden;
  background-color: var(--bg-page) !important;
  border: 1px solid var(--border-dark) !important;
  border-radius: 12px;

  .contract {
    position: absolute;
    top: 6px;
    right: 10px;
    z-index: 999;
    width: 48px;
    height: 13px;
    cursor: pointer;
    background-color: #3d3c40;
    border-radius: 24px;

    .icon {
      transition: all 0.5s;
      transform: rotate(270deg);
    }

    &.is-expand {
      .icon {
        transition: all 0.5s;
        transform: rotate(270deg);
      }
    }
  }

  .body {
    overflow: hidden;
    background-color: var(--bg-page);
    // border: 1px solid #4d4c4f;
    border-top: 0 !important;
    border-bottom-right-radius: 12px;
    border-bottom-left-radius: 12px;
    transform: translateY(-1px);
  }
}

.group {
  min-height: 32px;

  .plus {
    top: 50%;
    right: 0;
    width: 24px;
    height: 24px;
    background-color: #232227;
    border-radius: 50%;
    transform: translateY(-50%);
  }
}

:deep(.vxe-cell) {
  max-height: none !important;
}

.group-edit {
  :deep(input) {
    min-height: 28px !important;
  }
  :deep(.input-box) {
    min-height: 28px !important;
  }
}
</style>

<style lang="scss">
.edit-group-dialog {
  padding: 8px !important;

  .p-dialog-content {
    padding: 16px !important;
    background-color: var(--fill-base) !important;
  }

  .p-select {
    border-radius: 12px;
  }

  .content {
    .title {
      font-size: 16px;
      color: #fff;
    }

    .group-select {
      margin-top: 44px;
    }

    .footer {
      padding: 12px 16px;
      margin-top: 28px;

      button:first-child {
        margin-right: 12px;
      }

      .export-btn {
        .cancel {
          font-size: var(--text-10);
          font-style: normal;
          font-weight: 700;
          color: #8e8e8e;
          background-color: transparent;
          border: 0;
        }

        .export {
          width: 44px;
          height: 24px;
          font-size: var(--text-10);
          font-weight: 700;
          background-color: #a9dfd8;
          border: 0;
          border-radius: 4px;
        }
      }
    }
  }
}
</style>
