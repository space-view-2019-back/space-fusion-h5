<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      ref="xTableRef"
      show-overflow
      :height="height"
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
      <vxe-column field="path" title="" tree-node align="left" width="150" />

      <vxe-column type="seq" title="序号" align="left" width="150" />
      <vxe-column
        field="name"
        title="配置名称"
        :edit-render="{}"
        align="left"
        min-width="300"
      >
        <template #edit="{ row }">
          <el-input
            ref="autoFocusRef"
            v-model="row.name"
            autofocus
            @keyup.enter="cloneEdit(row)"
            @blur="saveAddData(row)"
          />
        </template>
        <template #default="{ row }">
          <div
            class="text-(--text-primary)"
            :class="{
              'ml-0 text-lg': row.level === 1,
              'ml-[16px] text-base': row.level === 2,
              'ml-[32px] text-sm': row.level === 3,
              'ml-[48px] text-xs': row.level === 4,
            }"
          >
            {{ row.name }}
          </div>
        </template>
      </vxe-column>

      <!-- 配置类型 -->
      <vxe-column
        field="configType"
        title="配置类型"
        :edit-render="{}"
        align="center"
        min-width="150"
      >
        <template #edit="{ row }">
          <SelectV2
            v-model="row.configType"
            :options="configTypeOptions"
            placeholder="请选择配置类型"
            @change="handleConfigTypeChange(row)"
            style="width: 100%"
          />
        </template>
        <template #default="{ row }">
          <Tag :type="getConfigTypeTagType(row.configType)" effect="plain">
            {{
              configTypeOptions.find(
                (item) =>
                  item.value === (row.configType ?? ConfigTypeEnum.NORMAL)
              )?.label || '常规'
            }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column title="操作" min-width="150">
        <template #default="{ row }">
          <Button
            type="primary"
            link
            @click="insertEvent(row)"
            v-if="row.id && row.level < getMaxLevel"
          >
            插入
          </Button>
          <el-popconfirm
            v-if="row.id"
            :title="`是否确认删除${row.name}?`"
            @confirm="remove(row)"
            width="200"
          >
            <template #reference>
              <Button
                type="danger"
                link
                :loading="row.removeLoading"
                :disabled="row.children?.length > 0"
              >
                删除
              </Button>
            </template>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script lang="ts" setup>
import { BudgetTypeEnum, ConfigTypeEnum } from '@bizOps/api/budgetConfig'
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onMounted, ref, watch } from 'vue'

import { Button, SelectV2, Tag } from '@monorepo/ui'

import { useBudgetConfigList } from '../hooks/useBudgetConfig'

// 配置类型选项
const configTypeOptions = [
  { label: '常规', value: ConfigTypeEnum.NORMAL },
  { label: '小计', value: ConfigTypeEnum.SUBTOTAL },
  { label: '合计', value: ConfigTypeEnum.TOTAL },
  { label: '可输入', value: ConfigTypeEnum.INPUT },
  { label: '可新增', value: ConfigTypeEnum.ADD },
]

const props = defineProps<{
  budgetType: BudgetTypeEnum
  searchText: string
}>()

const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)

const budgetTypeRef = computed(() => props.budgetType)

const {
  searchText: hookSearchText,
  cloneEdit,
  saveAddData,
  list,
  xTableRef,
  remove,
  addEvent,
  getList,
  rowDrop,
  searchEvent,
  autoFocusRef,
} = useBudgetConfigList(budgetTypeRef)

// 同步搜索文本
watch(
  () => props.searchText,
  (val) => {
    hookSearchText.value = val
    searchEvent()
  }
)

// 监听列表数据变化，自动展开所有树节点
watch(
  () => list.value,
  () => {
    nextTick(() => {
      if (xTableRef.value && list.value.length > 0) {
        setTimeout(() => {
          xTableRef.value?.setAllTreeExpand(true)
        }, 50)
      }
    })
  },
  { deep: true }
)

// 监听预算类型变化，重新获取列表
watch(
  () => props.budgetType,
  () => {
    getList()
    rowDrop()
  },
  { immediate: false }
)

onMounted(() => {
  getList()
  rowDrop()
})

const getMaxLevel = computed(() => {
  return props.budgetType === BudgetTypeEnum.PROJECT ? 4 : 3
})

/**
 * 配置类型变化处理
 */
const handleConfigTypeChange = (row: any) => {
  // 修改配置类型时调用保存接口
  saveAddData(row)
}

/**
 * 获取配置类型的 Tag 类型
 */
const getConfigTypeTagType = (configType: number) => {
  switch (configType) {
    case ConfigTypeEnum.NORMAL:
      return 'primary'
    case ConfigTypeEnum.SUBTOTAL:
      return 'warning'
    case ConfigTypeEnum.TOTAL:
      return 'danger'
    case ConfigTypeEnum.INPUT:
      return 'info'
    case ConfigTypeEnum.ADD:
      return 'success'
    default:
      return 'info'
  }
}

/**
 * 插入数据
 */
const insertEvent = async (row: any) => {
  if (!xTableRef.value) {
    console.warn('表格引用不存在')
    return
  }

  const data = {
    id: null,
    name: '',
    configType: ConfigTypeEnum.NORMAL, // 默认为常规
    budgetType: BudgetTypeEnum.PROJECT, // 默认为项目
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
      setTimeout(() => {
        autoFocusRef.value?.focus()
      }, 10)
    }, 100)
    return
  }
  row.children.push(data)
  xTableRef.value?.setTreeExpand(row, true)
  setTimeout(() => {
    xTableRef.value?.setEditRow(data)
    setTimeout(() => {
      autoFocusRef.value?.focus()
    }, 10)
  }, 100)
}

// 暴露方法给父组件
defineExpose({
  addEvent,
  getList,
})
</script>
<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
}

:deep(.vxe-table--scroll-y-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}
</style>
