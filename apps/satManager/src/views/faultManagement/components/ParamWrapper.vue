<template>
  <div class="mt-[8px] flex h-[calc(100%-8px)] gap-[8px]">
    <PackageList :pkg-id="currentPkgId" @change="change" />
    <ParamConfig />
  </div>
</template>
<script lang="ts" setup>
import { computed } from 'vue'

import PackageList from '@/components/PackageList.vue'

import { useFaultManagementStore } from '@/store'

import ParamConfig from './ParamConfig.vue'

const FMStore = useFaultManagementStore()

const currentPkgId = computed(() => FMStore.currentPkgId)

const change = (v: string) => {
  FMStore.setCurrentPkgId(v)
}
</script>
