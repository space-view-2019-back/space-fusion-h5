<template>
  <div v-if="dialogVisible" class="favorite-list-dialog">
    <div class="dialog-header">
      <span class="dialog-title">收藏列表</span>
      <el-button link size="small" @click="closeDialog" :icon="CloseBold" />
    </div>
    <div class="dialog-body">
      <el-input
        v-model="address"
        class="mb-2"
        placeholder="根据名称搜索收藏点"
        clearable
        @input="handleSearch"
      >
        <template #suffix>
          <SvgIcon icon-class="search" size="20" />
        </template>
      </el-input>

      <vxe-table
        ref="xTableRef"
        align="center"
        :max-height="200"
        show-overflow
        border="none"
        :row-config="{ height: 28 }"
      >
        <vxe-column field="name" title="名称" min-width="100" />
        <vxe-column field="type" title="类型" min-width="80" />
        <vxe-column field="area" title="区域面积 (Km²)" min-width="100" />
        <vxe-column title="操作" min-width="86">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="addToEarth(row)"
            >
              添加
            </el-button>
            <el-popconfirm
              :title="`确定删除 ${row.name} 收藏吗？`"
              @confirm="remove(row)"
            >
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CloseBold } from '@element-plus/icons-vue'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import eventbus from '@/utils/eventbus'
import { targetRegionApi } from '@/utils/generatedRequest'

interface TargetRegion {
  id: string
  key: string
  name: string
  type: string
  area?: number
  regionInfo?: string
  positions?: any
}

const xTableRef = ref()
const dialogVisible = ref(false)
const address = ref('')
const gridData = ref<TargetRegion[]>([])

const handleSearch = () => {
  if (address.value) {
    const filteredData = gridData.value.filter((e) =>
      e.name.toLowerCase().includes(address.value.toLowerCase())
    )
    xTableRef.value?.loadData(filteredData)
  } else {
    xTableRef.value?.loadData(gridData.value)
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  eventbus.$emit('cancelActiveToolByKey', 'handlerCollection')
}

const toggleDialogVisible = async () => {
  dialogVisible.value = !dialogVisible.value
  if (dialogVisible.value) {
    await getTargetRegionList()
  }
}

/**
 * 获取收藏列表
 */
const getTargetRegionList = async () => {
  if (!dialogVisible.value) return
  try {
    const {
      data: { status, info },
    } = await targetRegionApi.targetRegionControllerList()
    if (status) {
      gridData.value = (info as any[])?.map((e: any) => {
        const target: TargetRegion = {
          ...e,
          key: e.id,
        }
        if (e.regionInfo) {
          target.positions = JSON.parse(e.regionInfo)
        }
        return target
      })
      handleSearch()
    }
  } catch (error) {
    console.error('获取收藏列表失败:', error)
  }
}

/**
 * 添加到目标选择
 */
const addToEarth = (feature: TargetRegion) => {
  eventbus.$emit('addNewFeatureToEarth', feature)
}

/**
 * 删除收藏
 */
const remove = async (e: TargetRegion) => {
  try {
    const {
      data: { status },
    } = await targetRegionApi.targetRegionControllerRemove(e.id)
    if (status) {
      ElMessage.success('删除收藏成功')
      await getTargetRegionList()
      eventbus.$emit('removeCollection', e.id)
    }
  } catch (error) {
    ElMessage.error('删除收藏失败')
  }
}

onMounted(() => {
  eventbus.$on('toggleFavoriteListDialog', toggleDialogVisible)
  eventbus.$on('getTargetRegionList', getTargetRegionList)
})

onBeforeUnmount(() => {
  eventbus.$off('toggleFavoriteListDialog')
  eventbus.$off('getTargetRegionList')
})
</script>

<style lang="scss" scoped>
.favorite-list-dialog {
  position: absolute;
  left: 80px;
  top: 92px;
  width: 520px;
  padding: 8px;
  z-index: 10;
  border-radius: 10px;
  background: var(--fill-blank);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 37px;
    .dialog-title {
      height: calc(100% - 16px);
      display: inline-block;
      padding: 8px 16px;
      font-size: 12px;
      border-radius: 8px 8px 0px 0px;
    }
  }

  .dialog-body {
    padding: 16px;
  }
}
</style>
