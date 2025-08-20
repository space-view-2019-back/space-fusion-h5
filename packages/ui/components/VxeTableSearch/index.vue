<template>
  <Popover
    :width="280"
    popper-class="vxe-table-search-popover"
    :visible="visible"
  >
    <div>
      <div class="search-form">
        <div v-for="option in options" :key="option.value" class="search-item">
          <!-- 输入框类型 -->
          <Input
            v-if="option.type === 'input'"
            v-model="formData[option.value]"
            :placeholder="option.placeholder || `请输入${option.label}`"
            style="width: 240px"
          />

          <!-- 用户选择类型 -->
          <!-- <UserSelectSearch
            v-else-if="option.type === 'user'"
            v-model="formData[option.value]"
            :options="option.userOptions || []"
            :Base="option.Base"
            :userDialogTitle="option.userDialogTitle || option.label"
            :inputFull="option.inputFull || false"
            :leftBorderRadius="true"
          /> -->

          <!-- 下拉选择类型 -->
          <SelectV2
            v-else-if="option.type === 'select'"
            v-model="formData[option.value]"
            :options="getSelectOptions(option)"
            :placeholder="option.placeholder || `请选择${option.label}`"
            style="width: 240px"
            clearable
          />

          <!-- 日期选择类型 -->
          <DatePicker
            v-else-if="option.type === 'datePicker'"
            v-model="formData[option.value]"
            :type="option.dateType || 'daterange'"
            :placeholder="option.placeholder || `请选择${option.label}`"
            :value-format="option.valueFormat || 'YYYY-MM-DD'"
            :format="option.format || 'YYYY-MM-DD'"
            style="width: 240px"
          />

          <!-- 开关类型 -->
          <Switch
            v-else-if="option.type === 'switch'"
            v-model="formData[option.value]"
            style="width: 240px"
          />
        </div>
      </div>

      <div class="search-footer">
        <Button @click="resetFilter" size="small">重置</Button>
        <Button @click="visible = false" size="small">关闭</Button>
      </div>
    </div>
    <template #reference>
      <el-button style="margin-right: 16px" @click="showPopover">
        筛选
      </el-button>
    </template>
  </Popover>
</template>

<script setup lang="ts">
import PinyinMatch from 'pinyin-match'

import { defineEmits, defineProps, reactive, ref, watch } from 'vue'

import Button from '../Button/index.vue'
import DatePicker from '../DatePicker/index.vue'
import Input from '../Input/index.vue'
import Popover from '../Popover/index.vue'
import SelectV2 from '../Select/SelectV2.vue'
import Switch from '../Switch/index.vue'
import UserSelectSearch from '../UserSelect/UserSelectSearch.vue'

const props = withDefaults(
  defineProps<{
    // 动态表单配置
    options?: any[]
    // 表格渲染数据
    modelValue: any[]
    // 单向数据
    tableData: any[]
  }>(),
  {
    options: () => [
      {
        type: 'input',
        label: '姓名',
        value: 'nickname',
      },
      {
        type: 'select',
        label: '性别',
        value: 'gender',
        options: () => [
          {
            label: '男',
            value: '0',
          },
          {
            label: '女',
            value: '1',
          },
        ],
      },
      {
        type: 'datePicker',
        label: '出生时间',
        value: 'birthday',
      },
    ],
    modelValue: () => [],
    tableData: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: any[]]
}>()

const visible = ref(false)

// 表单数据
const formData = reactive<Record<string, any>>({})

// 初始化表单数据
props.options.forEach((option) => {
  if (option.type === 'datePicker' && option.dateType === 'daterange') {
    formData[option.value] = []
  } else {
    formData[option.value] = ''
  }
})

watch(
  () => props.tableData,
  () => {
    // 如果没有筛选条件，直接更新数据
    const hasFilter = props.options.some((option) => {
      const value = formData[option.value]
      return value && (!Array.isArray(value) || value.length > 0)
    })

    if (!hasFilter) {
      emit('update:modelValue', [...props.tableData])
    }
  },
  { deep: true, immediate: true }
)

let timer: any = null
watch(
  [() => formData],
  () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      filterData()
    }, 200)
  },
  { deep: true }
)

// 获取下拉选项
const getSelectOptions = (option: any) => {
  if (typeof option.options === 'function') {
    return option.options()
  }
  return option.options || []
}

// 筛选数据
const filterData = () => {
  let filteredData: any = []
  let isFilter = false
  props.options.forEach((option) => {
    const value = formData[option.value]
    // 跳过空值
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return
    }

    filteredData = props.tableData.filter((item) => {
      const itemValue = item[option.value]

      switch (option.type) {
        case 'input':
          // 文本使用PinyinMatch模糊查询
          if (typeof itemValue === 'string' && typeof value === 'string') {
            return (
              PinyinMatch.match(itemValue, value) ||
              itemValue.toLowerCase().includes(value.toLowerCase())
            )
          }
          return false

        case 'user':
          // 用户选择也使用模糊匹配
          if (typeof itemValue === 'string' && typeof value === 'string') {
            return (
              PinyinMatch.match(itemValue, value) ||
              itemValue.toLowerCase().includes(value.toLowerCase())
            )
          }
          return false

        case 'select':
          return itemValue == value

        case 'datePicker':
          // 时间范围过滤
          if (Array.isArray(value) && value.length === 2) {
            const itemDate = new Date(itemValue)
            const startDate = new Date(value[0])
            const endDate = new Date(value[1])
            return itemDate >= startDate && itemDate <= endDate
          } else if (value) {
            // 单个日期匹配
            const itemDate = new Date(itemValue).toDateString()
            const filterDate = new Date(value).toDateString()
            return itemDate === filterDate
          }
          return false

        case 'switch':
          // 开关使用双等号匹配
          return itemValue === value

        default:
          return true
      }
    })
    isFilter = true
  })

  emit('update:modelValue', isFilter ? filteredData : props.tableData)
}

// 重置筛选
const resetFilter = () => {
  props.options.forEach((option) => {
    if (option.type === 'datePicker' && option.dateType === 'daterange') {
      formData[option.value] = []
    } else {
      formData[option.value] = ''
    }
  })
  emit('update:modelValue', [...props.tableData])
  visible.value = false
}

const showPopover = () => {
  visible.value = !visible.value
}
</script>

<style scoped lang="scss">
.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: center;
}

.search-footer {
  display: flex;
  justify-content: end;
  margin-top: 12px;
}

.search-item {
  min-width: 240px;

  &:deep(.user-select-input) {
    min-width: 240px;
  }
}

.search-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
</style>

<style lang="scss">
.vxe-table-search-popover {
  background: rgba(0, 0, 0, 0.2) !important;
  backdrop-filter: blur(8px);
  border-radius: 12px !important;
}
</style>
