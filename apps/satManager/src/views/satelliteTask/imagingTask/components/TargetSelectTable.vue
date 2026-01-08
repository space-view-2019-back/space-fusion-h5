<template>
  <div class="target-select-table">
    <vxe-table
      ref="xTableRef"
      :data="tableData"
      align="center"
      :max-height="252"
      show-overflow
      border="none"
      highlight-hover-row
      :row-config="{ height: 48, isHover: true, useKey: true, keyField: 'key' }"
      :tooltip-config="{}"
      :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }"
      @cell-mouseenter="cellMouseenterEvent"
      @cell-mouseleave="cellMouseleaveEvent"
      @cell-dblclick="cellDBLClickEvent"
      @edit-closed="editClosedEvent"
    >
      <vxe-column type="checkbox" width="80" />
      <vxe-column type="seq" title="序号" width="80" />
      <vxe-column
        field="name"
        min-width="120"
        :edit-render="{ autofocus: '.el-input__inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">目标名称</span>
          <SvgIcon icon-class="pencil" :width="12" :height="12" />
        </template>
        <template #edit="{ row }">
          <el-input v-model="row.name" />
        </template>
      </vxe-column>
      <vxe-column
        field="description"
        min-width="120"
        :edit-render="{ autofocus: '.el-input__inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">描述</span>
          <SvgIcon name="pencil" :width="12" :height="12" />
        </template>
        <template #edit="{ row }">
          <el-input v-model="row.description" />
        </template>
      </vxe-column>
      <vxe-column field="priority" title="优先级" min-width="80" />
      <vxe-column field="frequency" title="频次要求" min-width="80" />
      <vxe-column field="lateralSwingAngle" title="侧摆要求" min-width="80" />
      <vxe-column field="cloudPercent" title="云量要求" min-width="80" />
      <vxe-column field="userName" title="用户" min-width="100" />
      <vxe-column title="操作" min-width="120">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            size="small"
            @click="exportFeature(row)"
          >
            导出
          </el-button>
          <el-button
            type="primary"
            link
            size="small"
            :loading="loadings[row.key]"
            @click="toggleCollection(row)"
          >
            {{ row.id ? '已收藏' : '收藏' }}
          </el-button>
          <el-popconfirm
            icon="InfoFilled"
            icon-color="red"
            title="确定删除吗？"
            @confirm="removeFeature(row)"
          >
            <template #reference>
              <el-button type="danger" link size="small">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 导出dialog -->
    <ExportDialog />
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { getRandomId } from '@monorepo/utils'

import { useImagingPlanningStore } from '@/store/modules/imagingPlanning'
import { cartesianToDegrees } from '@/utils/cesiumUtil'
import eventbus from '@/utils/eventbus'
import { targetRegionApi } from '@/utils/generatedRequest'

import ExportDialog from './ExportDialog.vue'

const imagingPlanningStore = useImagingPlanningStore()
const xTableRef = ref()
const tableData = ref<any[]>([])
const loadings = ref<Record<string, boolean>>({})

const featureList = computed(() => imagingPlanningStore.featureList)

watch(
  featureList,
  (val) => {
    tableData.value = cloneDeep(val)
  },
  { immediate: true, deep: true }
)

const toggleCollection = async (row: any) => {
  loadings.value[row.key] = true
  if (row.id) {
    await removeCollection(row)
  } else {
    await addFeatureToCollection(row)
  }
  loadings.value[row.key] = false
}

/**
 * 删除收藏
 */
const removeCollection = async (row: any, isTip = true) => {
  try {
    const { status } = await targetRegionApi.targetRegionControllerRemove(
      row.id
    )
    if (status) {
      const feature = featureList.value.find((e: any) => e.id === row.id)
      if (feature) {
        // @ts-ignore
        delete feature.id
      }
      imagingPlanningStore.setFeatureList(featureList.value)
      if (isTip) ElMessage.success('取消收藏成功')
      eventbus.$emit('getTargetRegionList')
    }
  } catch (error) {
    ElMessage.error('取消收藏失败')
  }
}

/**
 * 收藏目标
 */
const addFeatureToCollection = async (row: any, isTip = true) => {
  const params = {
    ...row,
    regionInfo: getGeoJson(row),
  }
  // @ts-ignore
  const promise = await targetRegionApi.targetRegionControllerSave(params)
  if (promise.data.status) {
    const feature = featureList.value.find((e) => e.key === row.key)
    if (feature) {
      // @ts-ignore
      feature.id = promise.data.info
    }
    imagingPlanningStore.setFeatureList(featureList.value)
    if (isTip) ElMessage.success('收藏成功')
    eventbus.$emit('getTargetRegionList')
  }
}

const getGeoJson = (target: any) => {
  if (target.type === 'point') {
    return JSON.stringify([target.positions])
  } else {
    return JSON.stringify(target.positions)
  }
}

const cellMouseenterEvent = ({ row }: any) => {
  eventbus.$emit('enterTarget', row.key)
}

const cellMouseleaveEvent = ({ row }: any) => {
  eventbus.$emit('leaveTarget', row.key)
}

const cellDBLClickEvent = ({ row, column }: any) => {
  if (column.field === 'name' || column.field === 'description') return
  eventbus.$emit('doubleClickTarget', row.key)
}

const editClosedEvent = async ({ row, column }: any) => {
  const field = column.field
  const cellValue = row[field]
  const oldCell: any = featureList.value.find((e) => e.key === row.key)
  if (!oldCell || cellValue === oldCell[field]) return
  oldCell[field] = cellValue
  const newFeatureList = cloneDeep(featureList.value)
  eventbus.$emit('changeLabelName', row.key, cellValue)
  if (row.id) {
    await addFeatureToCollection(row, false)
  } else {
    imagingPlanningStore.setFeatureList(newFeatureList)
  }
}

const removeFeature = (row: any) => {
  const newFeatureList = cloneDeep(featureList.value)
  const index = newFeatureList.findIndex((item) => item.key === row.key)
  newFeatureList.splice(index, 1)
  imagingPlanningStore.setFeatureList(newFeatureList)
  eventbus.$emit('removeEntityByRow', row)
}

const exportFeature = (row: any) => {
  const coordinates: any[] = []
  if (row.type === 'point') {
    const { longitude, latitude } = cartesianToDegrees(row.positions)
    coordinates.push({
      id: getRandomId(),
      longitude: longitude.toFixed(8),
      latitude: latitude.toFixed(8),
    })
  } else {
    row.positions.forEach((e: any) => {
      const { longitude, latitude } = cartesianToDegrees(e)
      coordinates.push({
        id: getRandomId(),
        longitude: longitude.toFixed(8),
        latitude: latitude.toFixed(8),
      })
    })
  }
  eventbus.$emit('exportCoordinates', coordinates)
}

onMounted(() => {
  eventbus.$on('scrollBottom', () => {
    setTimeout(() => {
      const lastRow = featureList.value[featureList.value.length - 1]
      xTableRef.value?.scrollToRow(lastRow)
    }, 200)
  })
  eventbus.$on('removeCollection', (id: string) => {
    const newFeatureList = cloneDeep(featureList.value)
    const feature = newFeatureList.find((e: any) => e.id === id)
    if (feature) {
      // @ts-ignore
      feature.id = ''
    }
    imagingPlanningStore.setFeatureList(newFeatureList)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('scrollBottom')
  eventbus.$off('removeCollection')
})

defineExpose({
  getCheckboxRecords: () => {
    return xTableRef.value?.getCheckboxRecords()
  },
  setCheckboxRow: (rows: any[], checked: boolean) => {
    if (xTableRef.value) {
      rows.forEach((row) => {
        xTableRef.value?.setCheckboxRow(row, checked)
      })
    }
  },
})
</script>

<style lang="scss" scoped></style>
