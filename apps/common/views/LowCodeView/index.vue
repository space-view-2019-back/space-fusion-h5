<template>
  <div class="h-full">
    <div ref="searchRef">
      <Search />
    </div>
    <div :style="{ height: `calc(100% - ${height}px)` }">
      <Table />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import lowCodeAPI from '../../api/low-code'
import { useLowCode } from '../../store/modules/lowCode'
import Search from './components/Search.vue'
import Table from './components/Table.vue'

const searchRef = ref<HTMLElement>()
// 监听Search高度
const { height } = useElementSize(searchRef)

// 获取路由实例
const route = useRoute()

const getDetail = async (detailId: string) => {
  const res = await lowCodeAPI.getFormDetail(detailId || '1966398703275098114')
  if (res.status) {
    const data = {
      ...res.info,
      formConfig: {
        ...JSON.parse(res.info.formConfig),

        controlConfigs: JSON.parse(res.info.formConfig).controlConfigs.map(
          (item: any) => {
            return {
              ...item,
              controlConfig: {
                ...item.controlConfig,
                field: item.fieldName,
              },
            }
          }
        ),
      },
    }
    useLowCode().setFormDetail(data)
  }
}

// 页面初始化完成后获取动态路由参数
onMounted(() => {
  // 获取路由参数
  const routeParams = route.params
  const { detailId } = routeParams
  getDetail(detailId as string)
})
</script>

<style scoped lang="scss"></style>
