<template>
  <div class="footer-container">
    <Tooltip :content="isPeg ? '取消固定' : '固定'" placement="top">
      <Button
        class="peg-button"
        :class="[isPeg ? 'active-peg-button' : '']"
        @click="peg"
      >
        <Pin v-if="isPeg" :size="16" color="var(--icon-primary)" />
        <PinOff v-else :size="16" color="var(--icon-primary)" />
      </Button>
    </Tooltip>
  </div>
</template>

<script lang="ts" setup>
import { Pin, PinOff } from 'lucide-vue-next'

import { Button, Tooltip } from '@monorepo/ui'

defineProps({
  isPeg: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['peg'])
const peg = () => {
  emit('peg')
}
</script>

<style lang="scss" scoped>
.footer-container {
  margin-top: 16px;
  display: inline-flex;
  width: 100%;
  flex-direction: column;
  gap: 8px;
  padding: 16px 0;
}

.peg-button {
  width: 16px;
  height: 16px;
  padding: 0;
  margin-left: 13px;
  background-color: var(--fill-dark);
  border: none !important;
  border-radius: 2px;

  &:hover {
    background-color: var(--fill-dark) !important;
  }

  &.active-peg-button {
    background-color: var(--fill-dark) !important;
  }
}
</style>
