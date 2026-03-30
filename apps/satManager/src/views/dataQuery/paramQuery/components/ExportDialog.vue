<template>
  <Dialog
    title="数据导出"
    :visible="visible"
    :width="dialogWidth"
    :before-close="handleClose"
    @update:visible="(val) => (visible = val)"
    class="export-dialog"
  >
    <div class="dialog-content h-full w-full overflow-y-auto">
      <Form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-width="100"
        label-position="top"
        class="dialog-body"
      >
        <div class="flex flex-wrap justify-between">
          <!-- <div class="mb-[24px] w-full">
            <CustomFormItem
              label="导出格式"
              prop="exportType"
              v-model="formData.exportType"
              form-type="select"
              :options="exportTypeList"
              :input-full-width="true"
              showType="dialog"
              required
              placeholder="请选择导出格式"
              label-position="top"
            />
          </div> -->

          <div class="mb-[24px] w-full">
            <CustomFormItem
              label="导出配置"
              prop="config"
              form-type=""
              showType="dialog"
              required
              :input-full-width="true"
              label-position="top"
            >
              <CheckboxGroup
                v-model="formData.config"
                class="flex flex-wrap gap-4 pt-2"
              >
                <div
                  v-for="config of exportConfigList"
                  :key="config.value"
                  class="mr-4 flex items-center"
                >
                  <Checkbox
                    :inputId="config.value"
                    name="config"
                    :value="config.value"
                    :label="config.label"
                  >
                    {{ config.label }}
                  </Checkbox>
                </div>
              </CheckboxGroup>
            </CustomFormItem>
          </div>
        </div>
      </Form>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose" class="mr-3" size="small">取 消</Button>
        <Button
          type="primary"
          @click="handleSave"
          :loading="loading"
          size="small"
        >
          确 定
        </Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store/modules/app'
import { useExportOrUpload } from '@common/views/LowCodeView/hooks/exportOrUpload'
import { paramDataApi } from '@satManager/utils/generatedRequest'

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import {
  Button,
  Checkbox,
  CheckboxGroup,
  CustomFormItem,
  Dialog,
  Form,
} from '@monorepo/ui'

import Bus from '@/utils/eventbus'

const app = useAppStore()
const visible = ref(false)
const formRef = ref()
const loading = ref(false)
const paramCheckedAll = ref(false)

const formData = reactive({
  exportType: '',
  config: [] as string[],
  params: [] as string[],
})

const exportConfigList = [
  {
    label: '关联指令查询',
    value: 'showInstructionInfo',
  },
  {
    label: '显示源码值',
    value: 'showRawValue',
  },
  {
    label: '显示工程值（不带单位）',
    value: 'showParamValue',
  },
  {
    label: '显示工程值（带单位）',
    value: 'showParamValueDetail',
  },
  {
    label: '显示插入时间',
    value: 'showInsertTime',
  },
  {
    label: '显示星上时间',
    value: 'showSatelliteTime',
  },
  {
    label: '显示精确的星上时间(毫秒值)',
    value: 'accurateSatelliteTime',
  },
  {
    label: '显示星时错误数据',
    value: 'showErrorSatelliteTimeData',
  },
]

const rules = {
  exportType: [
    { required: true, message: '请选择导出格式', trigger: 'change' },
  ],
  config: [{ required: true, message: '请选择导出配置', trigger: 'change' }],
}

const dialogWidth = computed(() => {
  if (app.isMobile) {
    return '100%'
  }
  return '800px'
})

const handleCheckAll = () => {
  if (paramCheckedAll.value) {
    formData.params = [
      '默认分组',
      ...exportConfigList.map((item) => item.value),
    ]
  } else {
    formData.params = []
  }
}

// 监听 params 变化以更新全选状态
watch(
  () => formData.params,
  (val) => {
    const allValues = [
      '默认分组',
      ...exportConfigList.map((item) => item.value),
    ]
    paramCheckedAll.value = val.length === allValues.length
  }
)

const handleClose = () => {
  visible.value = false
  resetForm()
}

const resetForm = () => {
  formData.exportType = ''
  formData.config = []
  formData.params = []
  paramCheckedAll.value = false
  formRef.value?.resetFields()
}

const handleSave = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      console.log(searchData.value, 'searchDatasearchData')

      try {
        // 区分普通参数和算法计算参数
        // k == '-101' 为算法计算参数，其他为普通参数
        const paramIds = searchData.value.params
          .filter((i: any) => i.k != '-101')
          .map((i: any) => i.v)

        const algorithmParamIds = searchData.value.params
          .filter((i: any) => i.k == '-101')
          .map((i: any) => i.v)

        const query: any = {
          ...searchData.value,
          paramTypes: searchData.value.paramTypes,
          paramIds,
          algorithmParamIds,
          searchTimeRange: searchData.value.time,
        }
        formData.config.forEach((item) => {
          query[item] = true
        })

        const res = await paramDataApi.paramDataControllerExportToExcel(query, {
          responseType: 'blob',
        })
        // @ts-ignore
        if (res.data) {
          // @ts-ignore
          const blob = new Blob([res.data])
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.style.display = 'none'
          link.href = url
          let fileName = 'template.xlsx'
          const headers = (res as any).headers
          if (headers && headers['content-disposition']) {
            const match = headers['content-disposition'].match(/filename=(.*)/)
            if (match && match[1]) {
              fileName = decodeURIComponent(match[1].replace(/['"]/g, ''))
            }
          } else if (headers && headers['file-name']) {
            fileName = decodeURIComponent(headers['file-name'])
          }

          link.setAttribute('download', fileName)
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          window.URL.revokeObjectURL(url)
          visible.value = false
        }
      } catch (error) {
        console.log(error, 'error')
      } finally {
        loading.value = false
      }
    }
  })
}

const searchData = ref<any>({})
onMounted(() => {
  // 接受查询参数
  Bus.$on('openExportDialog', (query: any) => {
    visible.value = true
    searchData.value = query
  })
})

onBeforeUnmount(() => {
  Bus.$off('openExportDialog')
})
</script>

<style scoped lang="scss">
.dialog-content {
  padding: 20px;
  padding-top: 0;

  :deep(.el-form-item__label) {
    color: var(--text-primary);
    font-weight: 500;
  }
}
</style>
