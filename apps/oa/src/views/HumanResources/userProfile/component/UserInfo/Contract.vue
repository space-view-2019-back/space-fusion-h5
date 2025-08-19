<template>
  <div class="mt-[12px] h-[calc(100%-20px)] px-[20px]" ref="container">
    <div class="mx-auto w-[930px]" v-auto-animate>
      <div
        class="mt-[38px] mb-[12px] flex items-center border-b border-(--border-dark) pb-[22px] font-bold text-(--text-primary)"
      >
        <span
          class="mr-[8px] h-[8px] w-[8px] rounded-full bg-(--primary-color)"
        ></span>
        基本信息
      </div>

      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="150px"
        label-position="left"
        v-auto-animate
        :autoItemWidth="true"
        require-asterisk-position="left"
        class="h-full"
      >
        <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
          <div :class="fromClass">
            <CustomFormItem
              v-model="form.userId"
              showType="dialog"
              prop="userId"
              form-type=""
              class="!mb-0"
              label="姓名"
              required
              placeholder="请输入姓名"
              label-position="top"
              :inputFullWidth="true"
            >
              <UserSelectSearch
                v-model="form.userId"
                :options="Profile.userSelect"
                :Base="{
                  ...Profile,
                  userListAllMap: Profile.userNicknameMap,
                }"
                :userDialogTitle="`员工`"
                :inputFull="true"
                :leftBorderRadius="true"
                :disabled="Boolean(form.id) || props.disabled"
                :class="!form.id ? '!bg-(--user-select-bg)' : ''"
              />
            </CustomFormItem>
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.companyName"
              showType="dialog"
              prop="companyName"
              form-type="input"
              label="合同公司"
              allow-create
              filterable
              placeholder="请输入合同公司"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.contractNo"
              showType="dialog"
              prop="contractNo"
              form-type="input"
              label="合同编号"
              allow-create
              filterable
              placeholder="请输入合同编号"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.contractType"
              showType="dialog"
              prop="contractType"
              form-type="select"
              label="合同类型"
              placeholder="请选择合同类型"
              :options="ContractTypeOptions"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.startDate"
              showType="dialog"
              prop="startDate"
              form-type="datePicker"
              label="合同开始时间"
              placeholder="请选择合同开始时间"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.endDate"
              showType="dialog"
              prop="endDate"
              form-type="datePicker"
              label="合同结束时间"
              placeholder="请选择结束时间"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.signDate"
              showType="dialog"
              prop="signDate"
              form-type="datePicker"
              label="合同签订时间"
              placeholder="请选择签订时间"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.terminationDate"
              showType="dialog"
              prop="terminationDate"
              form-type="datePicker"
              label="合同终止时间"
              placeholder="请选择终止时间"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>
          <div :class="fromClass">
            <div class="flex h-full w-full items-center justify-between">
              <CustomFormItem
                v-model="form.whetherOpenEnded"
                showType="dialog"
                filterable
                prop="whetherOpenEnded"
                required
                form-type="switch"
                class="w-full"
                label="是否无固定期限"
                allow-create
                :inputFullWidth="true"
                :disabled="props.disabled"
              />
            </div>
          </div>
        </div>
      </Form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, defineEmits, ref, watch } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import { CustomFormItem, Form, UserSelectSearch } from '@monorepo/ui'

import { userContractSaveApi } from '@/api/userProfile'
import { useAppStore } from '@/store'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'

import { ContractType, ContractTypeOptions } from '../../enum'

const props = defineProps<{
  currentUser?: any
  contract?: any
  disabled?: boolean
}>()

const Profile = useProfileStore()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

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
  whetherOpenEnded: false, // 是否无固定期限
})

const rules = ref({
  userId: [{ required: true, message: '请选择员工', trigger: 'blur' }],
  companyName: [{ required: true, message: '请输入合作公司', trigger: 'blur' }],
  contractType: [
    { required: true, message: '请选择合同类型', trigger: 'blur' },
  ],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'blur' }],
  signDate: [{ required: true, message: '请选择签订时间', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const appStore = useAppStore()
const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[12px]'
})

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
    whetherOpenEnded: false, // 是否无固定期限
  }
}

const handleLoading = (loading: boolean) => {
  if (loading) {
    loadingInstance.value = ElLoading.service({
      target: '.custom-honor-dialog .el-dialog__body',
      lock: true,
      text: '提交中...',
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

watch(
  [() => props.contract],
  () => {
    if (props.contract) {
      form.value = {
        ...form.value,
        ...props.contract,
        attachmentList: props.contract.attachments
          ? JSON.parse(props.contract.attachments)
          : [],
      }
    }
  },
  {
    immediate: true,
  }
)

// 暴露方法给父组件使用
defineExpose({
  handleSubmit,
  resetForm,
  form,
})
</script>

<style scoped lang="scss">
:deep(.dialog-form-item) {
  &::after {
    display: none;
  }
}
</style>
