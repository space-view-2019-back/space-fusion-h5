<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex items-center gap-4">
      <!-- 地面站名称 -->
      <FormLabel label="地面站查找" pickerLabelClass="mr-[12px]">
        <Input
          v-model="query.name"
          placeholder="请输入地面站"
          class="select-status"
          size="small"
          clearable
        />
      </FormLabel>

      <!-- 状态 -->
      <FormLabel label="状态" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.status"
          placeholder="请选择"
          clearable
          class="select-status"
          size="small"
        >
          <SelectOption label="启用" value="true" />
          <SelectOption label="禁用" value="false" />
        </Select>
      </FormLabel>

      <!-- 运营商 -->
      <FormLabel label="运营商" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.providerId"
          placeholder="请选择"
          clearable
          class="select-status"
          size="small"
        >
          <SelectOption
            v-for="item in providerList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </Select>
      </FormLabel>
    </div>

    <div class="ml-auto flex gap-2">
        <Button
        type="primary"
        size="small"
        @click="$emit('add')"
        v-auth="['新增地面站', route]"
      >
        新增
      </Button>
      <Button
        type="success"
        size="small"
        @click="$emit('enable')"
        v-auth="['启用地面站', route]"
      >
        启用
      </Button>
      <Button
        type="warning"
        size="small"
        @click="$emit('disable')"
        v-auth="['禁用地面站', route]"
      >
        禁用
      </Button>
      <Button
        type="danger"
        size="small"
        @click="$emit('delete')"
        v-auth="['删除地面站', route]"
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

const props = defineProps<{
  providerList: any[]
}>()

const emit = defineEmits(['search', 'add', 'enable', 'disable', 'delete'])

const route = useRoute()

const query = reactive({
  name: '',
  status: '',
  providerId: '',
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
    background-color: var(--fill-color);
  }

  :deep(.el-cascader--small) {
    .el-input {
      height: 26px;
    }
  }

  .select-status {
    width: 160px !important;
  }
}
</style>
