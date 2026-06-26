<template>
  <div class="data-query-search flex items-center p-[12px]">
    <FormLabel
      label="查询条件"
      pickerLabelTextClass="w-[70px] !bg-(--bg-page) !text-(--text-regular)"
      pickerLabelClass="mr-[32px]"
    >
      <div
        class="icon-text-button flex h-[26px] min-w-[90px] cursor-pointer items-center justify-center rounded-l-none border border-r-0 border-(--form-border) bg-(--fill-dark) px-[8px] select-none"
        @click="openParamSelectDialog"
      >
        参数选择
        <span v-if="paramLength" class="ml-[2px] whitespace-nowrap">
          ({{ paramLength }})
        </span>
      </div>

      <Select
        v-model="form.paramTypes"
        size="small"
        class="!h-[26px] !w-[200px] rounded-none"
        :multiple="true"
        :showAllLevels="false"
        :collapseTags="true"
        tag-type="primary"
        :maxCollapseTags="1"
      >
        <SelectOption
          :value="item.code"
          :label="item.label"
          v-for="item in telemetryTypes"
          :key="item.code"
        />
      </Select>

      <Select
        v-model="form.timeType"
        optionLabel="name"
        optionValue="code"
        placeholder=" "
        size="small"
        class="time-type-select !h-[26px] !w-[100px] rounded-none"
      >
        <SelectOption
          :value="item.code"
          :label="item.name"
          v-for="item in typeList"
          :key="item.code"
        />
      </Select>

      <DatePicker
        v-model="form.time"
        required
        type="datetimerange"
        range-separator="至"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        date-format="YYYY-MM-DD HH:mm:ss"
        time-format="HH:mm:ss"
        size="small"
        :shortcuts="shortcuts"
        :unlink-panels="true"
        style="width: 360px"
        clearable
      />
    </FormLabel>

    <!-- <FormLabel
      label="查询时间"
      pickerLabelTextClass="w-[70px] !bg-(--fill-dark) !text-(--text-secondary)"
      pickerLabelClass="mr-[32px]"
    >

    </FormLabel>

    <FormLabel
      label="遥测类型"
      pickerLabelTextClass="w-[70px] !bg-(--fill-dark) !text-(--text-secondary)"
      pickerLabelClass="mr-[32px]"
    >

    </FormLabel> -->

    <FormLabel
      label="查询选择"
      class="y-mr32 pr-[4px]"
      pickerLabelTextClass="w-[70px] !bg-(--bg-page) !text-(--text-regular)"
      offset="0"
      :markLabel="true"
      width="60px"
    >
      <div
        class="flex h-[26px] items-center rounded-r-[4px] border border-(--form-border) bg-(--fill-dark) px-[4px]"
      >
        <div
          v-for="(item, index) in queryTypeList"
          :key="item.code"
          class="h-[20px] cursor-pointer rounded-[4px] px-[8px] leading-[20px] select-none"
          @click="setQueryType(item.code)"
          :class="{
            'bg-(--primary-color) text-(--text-white)': showTypes.includes(
              item.code
            ),
            'mr-[8px]': index != queryTypeList.length - 1,
          }"
        >
          {{ item.name }}
        </div>
      </div>
    </FormLabel>

    <div class="btns flex flex-1 items-center justify-end">
      <div class="mr-[5px]" @click="saveParam">
        <Button size="small">
          <template #icon>
            <SvgIcon icon-class="save" size="18px" />
          </template>
          <span class="ml-[4px]">保存配置</span>
        </Button>
      </div>

      <div class="mr-[5px]" @click="showTable">
        <Button size="small">
          <template #icon>
            <SvgIcon icon-class="search-2" size="12px" />
          </template>
          <span class="ml-[4px]">参数查询</span>
        </Button>
      </div>

      <div class="mr-[5px]" @click="showCharts">
        <Button size="small">
          <template #icon>
            <SvgIcon icon-class="display" size="10px" />
          </template>
          <span class="ml-[4px]">曲线查询</span>
        </Button>
      </div>

      <div @click="showChartsInterval" class="mr-[5px]">
        <Button size="small">
          <template #icon>
            <SvgIcon icon-class="范围" size="10px" />
          </template>
          <span class="ml-[4px]">区间回测</span>
        </Button>
      </div>

      <div @click="openExportDialog" class="mr-[5px]">
        <Button size="small">
          <template #icon>
            <SvgIcon icon-class="export" size="16px" />
          </template>
          <span class="ml-[4px]">数据导出</span>
        </Button>
      </div>
    </div>

    <!-- 参数选择 -->
    <ParamSelectDialog />

    <!-- 保存参数 -->
    <SaveDialog :validate="validate" />

    <!-- 数据导出 -->
    <ExportDialog />
  </div>
</template>

<script setup lang="ts">
import FormItem from '@satManager/components/CustomForm/FormItem.vue'
import { frontAndBackShortcuts } from '@satManager/utils/dateUtils'
import dayjs from 'dayjs'
import { debounce } from 'lodash-es'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  DatePicker,
  FormLabel,
  Select,
  SelectOption,
} from '@monorepo/ui'

import { useAppStore, useParamQueryStore } from '@/store'
import Bus from '@/utils/eventbus'

import { telemetryTypes } from '../config/index'
import { TreeProcessorFun } from '../fun/index'
import { useSearch } from '../hooks/search'
import ExportDialog from './ExportDialog.vue'
import ParamSelectDialog from './OptimizedParamSelectDialog.vue'
import SaveDialog from './SaveDialog.vue'

const AppStore = useAppStore()
const PQStore = useParamQueryStore()

const { form, typeList, queryTypeList, showTypes, setQueryType, validate } =
  useSearch()

const shortcuts = computed(() => {
  return [
    {
      text: '近3小时',
      value: [dayjs().subtract(3, 'hour').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近6小时',
      value: [dayjs().subtract(6, 'hour').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近12小时',
      value: [
        dayjs().subtract(12, 'hour').toISOString(),
        dayjs().toISOString(),
      ],
    },
    {
      text: '近1天',
      value: [dayjs().subtract(1, 'day').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近2天',
      value: [dayjs().subtract(2, 'day').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近3天',
      value: [dayjs().subtract(3, 'day').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近1周',
      value: [dayjs().subtract(1, 'week').toISOString(), dayjs().toISOString()],
    },
    {
      text: '近1月',
      value: [
        dayjs().subtract(1, 'month').toISOString(),
        dayjs().toISOString(),
      ],
    },
  ]
})

const showChartsInterval = () => {
  if (validate()) {
    PQStore.setShowDataQueryType('interval')
    // 查询选择
    queryTypeList.forEach((item) => {
      if (showTypes.value.includes(item.code)) {
        // @ts-ignore
        form.value[item.code] = true
      } else {
        // @ts-ignore
        form.value[item.code] = false
      }
    })

    nextTick(() => {
      Bus.$emit('queryHistoryTelemetryChartInterval', {
        ...form.value,
        timeType: Number(form.value.timeType) ? 1 : 0, // 0星上时间 1入库时间
      })
    })
  }
}

const showCharts = () => {
  if (validate()) {
    PQStore.setCurrentGroup('全部')
    PQStore.setShowDataQueryType('chart')
    // 查询选择
    queryTypeList.forEach((item) => {
      if (showTypes.value.includes(item.code)) {
        // @ts-ignore
        form.value[item.code] = true
      } else {
        // @ts-ignore
        form.value[item.code] = false
      }
    })

    nextTick(() => {
      Bus.$emit('queryHistoryTelemetryChart', {
        ...form.value,
        timeType: Number(form.value.timeType) ? 1 : 0, // 0星上时间 1入库时间
      })
    })
  }
}

const paramLength = ref(0)
watch([() => AppStore.satellite?.id], () => {
  form.value.paramIds = []
  form.value.params = []
  paramLength.value = 0
})

const showTable = () => {
  PQStore.setShowDataQueryType('table')
  queryTypeList.forEach((item) => {
    if (showTypes.value.includes(item.code)) {
      // @ts-ignore
      form.value[item.code] = true
    } else {
      // @ts-ignore
      form.value[item.code] = false
    }
  })

  // @ts-ignore
  form.value.params = form.value.params.filter((item) => item.v != -1)
  if (form.value.showInstructionInfo) {
    // @ts-ignore
    form.value.params.push({
      v: -1,
      l: '指令上注信息',
    })
  }

  setTimeout(() => {
    Bus.$emit('queryHistoryTelemetryTable', {
      ...form.value,
      paramLength: paramLength.value,
      timeType: Number(form.value.timeType) ? 1 : 0, // 0星上时间 1入库时间
    })
  }, 10)
}

const openParamSelectDialog = () => {
  Bus.$emit('openDataQueryParamSelectDialog')
}

const openExportDialog = () => {
  Bus.$emit('openExportDialog', {
    ...form.value,
    showTypes: showTypes.value,
  })
}

const saveParam = () => {
  if (!form.value.params.length) {
    ElMessage.error('请选择参数')
    return false
  }
  // 最多保存300个参数
  if (form.value.params.length > 300) {
    ElMessage.error('最多保存300个参数')
    return false
  }
  Bus.$emit('saveParam', {
    ...form.value,
    showTypes: showTypes.value,
  })
}

let timer: any = null
onMounted(() => {
  Bus.$on(
    'closeDataQueryParamSelectDialog',
    debounce(async (params: any) => {
      const TreeProcessor = TreeProcessorFun()
      const processor = new TreeProcessor()
      const result = await processor.removeProperties(params.selectedParamTree)
      form.value.paramIds = []
      form.value.satelliteId = params.satelliteId
      // @ts-ignore
      form.value.params = []
      // @ts-ignore
      form.value.paramTree = result
      Object.keys(params.selectedParam).map((key) => {
        params.selectedParam[key].forEach((item: any) => {
          // @ts-ignore
          form.value.params.push(item)
        })
      })
      paramLength.value = form.value.params.length
      form.value.selectedParam = params.selectedParam
    }, 100)
  )

  Bus.$on('refreshChart', () => {
    showCharts()
  })
})
onBeforeUnmount(() => {
  Bus.$off('closeDataQueryParamSelectDialog')
  Bus.$off('refreshChart')
})
</script>

<style scoped lang="scss">
.data-query-search {
  background-color: var(--bg-page);
  border: 1px solid var(--border-dark);
  border-radius: 12px;

  .query {
    height: 26px;
    padding: 0 8px;
    font-size: var(--text-10);
    background-color: var(--button-icon-text-bg);
    border-radius: 24px;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--button-icon-text-hover-bg);
    }
  }
  .time-type-select {
    :deep(.el-select__wrapper) {
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
      border-right: 0;
    }
  }

  :deep(.el-select__wrapper) {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    border-right: 0;
  }

  .clock {
    top: 50%;
    left: 0.5rem;
    transform: translateY(-50%);
  }

  .p-cascadeselect,
  .p-select {
    height: 26px;
    // border-radius: 12px;
    :deep(.p-select-label) {
      padding-top: 2px;
    }
  }

  :deep(.p-select-clear-icon) {
    top: 63%;
    right: 2rem;
    width: 10px !important;
    height: 10px !important;
  }

  .p-checkbox {
    width: 12px;
    height: 13px;
    overflow: hidden;
    border-radius: 2px;
  }

  :deep(.p-inputtext) {
    height: 28px;
    font-size: var(--text-12);
    text-align: center;
    border-radius: 12px;
  }

  .query-type {
    margin-left: 8px;

    &:nth-child(1) {
      margin-left: 0;
    }

    .p-checkbox {
      margin-right: 4px;
    }
  }

  .btns {
    .query {
      margin-right: 12px;
      background-color: var(--button-icon-text-bg);
      transition: background-color 0.2s;

      &:hover {
        background-color: var(--button-icon-text-hover-bg);
      }
    }

    .icon {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
  }

  .MultiSelect {
    height: 26px;
    border-radius: 0;
    border-top-right-radius: 4px;
    border-bottom-right-radius: 4px;

    :deep(.p-multiselect-label) {
      padding-top: 2px;
      padding-bottom: 3px;
    }
  }

  .time-type-select {
    height: 26px;

    :deep(.p-select-label) {
      width: 48px;
      padding-right: 0;
      padding-left: 0;
    }

    :deep(.p-select-dropdown) {
      width: 10px;
      margin-left: 4px;
    }
  }

  .date-picker {
    height: 26px;

    :deep(.p-datepicker) {
      height: 26px;
    }

    :deep(input) {
      height: 26px;
      border-left: 0;
      border-radius: 0;
      border-top-right-radius: 4px;
      border-bottom-right-radius: 4px;
    }
  }
}
</style>

<style lang="scss">
.time-type-select-overlay {
  width: 80px;
  padding: 12px 0 !important;
  margin-top: 6px !important;
  overflow: hidden;
  background: rgb(27 27 27 / 70%) !important;
  backdrop-filter: blur(4px) !important;
  border-radius: 12px !important;

  .p-select-empty-message {
    text-align: center;
  }

  .p-select-list {
    gap: 0;
    padding: 0 !important;
  }

  .p-select-option {
    padding-left: 12px !important;
    border-radius: 0 !important;

    .p-select-option-label {
      font-size: var(--text-12);
    }
  }
}
</style>
