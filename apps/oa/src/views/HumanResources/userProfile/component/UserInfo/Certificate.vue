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
            :Base="{ ...Profile, userListAllMap: Profile.userNicknameMap }"
            :userDialogTitle="`员工`"
            :inputFull="true"
            :leftBorderRadius="true"
            :disabled="Boolean(form.id) || props.disabled"
            :class="!form.id ? '!bg-(--user-select-bg)' : ''"
          />
        </CustomFormItem>

        <div
          class="mt-[12px] mb-[12px] flex flex-wrap justify-between"
          v-auto-animate
        >
          <div :class="fromClass">
            <CustomFormItem
              v-model="form.issueOrg"
              showType="dialog"
              prop="issueOrg"
              form-type="input"
              label="颁发机构"
              placeholder="请输入颁发机构"
              allow-create
              filterable
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.certificateName"
              showType="dialog"
              prop="certificateName"
              form-type="input"
              label="证书名称"
              placeholder="请输入证书名称"
              allow-create
              filterable
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.certificateNo"
              showType="dialog"
              prop="certificateNo"
              form-type="input"
              label="证书编号"
              placeholder="请输入证书编号"
              allow-create
              filterable
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <!-- <div :class="fromClass">
            <CustomFormItem
                  v-model="form.type"
                  showType="dialog"
                  filterable
                  prop="type"
                  form-type="select"
                  label="证书类别"
                  placeholder="请选择证书类别"
                  :options="CertificateTypeOptions"
                  allow-create
                  label-position="top"
                  :inputFullWidth="true"
                /> 
              </div> -->

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.issueDate"
              showType="dialog"
              prop="issueDate"
              form-type="datePicker"
              label="发证日期"
              required
              placeholder="请选择发证日期"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.sideType"
              showType="dialog"
              prop="sideType"
              form-type="select"
              label="外部类型"
              clearable
              placeholder="请选择外部类型"
              :options="[
                {
                  label: '内部类型（需复审）',
                  value: '2',
                },
                {
                  label: '外部类型',
                  value: '1',
                },
              ]"
              @change="handleSideTypeChange"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>

          <div :class="fromClass">
            <div class="flex h-full w-full items-center justify-between">
              <CustomFormItem
                v-model="form.whetherNeedReview"
                :disabled="form.sideType == '2' || props.disabled"
                showType="dialog"
                prop="whetherNeedReview"
                form-type="switch"
                class="w-full"
                label="是否需要复审"
                :inputFullWidth="true"
              />
            </div>
          </div>

          <div :class="fromClass" v-if="form.whetherNeedReview">
            <CustomFormItem
              v-model="form.expireDate"
              showType="dialog"
              prop="expireDate"
              form-type="datePicker"
              label="复审日期"
              required
              placeholder="请选择复审日期"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
          </div>
        </div>

        <CustomFormItem
          v-model="form.description"
          showType="dialog"
          prop="description"
          form-type="input"
          type="textarea"
          class="!pt-0"
          autosize
          label="证书描述"
          placeholder="请输入证书描述"
          label-position="top"
          :inputFullWidth="true"
          :disabled="props.disabled"
        />

        <CustomFormItem
          v-model="form.fileBase"
          showType="dialog"
          prop="fileBase"
          form-type=""
          class="!pt-0"
          label="上传附件"
          :disabled="props.disabled"
        />

        <div>
          <UploadList
            class="!p-[0px]"
            v-model:fileList="fileList"
            :showList="false"
            tip="支持xlsx、xls、csv格式"
            v-if="!props.disabled"
            @change="handleChange"
          />

          <div
            class="upload-list mt-[10px] max-h-[200px] min-h-[30px] overflow-y-auto"
          >
            <div
              v-for="(i, index) in form.attachmentList"
              :key="index"
              class="mb-[10px]"
            >
              <el-alert
                title=""
                effect="dark"
                type="info"
                class="file-alert"
                :closable="false"
              >
                <div class="flex items-center justify-between">
                  <div class="flex-1 text-sm">
                    {{ getFileName(i) }}
                  </div>

                  <div>
                    <Button
                      type="info"
                      size="small"
                      text
                      class="!ml-[5px] !p-[6px]"
                      @click="handleDownload(i)"
                    >
                      <svg-icon
                        icon-class="down"
                        size="14"
                        color="var(--icon-primary)"
                      />
                    </Button>

                    <Button
                      type="danger"
                      size="small"
                      text
                      class="!ml-[5px] !p-[6px]"
                      v-if="!props.disabled"
                      @click="handleRemove(i)"
                    >
                      <svg-icon
                        icon-class="remove"
                        size="18"
                        color="var(--error-color)"
                      />
                    </Button>
                  </div>
                </div>
              </el-alert>
            </div>
          </div>
        </div>
      </Form>
    </div>
  </div>
</template>

<script setup lang="ts">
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
  Button,
  CustomFormItem,
  Form,
  UploadList,
  UserSelectSearch,
} from '@monorepo/ui'

import { uploadFileApi } from '@/api/sat-basic/file'
import { userCertificateSaveApi } from '@/api/userProfile'
import { useAppStore } from '@/store'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'

import { CertificateType, CertificateTypeOptions } from '../../enum'

const props = defineProps<{
  currentUser?: any
  certificate?: any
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
  certificateName: '', // 证书名称
  certificateNo: '', // 证书编号
  fileBase: '',
  issueOrg: '', // 颁发机构
  issueDate: '', // 颁发时间
  expireDate: '', // 复审时间
  description: '', // 证书描述
  type: CertificateType.SINGLE_CERTIFICATE, // 证书类型
  whetherNeedReview: false, // 是否需要复审
  sideType: '1', // 外部类型
  attachmentList: [], // 附件列表
})
const fileList = ref<any[]>([])

const rules = ref({
  certificateName: [
    { required: true, message: '请输入证书名称', trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择证书类别', trigger: 'blur' }],
  issueDate: [{ required: true, message: '请选择发证日期', trigger: 'blur' }],
  issueOrg: [{ required: true, message: '请输入颁发机构', trigger: 'blur' }],
  userId: [{ required: true, message: '请选择获奖人', trigger: 'blur' }],
  expireDate: [{ required: true, message: '请选择复审日期', trigger: 'blur' }],
})

const formRef = ref<FormInstance>()

const resetForm = () => {
  form.value = {
    id: 0, // 主键ID
    userId: user?.userInfo?.userId || '', // 用户ID 默认自己
    certificateName: '', // 证书名称
    certificateNo: '', // 证书编号
    fileBase: '',
    issueOrg: '', // 颁发机构
    issueDate: '', // 颁发时间
    expireDate: '', // 复审时间
    description: '', // 证书描述
    type: CertificateType.SINGLE_CERTIFICATE, // 证书类型
    whetherNeedReview: false, // 是否需要复审
    sideType: '1', // 外部类型
    attachmentList: [], // 附件列表
  }
}

const appStore = useAppStore()
const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[12px]'
})

const handleDownload = (item: any) => {
  const a = document.createElement('a')
  a.href = item.url
  a.download = item.name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    document.body.removeChild(a)
  }, 100)
}

const handleRemove = (item: any) => {
  form.value.attachmentList = form.value.attachmentList.filter(
    (i: any) => i !== item
  )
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

const getFileName = (item: any) => {
  return item?.split('_')[1]
}

const handleChange = (file: any) => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      const res = await uploadFileApi(appStore.systemId, file.raw)
      if (res.status) {
        // @ts-ignore
        form.value.attachmentList.push(res.info)
        // 上传一个后，清空文件列表
        fileList.value = []

        if (!form.value.id) {
          return
        }

        const query: any = {
          ...form.value,
        }

        if (!query.id) {
          // @ts-ignore
          delete query.id
        }

        const res2 = await userCertificateSaveApi(query)
        if (res2.status) {
          ElMessage.success('上传成功')
          emit('refresh')
        }
      }
    }
  })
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

const handleSideTypeChange = (value: string) => {
  if (value === '2') {
    form.value.whetherNeedReview = true
  }
}

watch(
  [() => props.certificate],
  () => {
    if (props.certificate) {
      form.value = {
        ...form.value,
        ...props.certificate,
        attachmentList: props.certificate.attachments
          ? JSON.parse(props.certificate.attachments)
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

<style scoped lang="scss"></style>

<style scoped lang="scss">
:deep(.dialog-form-item) {
  &::after {
    display: none;
  }
}

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
