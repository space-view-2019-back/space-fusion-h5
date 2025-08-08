<template>
  <div
    class="flex h-full w-[280px] flex-col overflow-hidden rounded-2xl border border-(--border-dark) bg-(--fill-dark)"
  >
    <div class="flex flex-col justify-around px-4 py-2">
      <Input
        v-model="search"
        placeholder="搜索"
        clearable
        :prefix-icon="Search"
      />
    </div>
    <div class="flex-1 overflow-auto">
      <div
        v-for="item in packageList"
        :key="item.v"
        class="flex h-[32px] cursor-pointer items-center justify-end border-r-[2px] px-4 text-sm hover:text-(--text-primary)"
        :class="{
          'border-transparent text-(--text-regular)': item.v !== currentPkgId,
          'border-(--primary-color) text-(--text-primary)':
            item.v === currentPkgId,
        }"
        @click="handleClick(item)"
      >
        <span class="truncate select-none">
          {{ item.l }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import PinyinMatch from 'pinyin-match'

import { computed, ref, watch } from 'vue'

import { Input } from '@monorepo/ui'

import { useAppStore } from '@/store'

const props = defineProps<{
  pkgId: string
}>()

const emit = defineEmits<{
  (e: 'change', v: string): void
}>()

const appStore = useAppStore()

const search = ref('')

const currentPkgId = computed({
  get: () => props.pkgId,
  set: (v) => {
    emit('change', v)
  },
})

interface Node {
  l: string
  v: string
  k: string
}

const handleClick = (e: Node) => {
  currentPkgId.value = e.v
}

const packageList = ref<Node[]>([])
watch(
  [() => appStore.satelliteParamList, () => search.value],
  () => {
    const list: Node[] = []
    if (appStore.satelliteParamList.length > 0) {
      appStore.satelliteParamList.forEach((e) => {
        list.push({
          l: e.l,
          v: e.v,
          k: e.k,
        })
      })
    }
    if (!search.value) {
      packageList.value = list
    } else {
      packageList.value = list.filter((item) =>
        PinyinMatch.match(item.l, search.value)
      )
    }
    /* 如果当前包id不存在，则设置为第一个 */
    if (
      !currentPkgId.value ||
      !list.find((item) => item.v === currentPkgId.value)
    ) {
      emit('change', packageList.value[0]?.v || '')
    }
  },
  {
    immediate: true,
  }
)
</script>
