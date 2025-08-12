<template>
  <div class="select">
    <div class="left" @click="setValue(-1)">
      <el-icon size="12px"><ArrowLeftBold color="var(--working)" /></el-icon>
    </div>
    <el-select
      @visible-change="EventVisible"
      v-model="value"
      placeholder="Select"
      size="small"
    >
      <el-option
        v-for="item in props.options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <div class="right" @click="setValue(1)">
      <el-icon size="12px"><ArrowRightBold color="var(--working)" /></el-icon>
    </div>
    <div class="icon" :class="{ icon90: rotate }">
      <el-icon size="12px"><CaretTop color="var(--working)" /></el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeftBold,
  ArrowRightBold,
  CaretTop,
} from '@element-plus/icons-vue'

import { defineProps, ref, watch, withDefaults } from 'vue'

type PropsType = {
  value: number
  options: { label: string | number; value: number | string }[]
  min?: number
  max?: number
}
const props = withDefaults(defineProps<PropsType>(), {
  value: 0,
  options: () => [],
})

const Emits = defineEmits(['changeValue'])

const value = ref(props.value)

const rotate = ref(false)
const EventVisible = (visible: boolean) => {
  rotate.value = visible
}

watch(
  () => [value.value],
  () => {
    Emits('changeValue', value.value)
  }
)

watch(
  () => [props.value],
  () => {
    value.value = props.value
  }
)

const setValue = (target: number) => {
  if (props.min) {
    if (value.value + target < props.min) {
      return
    }
  }
  if (props.max) {
    if (value.value + target > props.max) {
      return
    }
  }
  if (value.value == 1 && target == -1) {
    return
  }
  if (value.value == props.options.length && target == 1) {
    return
  }
  value.value = Number(value.value) + Number(target)
}
</script>

<style scoped lang="scss">
:deep(.el-select) {
  width: 97px;
  height: 28px;
  border-radius: 4px;
  background-color: var(--fill-base);
  border: 1px solid var(--form-border);

  .el-select__wrapper {
    padding: 0;
    margin-top: 2px;
    box-shadow: none;
    background-color: var(--fill-base);
  }

  .el-select__selected-item {
    font-weight: 500;
    color: var(--working);

    span {
      margin-left: 16px;
    }
  }

  .el-select__icon {
    display: none;
  }
}

.select {
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
  margin-left: 20px;

  .icon {
    position: absolute;
    top: 50%;
    right: 45px;
    width: 14px;
    height: 14px;
    line-height: 14px;
    pointer-events: none;
    transition: transform 0.3s;
    transform: translateY(-50%) rotate(180deg);
  }

  // 旋转icon
  .icon90 {
    transform: translateY(-50%) rotate(360deg);
  }

  .left,
  .right {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    line-height: 28px;
    margin-right: 1px;
    font-size: 12px;
    cursor: pointer;
    background-color: var(--fill-base);
    border-radius: 6px 0 0 6px;
    border: 1px solid var(--form-border);

    i {
      width: 12px;
      height: 12px;
      font-size: 12px;
    }
  }

  .right {
    margin: 0;
    margin-left: 1px;
    border-radius: 0 6px 6px 0;
  }
}
</style>
