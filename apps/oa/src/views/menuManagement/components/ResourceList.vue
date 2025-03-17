<template>
  <div class="flex flex-1 rounded-r-2xl bg-[#1c1e23]">
    <div class="my-2 h-[calc(100%-16px)] w-1 bg-[#232227]"></div>
    <div class="flex-1 p-2">
      <div class="flex h-10 items-center">
        <span class="text-base text-[#8e8e8e]">资源</span>
        <Button
          class="round-button ml-2"
          @click="addResource"
          v-auth="['新增或更新资源', useRoute()]"
        >
          <svg-icon icon-class="plus" size="14px" color="#e7eff9" />
        </Button>
      </div>
      <div class="h-[calc(100%-40px)] overflow-auto">
        <Waterfall
          :lazyload="false"
          :breakpoints="breakpoints"
          :gutter="12"
          :list="resourceList"
          :column-count="3"
          ref="waterfall"
        >
          <template #default="{ item }">
            <div class="card_content">
              <ResourceListItem
                :listItem="item"
                :apiList="apiList"
                :pathDescMap="pathDescMap"
              />
            </div>
          </template>
        </Waterfall>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Waterfall } from 'vue-waterfall-plugin-next'
import 'vue-waterfall-plugin-next/dist/style.css'

import { onMounted, PropType, ref } from 'vue'

import { useRoute } from 'vue-router'

import { Button } from '@monorepo/ui'
import { eventbus as EventBus } from '@monorepo/utils'

import ResourceAPI from '@/api/sat-basic/Resource'
import {
  ApiListItem,
  TransformResource,
} from '@/api/sat-basic/types/ResourceTypes'

import ResourceListItem from '../components/ResourceListItem.vue'

const emit = defineEmits(['addResource'])
const waterfall = ref<any>(null)

defineProps({
  resourceList: {
    type: Array as PropType<Array<TransformResource>>,
    default: () => [],
  },
})

onMounted(() => {
  EventBus.$on('updateWaterfall', () => {
    waterfall.value?.renderer()
  })
})

const apiList = ref<ApiListItem[]>([])
const getApiList = async () => {
  const { status, info } = await ResourceAPI.getApiList()
  if (status) {
    info.sort((a, b) => {
      return a.path.length - b.path.length
    })
    pathDescMap.value = generateLeafNodeMap(info)
    apiList.value = info
    console.log(apiList.value)
  }
}
getApiList()

const pathDescMap = ref<Record<string, string>>({})
function generateLeafNodeMap(data: ApiListItem[]) {
  const result: Record<string, string> = {}

  function traverse(nodes: ApiListItem[]) {
    nodes.forEach((node) => {
      if (!node.detailList || node.detailList.length === 0) {
        result[node.path] = node.description
      } else {
        // 继续遍历 detailList
        traverse(node.detailList)
      }
    })
  }

  traverse(data)
  return result
}

const breakpoints = ref({
  2500: {
    //当屏幕宽度小于等于3000
    rowPerView: 6, // 一行8图
  },
  2200: {
    //当屏幕宽度小于等于3000
    rowPerView: 5, // 一行8图
  },
  1800: {
    //当屏幕宽度小于等于1800
    rowPerView: 4, // 一行6图
  },
  1200: {
    //当屏幕宽度小于等于1200
    rowPerView: 3,
  },
  600: {
    //当屏幕宽度小于等于500
    rowPerView: 2,
  },
})

const addResource = () => {
  emit('addResource')
}
</script>

<style lang="scss" scoped>
:deep(.round-button) {
  padding: 5px;
  background-color: #1c1e23;
  border: none !important;
  border-radius: 50%;

  &:hover {
    background-color: #232227 !important;
  }
}

.waterfall-list {
  background: unset;
}
</style>
