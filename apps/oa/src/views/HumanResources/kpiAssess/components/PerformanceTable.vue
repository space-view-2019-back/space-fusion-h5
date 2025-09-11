<template>
  <div>
    <vxe-table
      ref="xTableRef"
      show-overflow
      :height="height - 400"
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
      :row-style="rowStyle"
    >
      <vxe-column
        field="name"
        title="指标名称"
        align="left"
        tree-node
        width="300"
      >
        <template #default="{ row }">
          <div
            class="flex items-center text-(--text-primary)"
            v-if="row.level < 2"
          >
            <div class="font-bold" v-if="row.name">{{ row.name }}</div>
          </div>

          <div v-else>
            <div>{{ row.name }}</div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="desc" title="指标性质" align="left" width="100">
        <template #default="{ row }">
          <div v-if="row.level > 1">
            <Tag type="primary" size="small">
              {{ row.type == 0 ? '定性' : '定量' }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="desc" title="分值范围" align="left" width="100">
        <template #default="{ row }">
          <div v-if="row.level > 1">
            {{ row.scoreMin }} - {{ row.scoreMax }}
          </div>
        </template>
      </vxe-column>

      <vxe-column field="description" title="指标说明" align="left" />

      <vxe-column field="weight" title="指标权重%" align="left" width="200">
        <template #default="{ row }">
          <div v-if="form.indicatorWeight && row.level > 1">
            <InputNumber
              v-model="row.weight"
              size="small"
              style="width: 100px"
              :min="0"
              :max="100"
              :controls="false"
            />
          </div>
        </template>
      </vxe-column>

      <vxe-column
        title="操作"
        width="500"
        align="left"
        v-if="type !== 'templateInfo'"
      >
        <template #default="{ row }">
          <div class="flex items-center justify-end">
            <div
              class="flex items-center"
              v-if="row.level < 2 && form.categoryWeight"
            >
              分类权重
              <InputNumber
                v-model="row.weight"
                size="small"
                style="width: 70px"
                :min="0"
                :controls="false"
                class="ml-[10px] text-right"
              />
            </div>

            <div
              class="ml-[20px] flex items-center"
              v-if="row.level < 2 && form.categoryWeight"
            >
              包含的指标权重

              <Tag type="primary" size="small" effect="plain" class="ml-[10px]">
                {{ getWeight(row) }} %
              </Tag>
            </div>

            <div class="ml-[20px] flex items-center">
              <Button
                type="primary"
                link
                @click="handleAddRef(row)"
                v-if="row.level < 2"
              >
                关联指标
              </Button>
              <Button type="danger" link @click="setPendingEvent(row)">
                删除
              </Button>
            </div>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <div class="mt-[10px]">
      <Button @click="addKpiTemplate" size="small">新增</Button>
    </div>

    <!-- 分类弹窗 -->
    <SelectClassifyDialog
      v-model:visible="selectClassifyDialogVisible"
      :selectedKpiIds="selectedKpiIds"
      @select="handleAddKpiTemplate"
    />

    <!-- 指标弹窗 -->
    <SelectKpiDialog
      v-model:visible="selectKpiDialogVisible"
      :selectKpi="selectKpi"
      :handleIds="handleIds"
      @select="handleKpiSelect"
    />
  </div>
</template>

<script lang="ts" setup>
import type { VxeTablePropTypes } from 'vxe-table'

import {
  computed,
  defineExpose,
  defineProps,
  nextTick,
  onMounted,
  ref,
  watch,
  withDefaults,
} from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input, InputNumber, Switch, Tag } from '@monorepo/ui'

import { useKpiIndStore } from '@oa/store/modules/kpiInd'

import { usePerformanceMouldList } from '../hooks/PerformanceMould'
import SelectClassifyDialog from './SelectClassifyDialog.vue'
import SelectKpiDialog from './SelectKpiDialog.vue'

const props = withDefaults(
  defineProps<{
    height: number
    type?: '' | 'templateInfo'
    form: any
  }>(),
  {
    height: 0,
    type: '',
    form: () => ({}),
  }
)

const KpiInd = useKpiIndStore()

const addKpiTemplate = () => {
  selectClassifyDialogVisible.value = true
}

const selectClassifyDialogVisible = ref(false)
const handleAddKpiTemplate = (rows: any) => {
  const addData = (row: any) => {
    const data = {
      weight: 0, // 权重
      refId: 0, // 关联指标ID
      delFlag: 0, // 删除标志 0: 正常 1: 删除
      detailList: [],
      ...row,
    }
    addEvent(data)
  }

  rows.forEach((row: any) => {
    addData(row)
  })
}

const {
  classifyList,
  searchText,
  treeConfig,
  setDataLevel,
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
} = usePerformanceMouldList()

watch(
  [
    () => props.form.indicatorWeightMustBe100,
    () => props.form.perCategoryWeightMustBe100,
    () => list.value.length,
  ],
  () => {
    if (
      props.form.indicatorWeightMustBe100 &&
      props.form.perCategoryWeightMustBe100
    ) {
      if (list.value.length > 1) {
        ElMessage.warning(
          '当前模板有多个分类, 不支持[每个分类下的指标权重之和为100%]和[所有分类权重之和为100%]同时勾选'
        )
      }
    }
  },
  {
    deep: true,
  }
)

// 已选中的指标
const selectedKpiIds = computed(() => {
  return list.value.map((item: any) => item.id)
})

const rowStyle: VxeTablePropTypes.RowStyle<any> = ({ row }) => {
  if (!row.level || row.level < 2) {
    return {
      backgroundColor: 'var(--fill-darker)',
      color: 'var(--text-primary)',
    }
  }
}

const selectKpi = ref<any>({ children: [] })
const selectKpiDialogVisible = ref(false)
// 关联指标
const handleIds = ref<any[]>([])
const handleAddRef = (row: any) => {
  handleIds.value = row.children.map((item: any) => item.refId || item.id)
  selectKpi.value = row
  selectKpiDialogVisible.value = true
}

// 选择指标
const handleKpiSelect = (rows: any) => {
  const setData = (row: any) => {
    const target = classifyList.value.find(
      (item: any) => item.id == selectKpi.value.id
    )

    if (target.children) {
      target.children.push({ ...row, level: 2, weight: 0, delFlag: 0 })
    } else {
      target.children = [{ ...row, level: 2, weight: 0, delFlag: 0 }]
    }
  }

  rows.forEach((row: any) => {
    setData(row)
  })

  setClassifyList([...classifyList.value])
  nextTick(() => {
    xTableRef.value?.setTreeExpand(selectKpi.value, true)
  })

  selectKpiDialogVisible.value = false
}

// 获取分类列表
onMounted(() => {
  rowDrop()
})

const handleRemove = (row: any) => {
  if (row.level < 2) {
    classifyList.value = classifyList.value.filter(
      (item: any) => item.id !== row.id
    )
    searchEvent()
  } else {
    const parent = list.value.find((item: any) => item.id == row.categoryId)
    parent.children = parent.children.filter((item: any) => item.id !== row.id)
  }
}

const setPendingEvent = (row: any) => {
  if (row.id && row.refId) {
    const grid = xTableRef.value
    if (row.delFlag == 1) {
      row.delFlag = 0
    } else {
      row.delFlag = 1
    }

    if (grid) {
      grid.setPendingRow(row, row.delFlag == 1)
    }
  } else {
    handleRemove(row)
  }
}

const getWeight = (row: any) => {
  if (!row || !row.children) {
    return 0
  }

  return Number(
    row.children.reduce((acc: number, curr: any) => acc + curr.weight, 0)
  )
}

const setClassifyList = (data: any) => {
  classifyList.value = data
  setDataLevel(classifyList.value, 1)
  searchEvent()
  setTimeout(() => {
    xTableRef.value?.setTreeExpand(classifyList.value, true)
  }, 300)
}

defineExpose({
  classifyList: list,
  setClassifyList,
})
</script>

<style lang="scss">
.vxe-table--tooltip-wrapper {
  z-index: 10000 !important;
}
</style>
