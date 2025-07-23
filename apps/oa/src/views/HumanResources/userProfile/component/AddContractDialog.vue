<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="custom-honor-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑合同' : '新增合同' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="150px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pl-[20px]"
          >
            <CustomFormItem
              v-model="form.userId"
              showType="dialog"
              prop="userId"
              form-type="userSelect"
              label="员工"
              placeholder="请选择员工"
              required
              :options="Profile.userSelect"
              :userNicknameMap="Profile.userNicknameMap"
            />
            <CustomFormItem
              v-model="form.companyName"
              showType="dialog"
              prop="companyName"
              form-type="input"
              label="合作公司"
              placeholder="请输入合作公司"
              required
            />
            <CustomFormItem
              v-model="form.contractType"
              showType="dialog"
              prop="contractType"
              form-type="select"
              label="合同类型"
              placeholder="请选择合同类型"
              :options="ContractTypeOptions"
            />
            <CustomFormItem
              v-model="form.startDate"
              showType="dialog"
              prop="startDate"
              form-type="datePicker"
              label="合同开始时间"
              placeholder="请选择合同开始时间"
            />
            <CustomFormItem
              v-model="form.endDate"
              showType="dialog"
              prop="endDate"
              form-type="datePicker"
              label="合同结束时间"
              placeholder="请选择结束时间"
            />
            <CustomFormItem
              v-model="form.signDate"
              showType="dialog"
              prop="signDate"
              form-type="datePicker"
              label="合同签订时间"
              placeholder="请选择签订时间"
            />
            <CustomFormItem
              v-model="form.terminationDate"
              showType="dialog"
              prop="terminationDate"
              form-type="datePicker"
              label="合同终止时间"
              placeholder="请选择终止时间"
            />
            <CustomFormItem
              v-model="form.contractNo"
              showType="dialog"
              prop="contractNo"
              form-type="input"
              label="合同编号"
              placeholder="请输入合同编号"
            />
          </Form>
        </div>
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

import { ElLoading, ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

import { userContractSaveApi } from '@/api/userProfile'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { ContractType, ContractTypeOptions } from '../enum'

const Profile = useProfileStore()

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
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const user = useUserStore()

const form = ref({
  id: 0, // 主键ID
  userId: user?.userInfo?.userId || '', // 用户ID 默认自己
  companyName: '深圳航天东方红卫星有限公司', // 公司名称
  contractType: ContractType.CONTRACT_LABOR, // 合同类型
  startDate: '', // 开始时间
  endDate: '', // 结束时间
  signDate: '', // 签订时间
  terminationDate: '', // 终止时间
  contractNo: '', // 合同编号
})

const rules = ref({
  companyName: [{ required: true, message: '请输入合作公司', trigger: 'blur' }],
  contractType: [
    { required: true, message: '请选择合同类型', trigger: 'blur' },
  ],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'blur' }],
  signDate: [{ required: true, message: '请选择签订时间', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const resetForm = () => {
  form.value = {
    id: 0, // 主键ID
    userId: user?.userInfo?.userId || '', // 用户ID 默认自己
    companyName: '深圳航天东方红卫星有限公司', // 公司名称
    contractType: ContractType.CONTRACT_LABOR, // 合同类型
    startDate: '', // 开始时间
    endDate: '', // 结束时间
    signDate: '', // 签订时间
    terminationDate: '', // 终止时间
    contractNo: '', // 合同编号
  }
}

const handleLoading = (loading: boolean) => {
  if (loading) {
    loadingInstance.value = ElLoading.service({
      target: '.custom-honor-dialog .el-dialog__body',
      lock: true,
      text: '上传中...',
      background: 'rgba(0, 0, 0, 0.2)',
    })
  } else {
    loadingInstance.value?.close()
  }
}
const loadingInstance = ref<InstanceType<any>>()
const loading = ref(false)
const handleSubmit = () => {
  if (loading.value) return

  formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
      handleLoading(loading.value)

      try {
        const query = {
          ...form.value,
        }

        if (!query.id) {
          // @ts-ignore
          delete query.id
        }

        const res = await userContractSaveApi(query)
        if (res.status) {
          ElMessage.success(query.id ? '编辑成功' : '新增成功')
          resetForm()
          _visible.value = false
          emit('refresh')
        }
      } catch (error) {
        console.log(error)
      } finally {
        loading.value = false
        handleLoading(false)
      }
    }
  })
}

onMounted(() => {
  eventbus.$on('editContract', (row: any) => {
    form.value = { ...row, contractType: String(row.contractType) }
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editContract')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    // display: none !important;
    button {
      margin-right: 0 !important;
    }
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
