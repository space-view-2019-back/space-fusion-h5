<template>
  <div class="mt-1 flex h-[56px] items-center justify-between px-2">
    <div class="inline-flex text-[#e7eff9]">
      <span class="leading-4">团队管理</span>
      <span
        class="ml-2 inline-block h-4 bg-[#3d3c40] px-1 text-center leading-4"
      >
        {{ listCount }}
      </span>
    </div>
    <Button
      class="round-button"
      @click="addProject"
      v-auth="['创建', useRoute()]"
    >
      <svg-icon icon-class="plus" size="16px" color="#e7eff9" />
    </Button>
  </div>
</template>

<script lang="ts" setup>
import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button } from '@monorepo/ui'

import { PageTypeEnum } from '@/api/sat-basic/types/TeamModelTypes'
import { useProject } from '@/store'

defineProps({
  listCount: {
    type: Number,
    default: 0,
  },
})

const project = useProject()

const addProject = () => {
  project.setPageType(PageTypeEnum.TAB)
  project.setCurrentTab('0')
}
</script>

<style lang="scss" scoped>
:deep(.round-button) {
  padding: 8px;
  background-color: #232227 !important;
  border: 1px solid #232227 !important;
  border-radius: 50%;
  transform: scale(0.9);
}
</style>
