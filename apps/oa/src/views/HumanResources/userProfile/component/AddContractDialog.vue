<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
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
                  />
                </div>
              </div>
            </div>

            <!-- <CustomFormItem
              v-model="form.contractNo"
              showType="dialog"
              prop="contractNo"
              form-type="input"
              label="合同编号"
              placeholder="请输入合同编号"
            /> -->
          </Form>

          <!-- <div
            class="mt-[38px] mb-[12px] border-b border-(--border-dark) pb-[22px]"
          >
            <div class="font-bold text-(--text-primary)">
              <span
                class="mr-[8px] inline-block h-[8px] w-[8px] rounded-full bg-(--primary-color)"
              ></span>
              历史操作
            </div>

            <div class="mt-[8px] pl-[20px] text-(--text-regular)">
              查看历史操作合同记录
            </div>
          </div>

          <div class="history-table">
            <vxe-table
              :data="tableData"
              :row-config="{ isHover: true }"
              align="center"
              border="none"
              height="300"
            >
              <vxe-column type="seq" width="70"></vxe-column>
              <vxe-column field="name" title="Name"></vxe-column>
              <vxe-column field="sex" title="Sex"></vxe-column>
              <vxe-column field="age" title="Age"></vxe-column>
            </vxe-table>
          </div> -->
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

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'

import { userContractSaveApi } from '@/api/userProfile'
import { useAppStore } from '@/store'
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

.history-table {
  padding: 24px 24px;

  background:
    radial-gradient(circle at 6px 6px, var(--border-dark) 2px, transparent 2px)
      repeat-x 0 0 / 9px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-x 0 100% / 12px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-y 0 0 / 9px 12px,
    radial-gradient(
        circle at 6px 6px,
        var(--border-dark) 2px,
        transparent 2.1px
      )
      repeat-y 100% 0 / 10px 12px;
  background-color: transparent;

  :deep(.vxe-table--render-wrapper) {
    background-color: transparent !important;
    color: var(--text-primary);
    border: 1px solid var(--border-dark);
    border-radius: 12px !important;
    overflow: hidden;

    .vxe-filter--btn {
      font-size: 12px !important;
    }
    .vxe-table--header-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--column,
    .vxe-table--body {
      background-color: transparent !important;
    }
    .vxe-table--header-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-table--scroll-y-virtual {
      display: none;
    }

    .row--hover {
      background: var(--fill-light);
    }
  }
}
</style>
