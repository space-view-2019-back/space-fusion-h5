<template>
  <div class="search-panel">
    <FormLabel
      label="卫星"
      pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
      pickerLabelClass="mr-[10px]"
      style="width: calc(100% - 200px) !important"
    >
      <div ref="cascaderContainerRef" class="w-full">
        <Cascader
          v-model="selectedSatellitesForDisplay"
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
    <div class="w-200px">
      <FormLabel
        label="遥测类型"
        pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[10px]"
        style="width: 100% !important"
      >
        <div
          class="flex w-[100px] items-center justify-center rounded-br-[4px] border border-(--form-border)"
        >
          <Switch
            v-model="telemetryType"
            inline-prompt
            active-text="实时"
            inactive-text="延时"
          />
        </div>
      </FormLabel>
    </div>
    <div class="w-200px">
      <FormLabel
        label="显示类型"
        pickerLabelTextClass=" w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[10px]"
        style="width: 100% !important"
      >
        <div
          class="flex w-[100px] items-center justify-center rounded-br-[4px]"
        >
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
          />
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
  InputNumber,
  Select,
  SelectOption,
  Switch,
} from '@monorepo/ui'

import { useSearchPanel } from '../hooks/useSearchPanel'

const {
  AITStore,
  telemetryType,
  selectedSatellitesForDisplay,
  cascaderContainerRef,
  authedSatellite,
  maxTags,
  telemetryFrameLength,
  handleShowTypeChange,
  setSatelliteMultiSelectList,
} = useSearchPanel()

onMounted(() => {
  AITStore.setShowType('rawValue')
})
</script>

<style scoped lang="scss">
.search-panel {
  display: flex;
  min-height: 50px;
  width: 100%;
  justify-content: space-between;
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  background: var(--fill-dark);
  padding: 10px 12px;
  user-select: none;
}
</style>
