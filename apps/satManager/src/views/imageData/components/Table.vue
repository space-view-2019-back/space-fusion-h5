<template>
  <div class="h-[calc(100%-36px)]" ref="tableRef">
    <vxe-table
      ref="xTable"
      show-overflow
      :height="height - 10"
      :data="tableData"
      :loading="loading"
      :row-config="{ useKey: true, keyField: 'id', isHover: true, height: 64 }"
      align="center"
      class="custom-table"
    >
      <vxe-column type="seq" title="序号" width="60" />

      <vxe-column field="sateName" title="卫星名称" min-width="120" />
      <vxe-column field="dataSource" title="数据来源" min-width="100" />

      <vxe-column field="imageId" title="图片ID" min-width="100" />

      <vxe-column title="图片" min-width="100">
        <template #default="{ row }">
          <el-image
            v-if="row.imageUrl"
            :src="row.imageUrl"
            fit="cover"
            class="h-[48px] w-[48px] cursor-pointer rounded"
            @click="openImagePreview(row.imageUrl)"
          />
          <span v-else class="text-(--text-secondary)">-</span>
        </template>
      </vxe-column>

      <vxe-column field="createTime" title="创建时间" min-width="160" />

      <vxe-column field="imageTime" title="成像时间" min-width="160" />

      <vxe-column title="数据时间" min-width="280">
        <template #default="{ row }">
          {{ formatDataTime(row.startTime, row.endTime) }}
        </template>
      </vxe-column>

      <vxe-column field="imagePkgTotal" title="图片包数" min-width="90" />

      <vxe-column title="是否完整" min-width="90">
        <template #default="{ row }">
          <el-tag
            effect="plain"
            :type="row.complete ? 'success' : 'warning'"
            size="small"
          >
            {{ row.complete ? '完整' : '不完整' }}
          </el-tag>
        </template>
      </vxe-column>

      <vxe-column title="异常描述" min-width="100">
        <template #default="{ row }">
          <Button
            v-if="row.errorDesc && row.errorDesc.length > 80"
            link
            type="primary"
            size="small"
            @click="openErrorDesc(row.errorDesc)"
          >
            详情
          </Button>
          <span v-else class="text-(--text-secondary)">-</span>
        </template>
      </vxe-column>
    </vxe-table>

    <ImagePreviewDialog v-model="previewVisible" :image-url="previewUrl" />
    <ErrorDescDialog v-model="errorDescVisible" :content="errorDescContent" />
  </div>
</template>

<script setup lang="ts">
import type { BParamImage } from '@satManager/api/generated/sat-basic/models/bparam-image'
import { useElementSize } from '@vueuse/core'

import { ref } from 'vue'

import { ElImage, ElTag } from 'element-plus'

import { Button } from '@monorepo/ui'

import ErrorDescDialog from './ErrorDescDialog.vue'
import ImagePreviewDialog from './ImagePreviewDialog.vue'

defineProps<{
  tableData: BParamImage[]
  loading: boolean
}>()

const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

const previewVisible = ref(false)
const previewUrl = ref('')

const errorDescVisible = ref(false)
const errorDescContent = ref('')

const formatDataTime = (startTime?: string, endTime?: string) => {
  if (!startTime && !endTime) return '-'
  return `${startTime || '-'} - ${endTime || '-'}`
}

const openImagePreview = (url: string) => {
  previewUrl.value = url
  previewVisible.value = true
}

const openErrorDesc = (content: string) => {
  errorDescContent.value = content
  errorDescVisible.value = true
}
</script>

<style scoped lang="scss">
.custom-table {
  :deep(.vxe-body--row) {
    .el-image {
      display: inline-flex;
      vertical-align: middle;
    }
  }
}
</style>
