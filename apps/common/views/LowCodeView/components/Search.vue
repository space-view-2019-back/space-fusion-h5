<template>
  <div class="search-container">
    <div class="search-content">
      <template v-for="item in createFilterBar" :key="item.id">
        <FormLabel
          :label="item.label"
          pickerLabelTextClass="label-text"
          pickerLabelClass="label-wrapper"
          v-if="showSearchType.includes(item.formType)"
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
            v-if="
              (item.formType === 'select' || item.formType === 'radio') &&
              item.props.dataType === 'custom'
            "
            :form-type="item.formType"
            :label="item.label"
            :options="getOptions(item)"
            :props="getProps(item)"
            :model-value="searchForm[item.field]"
            @update:model-value="handleUpdateModelValue(item.field, $event)"
            style="width: 160px"
            size="small"
            clearable
          />

          <Cascader
            v-if="item.props.dataType === 'dictionary'"
            :form-type="item.formType"
            :show-all-levels="false"
            :options="getOptions(item)"
            :model-value="searchForm[item.field]"
            @update:model-value="
              handleUpdateModelValue(item.field, $event, 'dictionary')
            "
            style="width: 160px"
            size="small"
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
            :left-border-radius="false"
            @update:model-value="handleUpdateModelValue(item.field, $event)"
            size="small"
            clearable
          />

          <DatePicker
            v-if="item.formType === 'datePicker'"
            :form-type="item.formType"
            :model-value="searchForm[item.field]"
            @update:model-value="handleUpdateModelValue(item.field, $event)"
            :style="getDateStyle(item)"
            size="small"
            clearable
            v-bind="item.props"
          />
        </FormLabel>
      </template>
    </div>

    <div class="search-btn">
      <Button
        size="small"
        @click="handleAdd"
        v-if="lowCodeStore.hasStartPermission"
      >
        新增
      </Button>
      <Button
        size="small"
        @click="handleExport"
        v-if="lowCodeStore.hasStartPermission"
      >
        导出
      </Button>
    </div>
    <AddOrEditDialog v-model:visible="addOrEditDialogVisible" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import {
  Button,
  Cascader,
  DatePicker,
  FormLabel,
  Input,
  InputNumber,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import dictionaryAPI from '../../../api/low-code/dictionary'
import { deptListApi } from '../../../api/sat-basic/dept'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { showSearchType } from '../config'
import { useSearch } from '../hooks'
import AddOrEditDialog from './AddOrEditDialog.vue'

const lowCodeStore = useLowCode()

const appStore = useAppStore()

const searchForm = ref<any>({})
const addOrEditDialogVisible = ref(false)

const { createFilterBar } = useSearch()

const handleUpdateModelValue = (field: string, value: any, type?: string) => {
  if (type === 'dictionary') {
    // 多维数组
    if (Array.isArray(value) && Array.isArray(value[0])) {
      searchForm.value[field] = value.map((item: any) => item[item.length - 1])
      return
    }

    if (Array.isArray(value)) {
      searchForm.value[field] = value[value.length - 1]
      return
    }
  }
  searchForm.value[field] = value
}

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    lowCodeStore.setDeptList(res.info)
  }
}
const setDeptListData = () => {
  getDeptList()
}

/**
 * 获取字典选项列表
 */
const dictionaryInfoList = ref<{ [key: string]: any[] }>({})
const getDictionaryListByServicePath = async (item: any) => {
  const res = await dictionaryAPI.getDictionaryListByServicePath(
    item.servicePath,
    item.value
  )
  if (res.status) {
    dictionaryInfoList.value[item.value] = res.info
  }
}

const getOptions = (item: any) => {
  // 优先判断但是否是字典下拉框
  if (typeof item.useDictionary === 'object') {
    if (Object.keys(item.useDictionary).length > 0) {
      if (dictionaryInfoList.value[item.useDictionary.value]?.length > 0) {
        return dictionaryInfoList.value[item.useDictionary.value] || []
      }
      getDictionaryListByServicePath(item.useDictionary)
    }
  }

  if (item.formType === 'select') {
    if (item.props.type == 'departmentSelect') {
      if (lowCodeStore.deptList.length) {
        return lowCodeStore.deptList
      }
      setDeptListData()
      return lowCodeStore.deptList
    }
  }
  if (item.props.options?.length) {
    return item.props.options
  }

  return []
}

const getProps = (item: any) => {
  if (item.formType === 'select') {
    if (item.props.options?.length) {
      return item.props.options
    }

    if (item.props.type == 'departmentSelect') {
      return {
        value: 'id',
        label: 'deptName',
        children: 'children',
        checkStrictly: true,
      }
    }
    return []
  }
}

const getDateStyle = (item: any) => {
  if (item.props.type == 'daterange') {
    return {
      width: '240px',
    }
  }

  return {
    width: '160px',
  }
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

const handleExport = () => {
  eventbus.$emit('exportLowCodeData', searchForm.value)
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
    padding-left: 20px;
    padding-right: 20px;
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
