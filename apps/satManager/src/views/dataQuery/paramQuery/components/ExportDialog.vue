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
          <div class="mb-[24px] w-full">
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
          </div>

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
                  :key="config.name"
                  class="mr-4 flex items-center"
                >
                  <Checkbox
                    :inputId="config.name"
                    name="config"
                    :value="config.name"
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

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import {
  BaseDialog,
  Button,
  Checkbox,
  CheckboxGroup,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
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

const exportTypeList = [
  {
    label: 'Excel表格',
    value: 'excel',
  },
  {
    label: '二进制文件',
    value: 'binary',
  },
]

const exportConfigList = [
  {
    name: 'seq',
    label: '序号',
    disabled: true,
    defaultValue: true,
  },
  {
    name: 'satellite',
    label: '所属星',
    disabled: true,
    defaultValue: true,
  },
  {
    name: 'warehousingTime',
    label: '入库时间',
    disabled: true,
    defaultValue: true,
  },
  {
    name: 'onboardTime',
    label: '星上时间',
    disabled: false,
    defaultValue: false,
  },
  {
    name: 'frameLength',
    label: '帧长度',
    disabled: false,
    defaultValue: false,
  },
  {
    name: 'frameData',
    label: '帧数据',
    disabled: false,
    defaultValue: false,
  },
  {
    name: 'describe',
    label: '包描述',
    disabled: false,
    defaultValue: false,
  },
  {
    name: 'package',
    label: '包数据',
    disabled: false,
    defaultValue: false,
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
  return '600px'
})

const handleCheckAll = () => {
  if (paramCheckedAll.value) {
    formData.params = ['默认分组', ...exportConfigList.map((item) => item.name)]
  } else {
    formData.params = []
  }
}

// 监听 params 变化以更新全选状态
watch(
  () => formData.params,
  (val) => {
    const allValues = ['默认分组', ...exportConfigList.map((item) => item.name)]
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
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      loading.value = true
    }
  })
}

onMounted(() => {
  // 接受查询参数
  Bus.$on('openExportDialog', (query: any) => {
    visible.value = true
    // 如果有传入参数，可以在这里初始化 formData
  })
})

onBeforeUnmount(() => {
  Bus.$off('openExportDialog')
})
</script>

<style scoped lang="scss">
.dialog-content {
  padding: 20px;

  :deep(.el-form-item__label) {
    color: var(--text-primary);
    font-weight: 500;
  }
}
</style>
