<template>
  <div class="footer-container">
    <Tooltip :content="isPeg ? '取消固定' : '固定'" placement="top">
      <Button text circle class="peg-button" @click="peg">
        <!-- 固定时高亮为主色，未固定为常规色 -->
        <Pin v-if="isPeg" :size="16" color="var(--icon-primary)" />
        <PinOff v-else :size="16" color="var(--icon-regular)" />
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
  width: 100%;
  flex-direction: column;
  gap: 8px;
  padding: 16px 0;
}

.peg-button {
  width: 32px;
  height: 32px;
  padding: 0;
}
</style>

