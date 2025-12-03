<template>
  <div>
    <!-- 滑块组件 -->
    <template v-if="component === 'slider'">
      <el-slider
        :disabled="readonly"
        :max="5000"
        :step="100"
        v-model="selected[0]"
      />
    </template>

    <!-- 开关组件 -->
    <template v-else-if="component === 'switch'">
      <el-switch :disabled="readonly" v-model="selected[0]" />
    </template>

    <!-- 时间选择组件 -->
    <template v-else-if="component === 'dateTimePicker'">
      <el-date-picker
        :disabled="readonly"
        type="datetime"
        v-model="selected[0]"
        placeholder="选择日期时间"
        value-format="yyyy-MM-dd HH:mm:ss"
      />
    </template>

    <!-- select单选 -->
    <template v-else-if="component === 'select'">
      <el-select
        :disabled="readonly"
        v-model="selected[0]"
        placeholder="请选择配置"
      >
        <el-option
          v-for="item in options"
          :key="item.label"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </template>

    <!-- select多选 -->
    <template v-else-if="component === 'multipleSelect'">
      <el-select
        :disabled="readonly"
        multiple
        v-model="selected"
        placeholder="请选择配置"
      >
        <el-option
          v-for="item in options"
          :key="item.label"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </template>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { ref, watch } from 'vue'

import {
  ElDatePicker,
  ElOption,
  ElSelect,
  ElSlider,
  ElSwitch,
} from 'element-plus'

const props = defineProps<{
  component: string
  value: any[]
  options?: any[]
  readonly?: boolean
}>()

const emit = defineEmits(['update:value'])

const selected = ref<any[]>(cloneDeep(props.value))

watch(
  () => props.value,
  (val) => {
    if (JSON.stringify(val) !== JSON.stringify(selected.value)) {
      selected.value = cloneDeep(val)
    }
  }
)

watch(
  selected,
  (val) => {
    emit('update:value', val)
  },
  { deep: true }
)
</script>
