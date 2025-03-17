<template>
  <div class="h-[calc(100%-68px)] overflow-auto">
    <Waterfall
      :lazyload="true"
      :breakpoints="breakpoints"
      :gutter="12"
      :list="list"
      :column-count="6"
    >
      <template #default="{ item }">
        <div class="card_content">
          <ProjectListItem :listItem="item" />
        </div>
      </template>
    </Waterfall>
  </div>
</template>

<script setup lang="ts">
import { Waterfall } from 'vue-waterfall-plugin-next'
import 'vue-waterfall-plugin-next/dist/style.css'

import { onMounted, ref } from 'vue'

import { eventbus } from '@monorepo/utils'

import { ProjectItem } from '@/api/sat-basic/types/TeamModelTypes'

import ProjectListItem from '../components/ProjectListItem.vue'

export interface Project {
  index: number
}

onMounted(() => {
  eventbus.$emit('updateProjectList')
})

defineProps({
  list: {
    type: Array as () => ProjectItem[],
    default: () => [],
  },
})

const breakpoints = ref({
  2500: {
    //当屏幕宽度小于等于3000
    rowPerView: 7, // 一行8图
  },
  2200: {
    //当屏幕宽度小于等于3000
    rowPerView: 6, // 一行8图
  },
  1800: {
    //当屏幕宽度小于等于1800
    rowPerView: 5, // 一行6图
  },
  1200: {
    //当屏幕宽度小于等于1200
    rowPerView: 4,
  },
  500: {
    //当屏幕宽度小于等于500
    rowPerView: 2,
  },
})
</script>

<style lang="scss" scoped>
.waterfall-list {
  background: unset;
}
</style>
