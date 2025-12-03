<template>
  <div class="flex flex-col gap-4">
    <div
      v-for="(
        categoryType, index
      ) in blockCategory.dataBlockInstructionCategoryTypeList"
      :key="categoryType.id || index"
      class="instruction-card"
    >
      <!-- Header Section -->
      <div class="card-header">
        <div class="flex items-center gap-2">
          <div class="header-indicator"></div>
          <span class="header-title">
            {{ categoryType.description || '无描述' }}
          </span>
        </div>

        <!-- Meta Info Grid -->
        <div class="meta-grid">
          <div class="meta-badge meta-badge-primary">
            <span class="meta-label">虚拟信道号</span>
            <span class="meta-value mono">
              {{ categoryType.channelCode }}
            </span>
          </div>
          <div class="meta-badge meta-badge-secondary">
            <span class="meta-label">星时偏移基准</span>
            <span class="meta-value">
              {{ getTimeLabel(categoryType.offsetTimeType) }}
            </span>
          </div>
          <div class="meta-badge meta-badge-tertiary">
            <span class="meta-label">星时偏移量</span>
            <span class="meta-value mono">
              {{ categoryType.offsetTime }}
            </span>
          </div>
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-container">
        <vxe-table
          border="inner"
          :data="categoryType.dataBlockType?.dataBlockTypeDetailList || []"
          size="mini"
          align="center"
          :show-header="true"
          :row-config="{ isHover: true }"
          class="custom-table"
          max-height="300"
        >
          <vxe-column type="seq" title="序号" width="50" align="center" />
          <vxe-column
            field="byteOffset"
            title="字节偏移量"
            min-width="90"
            align="center"
          />
          <vxe-column
            field="byteLength"
            title="字节长度"
            min-width="80"
            align="center"
          />
          <vxe-column field="description" title="描述" min-width="180" />
          <vxe-column title="内容" min-width="250">
            <template #default="{ row }">
              <!-- 固定数据块 -->
              <div v-if="row.valueType === UserOptionType.FIXED_VALUE">
                <span class="fixed-value-badge">
                  {{ row.valueOption }}
                </span>
              </div>

              <!-- 可选/自定义数据块 -->
              <div v-else class="w-full py-0.5">
                <Input
                  disabled
                  size="small"
                  :model-value="userOptions[row.id]"
                  :placeholder="getPlaceholder(row)"
                  class="custom-input"
                />
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { Input } from '@monorepo/ui'

const props = defineProps<{
  data: any
}>()

const UserOptionType = {
  FIXED_VALUE: 1,
  SELECTABLE_VALUE: 2,
  INPUT_VALUE: 3,
}

const blockCategory = computed(() => props.data || {})
const userOptions = ref<any>({})

const timeMap: Record<number, string> = {
  1: '任务开始时间',
  2: '任务结束时间',
}

const getTimeLabel = (val: number) => timeMap[val] || val

const getPlaceholder = (row: any) => {
  let text = row.valueDefault ? `选填，默认值：${row.valueDefault}` : '必填'
  if (row.valueType === UserOptionType.INPUT_VALUE) {
    text += ' (Hex)'
  }
  return text
}

watch(
  () => props.data,
  (val) => {
    if (val?.dataBlockInstructionCategoryTypeList) {
      val.dataBlockInstructionCategoryTypeList.forEach((cat: any) => {
        cat.dataBlockType?.dataBlockTypeDetailList?.forEach((item: any) => {
          // 这里可以根据需要初始化 userOptions
        })
      })
    }
  },
  { immediate: true, deep: true }
)
</script>

<style scoped lang="scss">
/* 卡片容器 */
.instruction-card {
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--border-lighter);
  background-color: var(--fill-base);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }
}

/* 卡片头部 */
.card-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-lighter);
  background: linear-gradient(
    135deg,
    var(--primary-color-9) 0%,
    var(--fill-light) 100%
  );
}

.header-indicator {
  width: 4px;
  height: 20px;
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    var(--primary-color) 0%,
    var(--el-color-primary) 100%
  );
}

.header-title {
  font-weight: 600;
  font-size: 14px;
  color: var(--text-primary);
}

/* 元信息网格 */
.meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
}

.meta-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 6px;
  background-color: var(--fill-base);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  border: 1px solid var(--border-lighter);

  &:hover {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

.meta-badge-primary {
  border-color: var(--primary-color-8);

  .meta-value {
    color: var(--primary-color);
  }
}

.meta-badge-secondary {
  border-color: var(--primary-color-8);

  .meta-value {
    color: var(--el-color-primary);
  }
}

.meta-badge-tertiary {
  border-color: var(--warning-color-8);

  &:hover {
    background-color: var(--warning-color-9);
  }

  .meta-value {
    color: var(--warning-color);
  }
}

.meta-label {
  color: var(--text-regular);
}

.meta-value {
  font-weight: 600;

  &.mono {
    font-family:
      ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Monaco, Consolas,
      monospace;
  }
}

/* 表格容器 */
.table-container {
  padding: 0;
}

/* 表格样式 */
.custom-table {
  :deep(.vxe-table--header) {
    background: linear-gradient(
      180deg,
      var(--fill-light) 0%,
      var(--fill-base) 100%
    );

    .vxe-header--column {
      color: var(--text-regular);
      font-weight: 600;
      font-size: 13px;
    }
  }

  :deep(.vxe-body--column) {
    color: var(--text-primary);
  }

  :deep(.vxe-table--render-default .vxe-body--row.row--hover) {
    background-color: var(--fill-light) !important;
    transition: background-color 0.15s ease;
  }
}

/* 固定值徽章 */
.fixed-value-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  background-color: var(--tag-bg-success-9);
  border: 1px solid var(--tag-border-success);
  font-family:
    ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 500;
  color: var(--success-color);
}

.badge-icon {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

/* 自定义输入框样式 */
.custom-input {
  :deep(.el-input__inner) {
    background-color: var(--custom-input-bg);
    border-color: var(--custom-input-border);
    color: var(--text-regular);

    &::placeholder {
      color: var(--text-placeholder);
    }
  }
}
</style>
