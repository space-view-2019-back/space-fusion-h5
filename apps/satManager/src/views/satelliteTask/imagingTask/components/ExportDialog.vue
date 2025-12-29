<template>
  <div class="export-dialog">
    <el-dialog
      v-model="dialogVisible"
      destroy-on-close
      append-to-body
      :modal="true"
      custom-class="dialog-custom-export-coordinates"
    >
      <template #header>
        <div class="title">导出</div>
      </template>
      <vxe-table
        show-overflow
        :row-config="{
          height: 30,
        }"
        align="center"
        :data="tableData"
        border="none"
        :height="270"
      >
        <vxe-column field="longitude" title="经度" />
        <vxe-column field="latitude" title="纬度" />
      </vxe-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button link @click="onCopy" icon="DocumentCopy">复制</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import eventbus from '@/utils/eventbus'

interface CoordinateItem {
  id: string
  longitude: string
  latitude: string
}

const dialogVisible = ref(false)
const tableData = ref<CoordinateItem[]>([])

const copyText = computed(() => {
  return tableData.value
    .map((item) => item.longitude + ',' + item.latitude)
    .join('\n')
})

const onCopy = () => {
  if (!copyText.value) {
    return
  }

  // 优先使用现代的 Clipboard API
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(copyText.value)
      .then(() => {
        ElMessage.success('坐标复制成功')
        dialogVisible.value = false
      })
      .catch((error) => {
        ElMessage.error(`复制失败: ${error}`)
      })
  } else {
    // 降级方案：使用传统的 execCommand 方法
    try {
      const textarea = document.createElement('textarea')
      textarea.value = copyText.value
      textarea.style.position = 'fixed'
      textarea.style.top = '0'
      textarea.style.left = '0'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      const successful = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (successful) {
        ElMessage.success('坐标复制成功')
        dialogVisible.value = false
      } else {
        ElMessage.error('复制失败，请手动复制')
      }
    } catch (error) {
      ElMessage.error(`复制失败: ${error}`)
    }
  }
}

onMounted(() => {
  eventbus.$on('exportCoordinates', (data: CoordinateItem[]) => {
    dialogVisible.value = true
    tableData.value = data
  })
})

onBeforeUnmount(() => {
  eventbus.$off('exportCoordinates')
})
</script>

<style lang="scss">
.dialog-custom-export-coordinates {
  width: 390px;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  padding: 8px;
  margin: 114px 76px auto auto;
  border-radius: 10px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .vxe-table {
      color: #fff;
      .vxe-table--render-wrapper {
        background: transparent !important;
      }
      .vxe-table--header-wrapper {
        background: transparent !important;
      }
      .vxe-table--body-wrapper {
        background: transparent !important;
        .vxe-table--body {
          background: transparent !important;
        }
      }
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: #c7c5c5;
      }
    }
  }
  .el-dialog__footer {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .el-button {
      padding: 4px;
      color: #6dffe9;
      &:hover {
        color: lighten($color: #6dffe9, $amount: 10);
      }
    }
  }
}
</style>
