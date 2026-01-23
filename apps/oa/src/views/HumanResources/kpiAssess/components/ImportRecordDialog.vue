<template>
  <BaseDialog
    v-model:visible="_visible"
    :showFullScreen="true"
    :isFullScreen="false"
    :submitLoading="loading"
    destroy-on-close
    customClass="import-record-dialog"
    @confirm="handleSubmit"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">
          {{ form.id ? '编辑考核导入记录' : '新增考核导入记录' }}
        </div>
      </div>
    </template>
    <div class="mt-[12px] px-[20px]">
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        label-position="left"
        v-auto-animate
        :autoItemWidth="true"
        require-asterisk-position="left"
      >
        <CustomFormItem
          v-model="form.planName"
          showType="dialog"
          prop="planName"
          form-type="input"
          label="计划名称"
          placeholder="请输入计划名称"
          required
        />

        <CustomFormItem
          v-model="form.period"
          showType="dialog"
          prop="period"
          form-type=""
          label="考核周期"
          placeholder="请输入考核周期"
          required
        >
          <div>
            <div class="flex gap-[10px]">
              <el-date-picker
                v-model="form.period"
                type="year"
                placeholder="请选择考核周期"
              />

              <Select disabled v-model="periodType" style="width: 100px">
                <SelectOption label="全年" value="1" />
              </Select>
            </div>
          </div>
        </CustomFormItem>

        <CustomFormItem
          v-model="form.examUserId"
          showType="dialog"
          prop="examUserId"
          form-type="userSelect"
          label="被考核人"
          :Base="{ userNicknameMap: KpiInd.userNicknameMap }"
          :user-nickname-map="KpiInd.userNicknameMap"
          :options="KpiInd.userSelect"
          userDialogTitle="用户"
        />

        <CustomFormItem
          v-model="form.level"
          showType="dialog"
          prop="level"
          form-type="select"
          select-type="selectV2"
          label="考核等级"
          placeholder="请选择考核等级"
          required
          :options="convertScoreStandard"
        />
      </Form>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { addKpiImportRecordApi, editKpiImportRecordApi } from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  CustomFormItem,
  Form,
  Select,
  SelectOption,
} from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const KpiInd = useKpiIndStore()
const _visible = ref(props.visible)
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = ref({
  id: '',
  planName: '',
  period: '',
  examUserId: '',
  level: '',
})

const convertScoreStandard = computed(() => {
  return KpiInd.scoreStandard.map((item) => {
    return {
      label: item.gradeName,
      value: item.gradeName,
    }
  })
})

const periodType = ref('1')

const rules = ref({
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  period: [{ required: true, message: '请输入考核周期', trigger: 'blur' }],
  examUserId: [
    { required: true, message: '请选择被考核人', trigger: 'change' },
  ],
  level: [{ required: true, message: '请输入考核等级', trigger: 'blur' }],
})

watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
    if (!newVal) {
      resetForm()
    }
  }
)

watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

const resetForm = () => {
  form.value = {
    id: '',
    planName: '',
    period: '',
    examUserId: '',
    level: '',
  }
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  if (loading.value) return

  await formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const api = form.value.id
          ? editKpiImportRecordApi
          : addKpiImportRecordApi

        const query = {
          ...form.value,
          // 获取到年
          period: `${new Date(form.value.period).getFullYear()}全年度`,
        }

        const res = await api(query)
        if (res.status) {
          ElMessage.success(form.value.id ? '编辑成功' : '新增成功')
          _visible.value = false
          emit('refresh')
        }
      } catch (error) {
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}

// 监听编辑事件
const handleEditEvent = (data: any) => {
  form.value = { ...data }
  _visible.value = true
}

eventbus.$on('editImportRecord', handleEditEvent)

onBeforeUnmount(() => {
  eventbus.$off('editImportRecord', handleEditEvent)
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 24px;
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
    background-color: var(--icon-regular) !important;
    .vxe-cell--title {
      color: var(--fill-dark) !important;
    }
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
