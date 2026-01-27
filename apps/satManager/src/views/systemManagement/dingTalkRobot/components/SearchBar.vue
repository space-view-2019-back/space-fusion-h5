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

      <!-- 匹配信息 -->
      <FormLabel label="匹配信息" pickerLabelClass="mr-[12px]">
        <Input
          v-model="query.queryInfo"
          placeholder="机器人名称/webhook/签名密钥"
          clearable
          @input="handleQueryInfoChange"
          class="!w-[240px]"
        />
      </FormLabel>
    </div>

    <div class="ml-auto flex">
      <Button
        type="primary"
        @click="$emit('add')"
        v-auth="['新增或编辑钉钉机器人', route]"
      >
        新增
      </Button>
      <Button
        type="danger"
        @click="$emit('delete')"
        :disabled="selectedLength === 0"
        v-auth="['删除钉钉机器人', route]"
      >
        删除
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'

import { useRoute } from 'vue-router'

import {
  Button,
  Cascader,
  FormLabel,
  Input,
  Select,
  SelectOption,
} from '@monorepo/ui'

import { useAppStore } from '@/store'

const route = useRoute()

const props = defineProps<{
  selectedLength: number
}>()

const appStore = useAppStore()

const satelliteList = computed(() => appStore.satelliteGroupCascader)

const emit = defineEmits(['search', 'add', 'delete'])

const query = reactive({
  satelliteId: [],
  queryInfo: '',
})

const handleSatelliteChange = () => {
  handleSearch()
}

const handleQueryInfoChange = () => {
  handleSearch()
}

const handleSearch = () => {
  let satelliteId = ''
  if (query.satelliteId?.length > 0) {
    satelliteId = query.satelliteId[query.satelliteId.length - 1]
  }
  emit('search', { ...query, satelliteId })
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
