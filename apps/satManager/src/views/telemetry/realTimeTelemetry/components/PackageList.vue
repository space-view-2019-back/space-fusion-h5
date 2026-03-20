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
    <div
      class="h-full max-h-full overflow-auto"
      :style="{
        height: props.tableHeight ? props.tableHeight - 105 + 'px' : 'auto',
      }"
    >
      <div
        v-for="item in satelliteParamList"
        :key="item.v"
        class="flex h-[32px] cursor-pointer items-center justify-start border-r-[2px] px-4 text-sm hover:bg-(--fill-darker)"
        :class="{
          'border-transparent text-(--text-regular)': !currentPkgIds.includes(
            item.v
          ),
          'border-(--primary-color) text-(--text-primary)':
            currentPkgIds.includes(item.v),
        }"
        @click="changeNode(item)"
      >
        <div class="relative w-full">
          <Checkbox
            v-model="item.check"
            :inputId="item.value"
            :name="item.label"
            :binary="true"
            :label="item.label"
            :disabled="item.label == '本圈报警' || item.l == '本圈报警'"
            :class="{
              'text-error': item.label == '本圈报警' || item.l == '本圈报警',
            }"
          />
          <div
            class="absolute top-1/2 right-0 h-[18px] translate-y-[-50%]"
            v-if="item.type == 'user'"
            title="复制"
            @click.stop="copyUserParam(item)"
          >
            <svg-icon
              class="copy3 user-copy-icon"
              icon-class="copy3"
              size="14px"
              color="var(--text-placeholder)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 复制弹窗 -->
    <CopyPackageDialog
      v-model="showCopyDialog"
      :package-item="currentPackageItem"
      @confirm="handleCopyConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import PinyinMatch from 'pinyin-match'

import { computed, ref } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Checkbox, Input } from '@monorepo/ui'

import { useRealTimeTelemetryStore } from '@/store'

import CopyPackageDialog from './CopyPackageDialog.vue'

const props = defineProps<{
  pkgIds?: string[]
  tableHeight?: number
}>()

const RTTStore = useRealTimeTelemetryStore()

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

const search = ref('')

// 复制弹窗状态
const showCopyDialog = ref(false)
const currentPackageItem = ref<any>(null)

const currentPkgIds = computed({
  get: () => props.pkgIds || [],
  set: (v) => {
    emit('change', v)
  },
})

interface Node {
  l: string
  v: string
  k: string
}

const changeNode = (node: any) => {
  if (node.label == '本圈报警' || node.l == '本圈报警') {
    return
  }

  node.check = !node.check
  if (node.check) {
    RTTStore.setPackType(node.type)
    RTTStore.setCurrentTab(node.v)
    RTTStore.setPackNodes(node.v, node)
    // 本地缓存参数
    RTTStore.setUserSelectParam(node.v)
  } else {
    // 本地缓存参数
    RTTStore.removeSelectParam(node.v)
    RTTStore.delPackNodes(node.v)
  }

  // 移除后，选中第一个
  if (node.v == RTTStore.currentTab && !node.check) {
    RTTStore.setPackType(RTTStore.packNodeItems[0].type)
    RTTStore.setCurrentTab(RTTStore.packNodeItems[0].v)
  }
}

const satelliteParamList = computed(() => {
  if (search.value) {
    return RTTStore.satelliteParamList.filter(
      (i) =>
        PinyinMatch.match(i.l, search.value) ||
        PinyinMatch.match(i.label, search.value)
    )
  }
  return RTTStore.satelliteParamList
})

// 打开复制弹窗
const copyUserParam = (item: any) => {
  currentPackageItem.value = item
  showCopyDialog.value = true
}

// 确认复制
const handleCopyConfirm = (selectedSatellites: string[]) => {
  console.log('复制参数包到卫星:', selectedSatellites)
  // TODO: 调用复制 API
  // const item = currentPackageItem.value
  // await copyPackageApi(item.v, selectedSatellites)
}
</script>

<style lang="scss" scoped>
:deep(.el-checkbox) {
  pointer-events: none;
}

:deep(.text-error) {
  .el-checkbox__label {
    color: var(--error-color) !important;
  }
}

.user-copy-icon {
  &:hover {
    :deep(use) {
      fill: #a9dfd8 !important;
    }
  }
}
</style>
