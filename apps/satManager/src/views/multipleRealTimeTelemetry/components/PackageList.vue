<template>
  <div
    class="flex h-full w-[280px] flex-col overflow-hidden rounded-2xl border border-(--border-dark) bg-(--fill-dark)"
  >
    <div class="flex flex-col justify-around p-[8px] py-2">
      <!-- 频段选择 -->
      <div v-if="isShowFrequencyChannel">
        <FormLabel label="频段选择">
          <Select
            v-model="frequencyChannel"
            size="small"
            @change="handleFrequencyChannelChange"
          >
            <SelectOption
              v-auth="['虚拟信道切换', route, appStore?.satellite?.id]"
              v-for="option in frequencyChannelOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </Select>
        </FormLabel>
      </div>

      <div class="search-bold-container">
        <CustomInput v-model="search" />
      </div>
    </div>
    <div class="flex-1 overflow-auto">
      <div
        v-for="item in _paramList"
        :key="item.pkgCode"
        class="package-list-item"
        :class="{ selected: selectedItems.includes(item.pkgCode) }"
        @click="handleClick(item)"
      >
        <span class="truncate select-none">
          {{ item.pkgCode }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ParamAPI from '@common/api/sat-basic/param'
import { ParamGroupRes } from '@common/api/sat-basic/types/ParamTypes'
import Bus from '@satManager/utils/eventbus'
import PinyinMatch from 'pinyin-match'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { FormLabel, Select, SelectOption } from '@monorepo/ui'

import CustomInput from '@/components/CustomInput.vue'

import {
  getCurrentPushChannel,
  updateAlnesPushChannel,
} from '@/api/sat-telemetry/TelemetryFrameModel'
import { useAppStore } from '@/store'
import { multipleRealTimeTelemetryStore } from '@/store/modules/multipleRealTimeTelemetry'

const route = useRoute()

const emit = defineEmits<{
  (e: 'change', v: string[]): void
}>()

const appStore = useAppStore()
const AITStore = multipleRealTimeTelemetryStore()
const search = ref('')
const selectedItems = ref<string[]>([])

const selectedNodes = ref<ParamGroupRes[]>([])
const handleClick = (item: ParamGroupRes) => {
  nextTick(() => {
    const index = selectedItems.value.findIndex((i) => i == item.pkgCode)
    if (index > -1) {
      // 移除设置为选中
      Bus.$emit('showPackage', item)
    } else {
      // 未选中，则添加到选中列表
      selectedItems.value.push(item.pkgCode)
      selectedNodes.value.push(item)
    }

    console.log(selectedNodes.value, 'selectedNodes.value --------------')
    AITStore.setSelectedPackages(selectedNodes.value)
  })
}

const init = () => {
  paramList.value.forEach((item: any) => {
    item.packageGroups?.forEach((node: any) => {
      if (selectedItems.value.includes(node.pkgCode)) {
        selectedNodes.value.push(node)
        AITStore.setSelectedPackages(selectedNodes.value)
      }
    })
  })
}

const frequencyChannel = ref('X')

const frequencyChannelOptions = [
  { label: '全部', value: '' },
  { label: 'S频道', value: '01' },
  { label: 'X频道', value: '06' },
]
const clearSelected = () => {
  selectedItems.value = []
  selectedNodes.value = []
  AITStore.setSelectedPackages([])
}

const isFirst = ref(true)
const paramList = ref<ParamGroupRes[]>([])
const getParamGroup = async () => {
  const ids = appStore.satelliteMultiSelectList.map((i) => i.id)

  if (!ids.length) {
    ElMessage.warning('请先选择卫星')
    return
  }

  const res = await ParamAPI.getParamGroup(ids)
  if (res.status) {
    paramList.value = res.info

    // 过滤并同步 selectedNodes 和 selectedItems，只保留新数据中存在的选项
    const validPkgCodes = new Set(paramList.value.map((i) => i.pkgCode))
    selectedNodes.value = selectedNodes.value.filter((node) =>
      validPkgCodes.has(node.pkgCode)
    )
    selectedItems.value = selectedNodes.value.map((node) => node.pkgCode)

    // 用新数据替换 selectedNodes 中的旧对象
    selectedNodes.value = selectedNodes.value.map((item) => {
      const newData = paramList.value.find((i) => i.pkgCode === item.pkgCode)
      return newData || item
    })

    AITStore.setSelectedPackages(selectedNodes.value)

    if (!paramList.value.length) {
      clearSelected()
    }

    if (isFirst.value) {
      init()
      isFirst.value = false
    }
  }
}

const _paramList = computed(() => {
  if (!search.value) {
    return paramList.value
  } else {
    return paramList.value.filter((item) =>
      PinyinMatch.match(item.pkgCode, search.value)
    )
  }
})

watch(
  [() => appStore.satelliteMultiSelectList],
  () => {
    getParamGroup()
  },
  {
    immediate: true,
  }
)

Bus.$on('closeWindow', (params: any) => {
  selectedItems.value = selectedItems.value.filter(
    (item) => item !== params.value
  )
  selectedNodes.value = selectedNodes.value.filter(
    (node) => node.pkgCode !== params.value
  )
  AITStore.setSelectedPackages(selectedNodes.value)
})

onBeforeUnmount(() => {
  Bus.$off('closeWindow')
})

// 是否展示频段选择
const isShowFrequencyChannel = computed(() => {
  // 微厘的卫星展示
  if (
    // 包含一个都为true
    appStore.satelliteMultiSelectList.some((item) =>
      item.cnName.includes('微厘')
    )
  ) {
    return true
  }
})

const handleFrequencyChannelChange = async (value: any) => {
  const satelliteIds = appStore.satelliteMultiSelectList
    .filter((item) => item.cnName.includes('微厘'))
    .map((i) => i.id)

  if (!satelliteIds.length) {
    ElMessage.warning('请先选择卫星')
    return
  }

  const res = await updateAlnesPushChannel({
    satelliteIds,
    pushChannel: value,
  })

  if (res.status) {
    ElMessage.success('更新成功')
  }
}

const getCurrentPushChannelData = async () => {
  if (!appStore.satellite?.id || !appStore.satelliteMultiSelectList.length) {
    return
  }

  const satelliteIds = appStore.satelliteMultiSelectList
    .filter((item) => item.cnName.includes('微厘'))
    .map((i) => i.id)

  if (!satelliteIds.length) {
    return
  }

  const res = await getCurrentPushChannel({
    satelliteIds,
  })
  if (res.status) {
    frequencyChannel.value = res.info.pushChannel
  }
}
watch(
  [() => appStore.satellite?.id, () => appStore.satelliteMultiSelectList],
  () => {
    getCurrentPushChannelData()
  }
)

onMounted(() => {
  getCurrentPushChannelData()
})
</script>

<style scoped lang="scss">
.search-bold-container {
  position: relative;
  height: 48px;
  display: flex;
  align-items: center;
  .search-bold {
    position: absolute;
    left: 0;
    top: 0;
    width: 20px;
    height: 20px;
  }
}

.package-list-item {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding: 0 8px;
  font-size: var(--text-14);
  cursor: pointer;
  text-align: right;
  border-right: 2px solid transparent;
  color: var(--text-regular);
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--fill-darker);
  }

  &.selected {
    border-right-color: var(--primary-color);
    color: var(--text-primary);
  }
}
</style>
