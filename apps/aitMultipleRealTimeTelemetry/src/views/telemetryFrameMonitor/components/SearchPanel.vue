<template>
  <div class="search-panel">
    <!-- 卫星选择 -->
    <FormLabel
      label="卫星"
      pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
      pickerLabelClass="mr-[10px]"
      style="width: calc(100% - 200px) !important"
    >
      <div ref="cascaderContainerRef" class="w-full">
        <Cascader
          v-model="AITStore.satelliteIds"
          :options="authedSatellite"
          :props="{ multiple: true, expandTrigger: 'hover' }"
          clearable
          filterable
          collapse-tags
          :show-all-levels="false"
          :max-collapse-tags="maxTags"
          style="width: 100% !important"
          tag-type="primary"
          placeholder="请选择卫星"
          @change="setSatelliteMultiSelectList"
        />
      </div>
    </FormLabel>

    <!-- 遥测帧长度（输入框适当加宽，保持与其他筛选项一致的样式体系） -->
    <div class="w-[260px]">
      <FormLabel
        label="行长度"
        pickerLabelTextClass="w-[60px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[10px]"
        style="width: 100% !important"
      >
        <div
          class="flex w-[120px] items-center justify-center rounded-br-[4px]"
        >
          <InputNumber
            v-model="telemetryFrameLength"
            placeholder="请输入长度"
            clearable
            size="small"
          />
        </div>
      </FormLabel>
    </div>

    <!-- 显示类型 -->
    <div class="w-[200px]">
      <FormLabel
        label="显示类型"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[10px]"
        style="width: 100% !important"
      >
        <div class="flex w-[100px] items-center justify-center">
          <Select
            v-model="AITStore.showType"
            disabled
            @change="handleShowTypeChange"
          >
            <SelectOption value="paramValue" label="工程值" />
            <SelectOption value="rawValue" label="源码值" />
            <SelectOption
              value="paramValueAndRawValue"
              label="工程值 + 源码值"
            />
          </Select>
        </div>
      </FormLabel>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

import {
  Cascader,
  FormLabel,
  Input,
  InputNumber,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { useSearch } from '../hooks/useSearch'

defineOptions({
  name: 'SearchPanel',
})

const {
  cascaderContainerRef,
  telemetryType,
  telemetryFrameLength,
  authedSatellite,
  maxTags,
  AITStore,
  setSatelliteMultiSelectList,
  handleShowTypeChange,
  init,
} = useSearch()

onMounted(() => {
  init()
})
</script>

<style scoped lang="scss">
.search-panel {
  display: flex;
  min-height: 50px;
  justify-content: space-between;
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  background: var(--fill-dark);
  padding: 12px;
}
</style>
