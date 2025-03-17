<template>
  <div class="h-full w-full !overflow-y-auto bg-slate-600">
    <h1 class="my-8 text-center text-4xl text-[#a9dfd8]">卫星运管系统首页</h1>
    <BaseDialog v-model:visible="visible" showFullScreen showDelete>
      <div v-for="item in 20" :key="item" class="my-4 h-14 bg-slate-500">
        {{ item }}
      </div>
    </BaseDialog>
    <div class="flex justify-center">
      <Button type="primary" @click="visible = true">打开Dialog</Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import { BaseDialog, Button } from '@monorepo/ui'

import { useAppStore } from '@/store'

const appStore = useAppStore()
appStore.getSatelliteGroup()

appStore.setConstellationPageHeaderVisible(true)

const visible = ref(false)
</script>
