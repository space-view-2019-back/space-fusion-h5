<template>
  <div>
    <div
      class="ConstellationPageHeader-satellite-list flex max-h-[450px] overflow-y-scroll"
      ref="packListRef"
    >
      <div class="right-choices flex flex-1 flex-wrap items-center">
        <div class="card flex flex-wrap gap-4 select-none">
          <div class="flex items-center" v-auto-animate>
            <Checkbox
              v-model="checkAll"
              inputId="ingredient1"
              name="all"
              :binary="true"
              :indeterminate="indeterminate"
              @change="changeAll"
              v-if="checkboxArray.length"
            />
            <label
              for="ingredient1"
              class="ml-2 flex items-center whitespace-nowrap"
              v-if="checkboxArray.length"
            >
              全选按钮
            </label>
          </div>
          <div class="flex flex-wrap items-center" v-auto-animate>
            <div
              v-for="(item, index) in checkboxArray"
              :key="index"
              class="mb-[12px] flex w-[250px] items-center"
            >
              <Checkbox
                v-model="item.check"
                :inputId="item.value"
                :name="item.label"
                :binary="true"
                @change="changeNode(item)"
              />
              <label
                :for="item.value"
                class="ml-[12px] cursor-pointer whitespace-nowrap"
                :class="{ 'text-[#E0727A]': item.label == '本圈报警' }"
              >
                {{ item.label }}
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'

import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'

import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'

import { useTabs } from '../hooks/tabs'

type PropsType = {
  checkboxList: { label: string; value: string; check: boolean }[]
  setCheckAll: (check: boolean) => void
}

const props = withDefaults(defineProps<PropsType>(), {
  checkboxList: () => [{ label: '', check: false, value: '' }],
})

const RTTStore = useRealTimeTelemetryStore()
const app = useAppStore()

useTabs()

const checkAll = ref(RTTStore.checkAll)

const checkboxArray = computed(() => {
  if (!RTTStore.expandPackList) {
    return []
  }

  return props.checkboxList
})

watch([() => checkAll.value], () => {
  props.setCheckAll(checkAll.value)
  RTTStore.setCheckAll(checkAll.value)
})

watch([() => RTTStore.checkAll], () => {
  checkAll.value = RTTStore.checkAll
})

const changeNode = (node: any) => {
  if (node.check) {
    RTTStore.setCurrentTab(node.v)
    RTTStore.setPackNodes(node.v, node)
    // 本地缓存参数
    RTTStore.setUserSelectParam(node.v)
  } else {
    // 本地缓存参数
    RTTStore.removeSelectParam(node.v)
    RTTStore.delPackNodes(node.v)
  }
}

const changeAll = (e: any) => {
  props.setCheckAll(e.target.checked)
  RTTStore.setCheckAll(e.target.checked)
  if (!e.target.checked) {
    RTTStore.setCurrentTab('')
  }
}

// 全选状态
const indeterminate = ref(false)
watch(
  [() => props.checkboxList],
  () => {
    const checkItems = props.checkboxList.filter((i) => i.check)

    if (checkItems.length == props.checkboxList.length) {
      RTTStore.setCheckAll(true)
      indeterminate.value = false
    } else if (checkItems.length) {
      indeterminate.value = true
    } else {
      indeterminate.value = false
      RTTStore.setCheckAll(false)
    }
  },
  { deep: true, immediate: true }
)
</script>
