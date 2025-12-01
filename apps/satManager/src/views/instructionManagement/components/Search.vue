<template>
  <div class="mb-[5px] rounded-[3px] bg-white p-[5px]">
    <div class="flex h-full flex-wrap items-center justify-between">
      <div class="flex items-center">
        <div class="mr-[10px] flex items-center">
          <div class="mr-[5px] w-[100px] text-sm">卫星选择</div>
          <Cascader
            size="small"
            v-model="localSatelliteId"
            :options="satelliteOptions"
            :props="{ label: 'cnName', value: 'id', children: 'options' }"
            placeholder="请选择卫星"
            class="w-[220px]"
            @change="handleSearch"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { Cascader } from '@monorepo/ui'

const props = defineProps<{
  satelliteList: any[]
  modelValue: any
}>()

const emit = defineEmits(['update:modelValue', 'search'])

// The props.satelliteList structure from hook is: { name: 'Group', options: [...] }
// Cascader needs options with children.
const satelliteOptions = computed(() => {
  return props.satelliteList.map((group) => ({
    cnName: group.name,
    id: group.name, // Temporary ID for group
    options: group.options,
  }))
})

const localSatelliteId = ref<string[]>([])

// Initialize from props
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      if (
        val.satelliteId &&
        (!localSatelliteId.value || localSatelliteId.value.length === 0)
      ) {
        // Need to find the group for this satelliteId to set cascader value correctly [groupId, satId]
        for (const group of props.satelliteList) {
          const sat = group.options.find((s: any) => s.id === val.satelliteId)
          if (sat) {
            localSatelliteId.value = [group.name, val.satelliteId]
            break
          }
        }
      }
    }
  },
  { deep: true, immediate: true }
)

const handleSearch = () => {
  const satId =
    localSatelliteId.value && localSatelliteId.value.length > 0
      ? localSatelliteId.value[localSatelliteId.value.length - 1]
      : ''

  // Only update satelliteId in the modelValue
  const query = {
    ...props.modelValue,
    satelliteId: satId,
  }

  emit('update:modelValue', query)
  emit('search', query)
}
</script>
