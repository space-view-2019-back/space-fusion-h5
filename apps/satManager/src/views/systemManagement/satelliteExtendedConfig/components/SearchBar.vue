<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex items-center gap-4">
      <!-- 卫星 -->
      <FormLabel label="卫星" pickerLabelClass="mr-[12px]">
        <Cascader
          v-model="query.satelliteId"
          placeholder="请选择卫星"
          clearable
          class="!w-[180px]"
          filterable
          @change="handleSatelliteChange"
          :options="satelliteList"
        />
      </FormLabel>

      <!-- 配置类型 -->
      <FormLabel label="配置类型" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.type"
          placeholder="请选择类型"
          clearable
          class="!w-[180px]"
          @change="handleSearch"
        >
          <SelectOption
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </Select>
      </FormLabel>
    </div>

    <div class="ml-auto flex">
      <Button type="primary" @click="$emit('add')" v-auth="['新增', route]">
        新增
      </Button>
      <Button
        v-auth="['删除', route]"
        type="danger"
        @click="$emit('delete')"
        :disabled="selectedLength === 0"
      >
        删除
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Cascader, FormLabel, Select, SelectOption } from '@monorepo/ui'

import { useAppStore } from '@/store'

const route = useRoute()
const props = defineProps<{
  selectedLength: number
}>()

const emit = defineEmits(['search', 'add', 'delete'])

const appStore = useAppStore()

const satelliteList = computed(() => appStore.satelliteGroupCascader)

const typeOptions = [{ label: '太阳敏感器矩阵', value: 'SUN_SENSOR_MATRIX' }]

const query = reactive({
  satelliteId: [] as string[],
  type: '',
})

const handleSatelliteChange = () => {
  handleSearch()
}

const handleSearch = () => {
  let satelliteId = ''
  if (query.satelliteId?.length > 0) {
    satelliteId = query.satelliteId[query.satelliteId.length - 1]
  }
  emit('search', {
    satelliteId: satelliteId || undefined,
    type: query.type || undefined,
  })
}
</script>

<style scoped lang="scss">
.search-form {
  :deep(.el-input__wrapper) {
    background-color: var(--fill-color);
  }

  :deep(.el-cascader--small) {
    .el-input {
      height: 26px;
    }
  }
}
</style>
