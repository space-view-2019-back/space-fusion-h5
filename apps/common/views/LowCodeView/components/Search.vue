<template>
  <div class="search-container">
    <div class="search-content">
      <FormLabel
        :label="item.label"
        pickerLabelTextClass="label-text"
        pickerLabelClass="label-wrapper"
        v-for="item in createFilterBar"
        :key="item.id"
      >
        <Input
          v-if="item.formType === 'input'"
          :form-type="item.formType"
          :label="item.label"
          :model-value="searchForm[item.field]"
          :placeholder="item.placeholder"
          @update:model-value="handleUpdateModelValue(item.field, $event)"
          size="small"
          style="width: 160px"
          clearable
        />

        <InputNumber
          v-if="item.formType === 'inputNumber'"
          :form-type="item.formType"
          :label="item.label"
          :model-value="searchForm[item.field]"
          :placeholder="item.placeholder"
          @update:model-value="handleUpdateModelValue(item.field, $event)"
          :controls="false"
          size="small"
          class="input-number"
          style="width: 160px"
          clearable
        />

        <SelectV2
          v-if="item.formType === 'select' || item.formType === 'radio'"
          :form-type="item.formType"
          :label="item.label"
          :options="item.props.options"
          :model-value="searchForm[item.field]"
          @update:model-value="handleUpdateModelValue(item.field, $event)"
          size="small"
          style="width: 160px"
          clearable
        />

        <UserSelectSearch
          v-if="item.formType === 'userSelectSearch'"
          :form-type="item.formType"
          :label="item.label"
          :Base="{ userNicknameMap: lowCodeStore.userNicknameMap }"
          :options="lowCodeStore.userSelect"
          :is-mobile="appStore.isMobile"
          :model-value="searchForm[item.field]"
          @update:model-value="handleUpdateModelValue(item.field, $event)"
          size="small"
          clearable
        />
      </FormLabel>
    </div>

    <div class="search-btn">
      <Button size="small" @click="handleAdd">新增</Button>
    </div>
    <AddOrEditDialog v-model:visible="addOrEditDialogVisible" />
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

import {
  Button,
  CustomFormItem,
  FormLabel,
  Input,
  InputNumber,
  SelectV2,
  UserSelectSearch,
} from '../../../../../packages/ui'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { useSearch } from '../hooks'
import AddOrEditDialog from './AddOrEditDialog.vue'

const lowCodeStore = useLowCode()

const appStore = useAppStore()

const searchForm = ref<any>({})
const addOrEditDialogVisible = ref(false)

const { createFilterBar } = useSearch()

const handleUpdateModelValue = (field: string, value: any) => {
  searchForm.value[field] = value
}

watch(
  [() => searchForm.value],
  () => {
    eventbus.$emit('searchLowCode', searchForm.value)
  },
  {
    deep: true,
  }
)

const handleAdd = () => {
  eventbus.$emit('addOrEditDialog', searchForm.value)
}
</script>

<style scoped lang="scss">
.search-container {
  display: flex;
  min-height: 50px;
  justify-content: space-between;
  border-radius: 12px;
  border: 1px solid var(--border-dark);
  background-color: var(--fill-dark);
  padding: 10px 12px;
  user-select: none;

  :deep(.label-text) {
    width: 70px !important;
    background-color: var(--text-white) !important;
    color: var(--text-secondary) !important;
  }

  .search-content {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
  }

  .label-wrapper {
    margin-right: 32px;
  }

  .input-number {
    :deep(.el-input__wrapper) {
      padding-left: 7px !important;
      padding-right: 7px !important;
    }
    :deep(input) {
      text-align: left !important;
    }
  }
}
</style>
