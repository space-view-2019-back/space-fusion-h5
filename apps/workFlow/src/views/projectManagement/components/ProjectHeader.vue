<template>
  <div class="flex h-[56px] items-center justify-between px-2">
    <div class="inline-flex">
      <span class="ml-3 leading-4">团队管理</span>
      <span
        class="ml-2 inline-block h-4 bg-(--fill-base) px-1 text-center leading-4"
      >
        {{ listCount }}
      </span>
    </div>
    <Button
      type="primary"
      circle
      @click="addProject"
      v-auth="['创建', useRoute()]"
    >
      <svg-icon icon-class="plus" size="16px" />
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
