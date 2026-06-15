<template>
  <div class="param-select-panel flex shrink-0 bg-(--fill-dark)">
    <!-- 遥测包 -->
    <div class="package-list mr-[8px] flex w-[180px] flex-col px-[8px]">
      <div class="flex h-[40px] items-center leading-[40px] select-none">
        <div class="flex-1">遥测包</div>
        <div class="text-[#8E8E8E]">
          <span>{{ selectedPackageCount }}</span>
          /
          <span>{{ totalPackageCount }}</span>
        </div>
      </div>
      <div class="filter-package relative mb-[8px]">
        <Input
          :modelValue="packageSearchText"
          @update:model-value="emit('update:packageSearchText', $event)"
          placeholder="请输入遥测包名称"
        />
      </div>
      <div :style="{ height: containerHeight - 90 + 'px', overflow: 'auto' }">
        <div
          v-for="item in satelliteParamList"
          :key="item.v"
          class="flex items-center py-[4px]"
        >
          <Checkbox
            v-model="item.checked"
            :binary="true"
            :inputId="item.v"
            :indeterminate="
              Boolean(
                getPackSelectedCount?.(item.v) > 0 &&
                  getPackSelectedCount?.(item.v) < item.c?.length &&
                  !item.checked
              )
            "
            @change="emit('toggle-package-all', item, item.checked)"
          />
          <div
            class="max-w-[120px] cursor-pointer overflow-hidden text-xs text-ellipsis whitespace-nowrap"
            :class="{
              'text-blue-500': !isSearchMode && currentPackage?.v === item.v,
            }"
            @click.stop="emit('switch-package', item)"
          >
            {{ item.l }}
          </div>
        </div>
      </div>
    </div>

    <!-- 遥测参数 -->
    <div class="param-content w-[350px]">
      <div class="constellation-satellite-title flex items-center">
        <div class="flex-1">遥测参数</div>
        <div class="text-[#8E8E8E]">
          <span>{{ selectedCount }}</span>
          /
          <span>{{ totalCount }}</span>
        </div>
      </div>
      <div class="filter-satellite relative">
        <Input
          :modelValue="paramSearchText"
          @update:model-value="emit('update:paramSearchText', $event)"
          placeholder="请输入参数代号/名称（支持跨包搜索）"
        />
      </div>
      <vxe-table
        border="none"
        :data="paramList"
        :height="containerHeight - 100"
        :scroll-y="{ enabled: true, gt: 0 }"
        :row-config="{ height: 38, isHover: true }"
        @cell-click="handleCellClick"
        :show-header="true"
        size="mini"
      >
        <vxe-column width="40" align="center" fixed="left">
          <template #default="{ row }">
            <Checkbox
              v-model="row.checked"
              :binary="true"
              @change="emit('toggle-param', row, row.checked)"
              @click.stop
            />
          </template>
        </vxe-column>
        <vxe-column title="参数代号" width="80" show-overflow align="center">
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
</template>

<script setup lang="ts">
import type { ParamAssignInfo } from '@common/api/sat-basic/constellation'

import { Checkbox, Input } from '@monorepo/ui'

interface Props {
  satelliteParamList: Array<ParamAssignInfo & { checked?: boolean; c?: any[] }>
  currentPackage: (ParamAssignInfo & { checked?: boolean; c?: any[] }) | null
  paramList: any[]
  packageSearchText: string
  paramSearchText: string
  containerHeight: number
  selectedCount: number
  totalCount: number
  selectedPackageCount?: number
  totalPackageCount?: number
  getPackSelectedCount?: (packV: string) => number
  isSearchMode?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:packageSearchText': [val: string]
  'update:paramSearchText': [val: string]
  'switch-package': [pack: ParamAssignInfo]
  'toggle-package-all': [pack: ParamAssignInfo, checked: boolean]
  'toggle-param': [param: any, checked: boolean]
  'cell-click': [{ row: any; column: any }]
}>()

/** 点击行切换选中 */
const handleCellClick = ({ row, column }: any) => {
  if (column.type === 'seq' || column.type === 'checkbox' || !column.title) {
    return
  }
  row.checked = !row.checked
  emit('toggle-param', row, row.checked)
}
</script>

<style scoped lang="scss">
.param-select-panel {
  :deep(.el-input__wrapper) {
    border: 0 !important;
    box-shadow: none !important;
    border-bottom: 1px solid var(--border-dark) !important;
  }

  .package-list {
    border-right: 1px solid var(--border-dark);
  }

  .param-content {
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
      }
    }
  }
}
</style>
