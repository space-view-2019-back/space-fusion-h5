<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">分类管理</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-model="form.runDate"
              showType="dialog"
              prop="runDate"
              form-type="datePicker"
              label-position="top"
              label="启动时间"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择启动时间"
              :inputFullWidth="true"
              required
            />

            <CustomFormItem
              v-model="form.runDate"
              showType="dialog"
              prop="runDate"
              form-type="select"
              label-position="top"
              label="原因分类"
              placeholder="请选择原因分类"
              :inputFullWidth="true"
              :options="[
                {
                  label: '宇航',
                  value: '1',
                },
              ]"
              required
            />

            <CustomFormItem
              v-model="form.runDate"
              showType="dialog"
              prop="runDate"
              type="textarea"
              form-type="input"
              :autosize="{ minRows: 4, maxRows: 12 }"
              label-position="top"
              label="状态描述"
              placeholder="请选择状态描述"
              :inputFullWidth="true"
              required
            />
          </Form>
        </div>

        <div class="mt-[12px]"></div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const form = ref({
  id: 0,
  name: '',
  code: '',
  type: '',
  satelliteCount: 0,
  useAccount: '',
  runDate: '',
  outFactoryDate: '',
  projectUserId: '',
  spaceWeight: 0,
})

const rules = ref({
  name: [{ required: true, message: '请输入型号名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入型号代号', trigger: 'blur' }],
  type: [{ required: true, message: '请选择型号类别', trigger: 'blur' }],
  satelliteCount: [
    { required: true, message: '请输入卫星数量', trigger: 'blur' },
  ],
  useAccount: [{ required: true, message: '请选择使用用户', trigger: 'blur' }],
  projectUserId: [
    { required: true, message: '请选择项目经理', trigger: 'blur' },
  ],
  runDate: [{ required: true, message: '请选择启动时间', trigger: 'blur' }],
  outFactoryDate: [
    { required: true, message: '请选择计划出厂时间', trigger: 'blur' },
  ],
})

onMounted(() => {
  eventbus.$on('showCompleteDialog', () => {
    _visible.value = true
  })
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
