<template>
  <div class="switch-buttons" :class="{ 'is-last-step': currentStep === 2 }">
    <div class="first-item" @click="handleSwitchStep(1)">
      <span>1</span>
      <span :class="{ 'text-(--primary-color)': currentStep === 1 }">
        {{ first }}
      </span>
    </div>
    <div class="arrow-line"></div>
    <div class="last-item" @click="handleSwitchStep(2)">
      <span>2</span>
      <span :class="{ 'text-(--primary-color)': currentStep === 2 }">
        {{ second }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  first?: string
  second?: string
  currentStep?: number
}

withDefaults(defineProps<Props>(), {
  first: '第一步',
  second: '第二步',
  currentStep: 1,
})

const emit = defineEmits<{
  (e: 'switchStep', step: number): void
}>()

const handleSwitchStep = (step: number) => {
  emit('switchStep', step)
}
</script>

<style lang="scss" scoped>
.switch-buttons {
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .first-item,
  .last-item {
    display: flex;
    align-items: center;
    color: var(--text-placeholder);
    cursor: pointer;
    span:first-child {
      display: block;
      font-size: 12px;
      text-align: center;
      width: 16px;
      height: 16px;
      line-height: 15px;
      border: 1px solid var(--text-placeholder);
      margin-right: 6px;
    }
  }
  .first-item {
    span:first-child {
      color: var(--primary-color);
      border-color: var(--primary-color);
    }
  }
  .arrow-line {
    position: relative;
    height: 1px;
    width: 153px;
    background-color: var(--text-placeholder);
    margin: 0 16px;
    &::before {
      content: '';
      position: absolute;
      left: 0px;
      top: -2px;
      width: 6px;
      height: 6px;
      background-color: var(--primary-color);
      border-radius: 50%;
    }
    &::after {
      content: '';
      position: absolute;
      right: -2px;
      top: -3px;
      width: 0;
      height: 0;
      border-top: 4px solid transparent; /* 上边框透明 */
      border-bottom: 3px solid transparent; /* 下边框透明 */
      border-left: 7px solid var(--text-placeholder); /* 左边框黑色 */
    }
  }
}
.is-last-step {
  .first-item {
    span:first-child {
      color: var(--text-placeholder);
      border-color: var(--text-placeholder);
    }
  }
  .arrow-line {
    background-color: var(--primary-color);
    &::before {
      background-color: var(--text-placeholder);
    }
    &::after {
      border-left: 7px solid var(--primary-color); /* 左边框黑色 */
    }
  }
  .last-item {
    span:first-child {
      color: var(--primary-color);
      border-color: var(--primary-color);
    }
  }
}
</style>
