<template>
  <div class="resource-container">
    <div class="resource-divider"></div>
    <div class="resource-content">
      <div class="resource-header">
        <span class="resource-title">资源</span>
        <Button
          class="add-button"
          link
          @click="addResource"
          v-auth="['新增或更新资源', route]"
        >
          <svg-icon icon-class="plus" size="14px" color="var(--text-primary)" />
        </Button>
      </div>
      <div class="resource-waterfall">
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

import { computed, onMounted, PropType, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button } from '../../../../../packages/ui'
import { sleep } from '../../../../../utils'
import ResourceAPI from '../../../api/sat-basic/Resource'
import {
  ApiListItem,
  TransformResource,
} from '../../../api/sat-basic/types/ResourceTypes'
import { useAppStore } from '../../../store'
import EventBus from '../../../utils/eventbus'
import ResourceListItem from './ResourceListItem.vue'

const appStore = useAppStore()
const emit = defineEmits(['addResource'])
const waterfall = ref<any>(null)

defineProps({
  resourceList: {
    type: Array as PropType<Array<TransformResource>>,
    default: () => [],
  },
})

const route = useRoute()

onMounted(() => {
  EventBus.$on('updateWaterfall', () => {
    waterfall.value?.renderer()
  })
})

const selectSystemId = computed(() => appStore.selectSystemId)

const apiList = ref<ApiListItem[]>([])
const getApiList = async () => {
  if (!selectSystemId.value) {
    await sleep(300)
    await getApiList()
    return
  }
  const { status, info } = await ResourceAPI.getApiList(selectSystemId.value)
  if (status) {
    info.sort((a, b) => {
      return a.path.length - b.path.length
    })
    pathDescMap.value = generateLeafNodeMap(info)
    apiList.value = info
  }
}

watch(
  () => selectSystemId.value,
  () => {
    getApiList()
  },
  {
    immediate: true,
  }
)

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
    rowPerView: 5, // 一行8图
  },
  2200: {
    //当屏幕宽度小于等于3000
    rowPerView: 4, // 一行8图
  },
  1800: {
    //当屏幕宽度小于等于1800
    rowPerView: 3, // 一行6图
  },
  1200: {
    //当屏幕宽度小于等于1200
    rowPerView: 2,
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
.resource-container {
  display: flex;
  flex: 1 1 0%;
  border-top-right-radius: 1rem;
  border-bottom-right-radius: 1rem;
  background-color: var(--fill-base);
}

.resource-divider {
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
  height: calc(100% - 16px);
  width: 0.25rem;
  background-color: var(--bg-page);
}

.resource-content {
  flex: 1 1 0%;
  padding: 0.5rem;
}

.resource-header {
  margin-left: 0.75rem;
  margin-right: 0.75rem;
  display: flex;
  height: 2.5rem;
  align-items: center;

  .resource-title {
    font-size: var(--text-16);
    line-height: 1.5rem;
    color: var(--icon-primary);
  }

  .add-button {
    margin-left: 0.5rem;
  }
}

.resource-waterfall {
  height: calc(100% - 40px);
  overflow: auto;
}

.waterfall-list {
  background: unset;
}
</style>
