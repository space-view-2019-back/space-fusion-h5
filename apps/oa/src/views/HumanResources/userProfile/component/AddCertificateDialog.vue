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
            {{ form.id ? '编辑员工证书' : '新增员工证书' }}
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
              label="获奖人"
              placeholder="请选择获奖人"
              required
              :options="Profile.userSelect"
              :userNicknameMap="Profile.userNicknameMap"
            />
            <CustomFormItem
              v-model="form.certificateName"
              showType="dialog"
              prop="certificateName"
              form-type="input"
              label="证书名称"
              placeholder="请输入证书名称"
              required
            />

            <CustomFormItem
              v-model="form.certificateNo"
              showType="dialog"
              prop="certificateNo"
              form-type="input"
              label="证书编号"
              placeholder="请输入证书编号"
            />

            <CustomFormItem
              v-model="form.type"
              showType="dialog"
              filterable
              prop="type"
              form-type="select"
              label="证书类别"
              placeholder="请选择证书类别"
              :options="CertificateTypeOptions"
              required
            />
            <CustomFormItem
              v-model="form.issueDate"
              showType="dialog"
              prop="issueDate"
              form-type="datePicker"
              label="发证日期"
              placeholder="请选择发证日期"
            />

            <CustomFormItem
              v-model="form.expireDate"
              showType="dialog"
              prop="expireDate"
              form-type="datePicker"
              label="到期时间"
              placeholder="请选择到期时间"
            />

            <CustomFormItem
              v-model="form.issueOrg"
              showType="dialog"
              prop="issueOrg"
              form-type="input"
              label="颁发机构"
              placeholder="请输入颁发机构"
            />
            <CustomFormItem
              v-model="form.description"
              showType="dialog"
              prop="description"
              form-type="input"
              type="textarea"
              autosize
              label="证书描述"
              placeholder="请输入证书描述"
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

import { userCertificateSaveApi } from '@/api/userProfile'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

import { CertificateType, CertificateTypeOptions } from '../enum'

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
  certificateName: '', // 证书名称
  certificateNo: '', // 证书编号
  issueOrg: '', // 颁发机构
  issueDate: '', // 颁发时间
  expireDate: '', // 有效期
  description: '', // 证书描述
  type: CertificateType.SINGLE_CERTIFICATE, // 证书类型
})

const rules = ref({
  certificateName: [
    { required: true, message: '请输入证书名称', trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择证书类别', trigger: 'blur' }],
  issueDate: [{ required: true, message: '请选择发证日期', trigger: 'blur' }],
  issueOrg: [{ required: true, message: '请输入颁发机构', trigger: 'blur' }],
  userId: [{ required: true, message: '请选择获奖人', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const resetForm = () => {
  form.value = {
    id: 0, // 主键ID
    userId: user?.userInfo?.userId || '', // 用户ID 默认自己
    certificateName: '', // 证书名称
    certificateNo: '', // 证书编号
    issueOrg: '', // 颁发机构
    issueDate: '', // 颁发时间
    expireDate: '', // 有效期
    description: '', // 证书描述
    type: CertificateType.SINGLE_CERTIFICATE, // 证书类型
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

        const res = await userCertificateSaveApi(query)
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
  eventbus.$on('editHonor', (row: any) => {
    form.value = { ...row, type: String(row.type) }
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editHonor')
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
