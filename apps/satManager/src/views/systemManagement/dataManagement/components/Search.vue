<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <div class="flex items-center gap-4">
      <!-- 数据类型 -->
      <FormLabel label="数据类型" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.dataType"
          placeholder="请选择"
          clearable
          size="small"
          class="select-status"
        >
          <SelectOption
            v-for="item in dataTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </Select>
      </FormLabel>

      <!-- 入库时间 -->
      <FormLabel label="入库时间" pickerLabelClass="mr-[12px]">
        <el-date-picker
          v-model="query.timeRange"
          type="datetimerange"
          align="center"
          :shortcuts="shortcuts"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          size="small"
        />
      </FormLabel>

      <!-- 处理状态 -->
      <FormLabel label="处理状态" pickerLabelClass="mr-[12px]">
        <Select
          v-model="query.status"
          placeholder="请选择"
          clearable
          size="small"
          class="select-status"
        >
          <SelectOption
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </Select>
      </FormLabel>
    </div>

    <div class="ml-auto flex gap-2">
      <Button type="primary" size="small" @click="handleSearch">查询</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

import { reactive, ref, watch } from 'vue'

import { ElDatePicker } from 'element-plus'

import { Button, FormLabel, Select, SelectOption } from '@monorepo/ui'

const props = defineProps<{
  dataTypeOptions: any[]
  statusOptions: any[]
}>()

const emit = defineEmits(['search'])

const query = reactive({
  dataType: '',
  status: '',
  timeRange: [] as string[],
})

watch(query, () => {
  handleSearch()
})

const handleSearch = () => {
  emit('search', { ...query })
}

const shortcuts = ref([
  {
    text: '最近7天',
    value: [dayjs().subtract(7, 'day').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近1个月',
    value: [dayjs().subtract(1, 'month').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近3个月',
    value: [dayjs().subtract(3, 'month').toISOString(), dayjs().toISOString()],
  },
  {
    text: '最近半年',
    value: [dayjs().subtract(6, 'month').toISOString(), dayjs().toISOString()],
  },
])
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
