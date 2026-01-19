<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :close-on-press-escape="false"
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="step-container">
          <div
            class="step-item"
            :class="{ 'step-item-active': lowCode.step === 0 }"
            @click="handleStep(0)"
          >
            ① 表单设计
          </div>
          <div
            class="step-item"
            :class="{ 'step-item-active': lowCode.step === 1 }"
            @click="handleStep(1)"
          >
            ② 流程设计
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px] h-full">
          <FormDesign
            v-if="lowCode.step === 0"
            @save-success="handleSaveSuccess"
            ref="formDesignRef"
          />
          <LowCodeProcess v-if="lowCode.step === 1" />
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, defineEmits, ref, shallowRef } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { BaseDialog } from '@monorepo/ui'

import lowCodeAPI from '../../../api/low-code'
import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'
import LowCodeProcess from '../../lowCodeProcess/index.vue'
import FormDesign from './step/FormDesign.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'saveSuccess'): void
}>()

const lowCode = useLowCode()
const handleStep = async (step: number) => {
  if (step === lowCode.step) return
  if (step === 0) {
    setFormData(cacheFormDesign.value)
    lowCode.setStep(0)
    return
  }
  if (step === 1) {
    if (lowCode.formComponentsChanged) {
      ElMessageBox.confirm('表单发生变化，请先保存', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '放弃修改',
        type: 'warning',
      })
        .then(() => {
          eventbus.$emit('handleSaveConfig')
        })
        .catch(async () => {
          lowCode.setFormComponentsChanged(false)
          await handleStep(1)
        })
      return
    }
    if (!cacheFormDesign.value) {
      ElMessage.warning('请先添加组件')
      return
    }
    /* 开始进行流程设计 */
    const { status, info } = await lowCodeAPI.getFormDetail(
      cacheFormDesign.value.id
    )
    if (status) {
      lowCode.setFormDesign(info)
    }
    lowCode.setStep(1)
  }
}

const _visible = computed({
  get: () => props.visible,
  set: (value: boolean) => {
    emit('update:visible', value)
    if (!value) {
      // 重置数据
      lowCode.setStep(0)
      lowCode.setFormDesignData(null)
      cacheFormDesign.value = null
    }
  },
})

const handleSaveSuccess = async (info: any) => {
  if (!info) return
  lowCode.setFormComponentsChanged(false)
  cacheFormDesign.value = {
    ...info,
    ...JSON.parse(info.formConfig),
    groupId: info.groupId,
  }
  emit('saveSuccess')
  await handleStep(1)
}

const formDesignRef = ref<InstanceType<typeof FormDesign>>()
const cacheFormDesign = shallowRef<any>(null)
const setFormData = (data: any) => {
  cacheFormDesign.value = data
  console.log(data, 'data-------')

  lowCode.setFormDesignData({ ...data })

  setTimeout(() => {
    formDesignRef.value?.loadFromBackendFormat(data)
  }, 300)
}

eventbus.$on('editForm', (row: any) => {
  lowCode.setStep(0)
  if (row.formConfig) {
    setFormData({
      ...row,
      ...JSON.parse(row.formConfig),
      // 防止表单状态被污染
      formStatus: row.formStatus,
      groupId: row.groupId,
    })
    _visible.value = true
  } else {
    console.log(row, 'error')
  }
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .step-container {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    height: 36px;
    .step-item {
      height: 100%;
      font-size: 16px;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      &:hover {
        color: var(--primary-color);
      }
      &.step-item-active {
        color: var(--primary-color);
        border-bottom: 2px solid var(--primary-color);
      }
    }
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
    display: none !important;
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
