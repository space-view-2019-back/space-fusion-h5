<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex items-center gap-4">
      <!-- 供应商 -->
      <FormLabel label="供应商" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.providerId"
          placeholder="请选择供应商"
          clearable
          class="select-status"
        >
          <SelectOption
            v-for="item in providerList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </Select>
      </FormLabel>

      <!-- 状态 -->
      <FormLabel label="状态" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.enable"
          placeholder="请选择状态"
          clearable
          class="select-status"
        >
          <SelectOption :label="'启用'" :value="true" />
          <SelectOption :label="'禁用'" :value="false" />
        </Select>
      </FormLabel>

      <!-- 主机信息 -->
      <FormLabel label="主机信息" pickerLabelClass="mr-[12px]">
        <Input
          v-model="query.hostInfo"
          placeholder="请输入主机或端口"
          class="select-status"
          clearable
        />
      </FormLabel>
    </div>

    <div class="ml-auto flex">
      <Button
        type="primary"
        @click="$emit('add')"
        v-auth="['新增或编辑TCP', route]"
      >
        新增
      </Button>
      <Button
        type="success"
        @click="$emit('enable')"
        :disabled="selectedLength === 0"
        v-auth="['启用/禁用TCP', route]"
      >
        启用
      </Button>
      <Button
        type="warning"
        @click="$emit('disable')"
        :disabled="selectedLength === 0"
        v-auth="['启用/禁用TCP', route]"
      >
        禁用
      </Button>
      <Button
        type="danger"
        @click="$emit('delete')"
        :disabled="selectedLength === 0"
        v-auth="['删除TCP', route]"
      >
        删除
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, FormLabel, Input, Select, SelectOption } from '@monorepo/ui'

const route = useRoute()

const props = defineProps<{
  providerList: any[]
  selectedLength: number
}>()

const emit = defineEmits(['search', 'add', 'enable', 'disable', 'delete'])

const query = reactive({
  providerId: '',
  enable: undefined as boolean | undefined,
  hostInfo: '',
})

watch(query, () => {
  handleSearch()
})

const handleSearch = () => {
  emit('search', { ...query })
}
</script>

<style scoped lang="scss">
.search-form {
  :deep(.el-input__wrapper) {
    background-color: var(--fill-light);
  }

  :deep(.el-cascader--small) {
    .el-input {
      height: 26px;
    }
  }

  .select-status {
    width: 180px !important;
  }
}
</style>
