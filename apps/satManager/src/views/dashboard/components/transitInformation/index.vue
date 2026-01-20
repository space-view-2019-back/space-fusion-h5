<template>
  <div class="transit-information-container">
    <TransitTable v-if="height > 0" :height="height" />
    <TransitInformationDetail />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import TransitInformationDetail from './TransitInformationDetail.vue'
import TransitTable from './TransitTable.vue'

const height = ref(0)

const getHeight = () => {
  const container = document.querySelector('.transit-information-container')
  if (container) {
    height.value = container.clientHeight - 36 - 37 // 36-padding 37-title
  } else {
    setTimeout(() => {
      getHeight()
    }, 20)
  }
}

onMounted(() => {
  getHeight()
  window.addEventListener('resize', getHeight)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', getHeight)
})
</script>

<style lang="scss" scoped>
.transit-information-container {
  position: absolute;
  width: calc(100% - 32px);
  height: calc(100vh - 72px);
  padding: 16px;
  left: 0;
  top: 0;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  margin-top: 72px;
  z-index: 999;
  display: flex;
  align-items: stretch;
  .placeholder {
    padding: 20px;
    color: #fff;
    text-align: center;
    width: 100%;
  }
}
</style>
