<template>
  <div class="flex flex-col gap-4">
    <div class="instruction-card">
      <!-- Header Section -->
      <div class="card-header">
        <div class="flex items-center gap-2">
          <div class="header-indicator"></div>
          <span class="header-title">
            {{ blockCategory.name || '无名称' }}
          </span>
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-container">
        <vxe-table
          border="inner"
          :data="blockCategory.instructionBlockCategoryDetailList || []"
          size="mini"
          align="center"
          :show-header="true"
          :row-config="{ isHover: true }"
          class="custom-table"
          max-height="300"
        >
          <vxe-column type="seq" title="序号" width="50" align="center" />

          <vxe-column title="星时偏移基准" min-width="120" align="center">
            <template #default="{ row }">
              {{ getTimeLabel(row.offsetTimeType) }}
            </template>
          </vxe-column>

          <vxe-column
            field="offsetTime"
            title="星时偏移量"
            min-width="100"
            align="center"
          />

          <vxe-column field="description" title="描述" min-width="180" />

          <vxe-column title="内容" min-width="250">
            <template #default="{ row }">
              <!-- 固定指令 -->
              <div v-if="row.instructionType === UserOptionType.FIXED_VALUE">
                <span class="fixed-value-badge">
                  {{ row.instructionOption }}
                </span>
              </div>

              <!-- 可选指令 -->
              <div
                v-else-if="
                  row.instructionType === UserOptionType.SELECTABLE_VALUE
                "
                class="w-full py-0.5"
              >
                <!-- 仅展示模式，使用 Input 模拟 -->
                <Input
                  disabled
                  size="small"
                  :model-value="userOptions[row.id]"
                  :placeholder="getPlaceholder(row)"
                  class="custom-input"
                  suffix-icon="ArrowDown"
                />
              </div>

              <!-- 用户自定义输入 -->
              <div
                v-else-if="row.instructionType === UserOptionType.INPUT_VALUE"
                class="w-full py-0.5"
              >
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
import { computed, ref } from 'vue'

import { Input } from '@monorepo/ui'

// 假设 ArrowDown 图标如果需要可能需要从某处导入，或者这里只是示意。
// 这里暂时不导入图标，Input 组件可能支持 string 类型的 suffix-icon 或者 slot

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
  let text = row.instructionDefault
    ? `选填，默认值：${row.instructionDefault}`
    : '必填'
  if (row.instructionType === UserOptionType.INPUT_VALUE) {
    text += ' (Hex)'
  }
  return text
}

// 初始化 userOptions 逻辑如果需要可以加在这里，类似于 DataDetail
</script>

<style scoped lang="scss">
/* 复用 InstructionDataDetail 的样式 */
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

.table-container {
  padding: 0;
}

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
