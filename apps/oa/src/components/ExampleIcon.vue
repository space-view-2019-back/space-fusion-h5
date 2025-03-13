<template>
  <div class="icon-demo">
    <h2>SVG 图标示例</h2>
    <div class="icon-list">
      <div class="icon-item">
        <SvgIcon icon-class="example-icon" />
        <span>示例图标</span>
      </div>
      <div class="icon-item">
        <SvgIcon iconClass="sun" color="#fff" className="icon-spin" />
        <SvgIcon iconClass="moon" color="#fff" />
        <span>旋转图标</span>
      </div>
      <div class="icon-item">
        <SvgIcon iconClass="sun" size="2em" color="#fff" />
        <span>大图标</span>
      </div>
    </div>
    <Button @click="visible = true">打开弹窗</Button>
    <BaseDialog :visible="visible">
      <template #default>
        <div>123</div>
      </template>
    </BaseDialog>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import { BaseDialog, Button } from '@monorepo/ui'

const visible = ref(false)
</script>

<style scoped>
.icon-demo {
  padding: 20px;
}

.icon-list {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
</style>
