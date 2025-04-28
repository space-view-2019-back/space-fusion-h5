<template>
  <div class="flex h-[48px] items-center">
    <RadioGroup v-model="selectSystemId" @change="handleChange">
      <RadioButton v-for="item in selectList" :key="item.id" :value="item.id">
        <div class="flex h-[32px] items-center">
          <div v-html="item.svg" class="scale-50"></div>
          <span>{{ item.name }}</span>
        </div>
      </RadioButton>
    </RadioGroup>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { RadioButton, RadioGroup } from '@monorepo/ui'

import { selectListApi, SystemVo } from '@/api/sat-basic/System'
import { useAppStore } from '@/store'

const emit = defineEmits<{
  (e: 'change', value: string): void
}>()

const appStore = useAppStore()

const selectList = ref<SystemVo[]>([])
const selectSystemId = ref<string>('')
onMounted(async () => {
  selectSystemId.value = appStore.systemId
  const { status, info } = await selectListApi()
  if (status) {
    selectList.value = info
  }
})

const handleChange = (value: string) => {
  emit('change', value)
}
</script>
