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
        :scrollToError="true"
        :scroll-into-view-options="{
          block: 'center',
          behavior: 'smooth',
        }"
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
            :disabled="Boolean(form.id) || props.disabled"
            :leftBorderRadius="true"
            :class="!form.id ? '!bg-(--user-select-bg)' : ''"
          />
        </CustomFormItem>

        <div class="mt-[12px] mb-[12px] flex flex-wrap justify-between">
          <div :class="fromClass">
            <CustomFormItem
              :value="getDeptName(form.deptId)"
              v-if="form.id"
              showType="dialog"
              prop="deptId"
              form-type="input"
              label="组织架构"
              placeholder="请选择组织架构"
              disabled
              label-position="top"
              :inputFullWidth="true"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-if="form.id"
              v-model="form.position"
              showType="dialog"
              prop="position"
              form-type="input"
              label="职位"
              allow-create
              disabled
              filterable
              placeholder="请选择职位"
              label-position="top"
              :inputFullWidth="true"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.issueOrg"
              showType="dialog"
              prop="issueOrg"
              form-type="input"
              label="发证机构"
              allow-create
              :disabled="props.disabled"
              filterable
              placeholder="请选择发证机构"
              label-position="top"
              :inputFullWidth="true"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.awardName"
              showType="dialog"
              prop="awardName"
              form-type="input"
              label="荣誉证书名称"
              allow-create
              :disabled="props.disabled"
              filterable
              placeholder="请输入荣誉证书名称"
              label-position="top"
              :inputFullWidth="true"
            />
          </div>

          <div :class="fromClass">
            <CustomFormItem
              v-model="form.awardType"
              showType="dialog"
              prop="awardType"
              form-type="input"
              label="荣誉类别"
              allow-create
              :disabled="props.disabled"
              filterable
              placeholder="请选择荣誉类别"
              label-position="top"
              :inputFullWidth="true"
            />
          </div>

          <div :class="fromClass" class="relative">
            <CustomFormItem
              v-model="form.awardDate"
              showType="dialog"
              prop="awardDate"
              form-type="datePicker"
              class="!mb-0"
              label="获得荣誉时间"
              placeholder="请选择获得荣誉时间"
              label-position="top"
              :inputFullWidth="true"
              :disabled="props.disabled"
            />
            <CustomTag
              class="absolute top-[12px] right-0"
              type="success"
              size="small"
              v-if="form.awardDate"
            >
              {{ getHonorDate(form.awardDate) }}
            </CustomTag>
          </div>
        </div>

        <CustomFormItem
          v-model="form.description"
          showType="dialog"
          prop="description"
          form-type="input"
          required
          label="荣誉描述"
          placeholder="请输入荣誉描述"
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
import dayjs from 'dayjs'

import { computed, defineEmits, ref, watch } from 'vue'

import { ElLoading, ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Form,
  UploadList,
  UserSelectSearch,
} from '@monorepo/ui'

import CustomTag from '@/components/CustomTag.vue'

import { uploadFileApi } from '@/api/sat-basic/file'
import { userAwardSaveApi } from '@/api/userProfile'
import { useAppStore } from '@/store'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const fileList = ref<any[]>([])

const appStore = useAppStore()
const Profile = useProfileStore()
const user = useUserStore()

const props = defineProps<{
  currentUser?: any
  honor?: any
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const form = ref({
  id: 0, // 主键ID
  userId: user?.userInfo?.userId || '', // 用户ID 默认自己
  fileBase: '',
  name: '',
  deptId: '',
  position: '',
  issueOrg: '',
  awardName: '',
  awardType: '',
  awardDate: '',
  description: '',
  attachmentList: [],
})

const resetForm = () => {
  form.value = {
    id: 0, // 主键ID
    userId: user?.userInfo?.userId || '', // 用户ID 默认自己
    fileBase: '',
    name: '',
    deptId: '',
    position: '',
    issueOrg: '',
    awardName: '',
    awardType: '',
    awardDate: '',
    description: '',
    attachmentList: [],
  }
  fileList.value = []
}

const formRef = ref<FormInstance>()
const loading = ref(false)
const loadingInstance = ref<InstanceType<any>>()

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

const handleSubmit = async () => {
  if (loading.value) return

  formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
      handleLoading(loading.value)
      const query: any = {
        ...form.value,
      }

      try {
        if (!query.id) {
          // @ts-ignore
          delete query.id
        }

        const res = await userAwardSaveApi(query)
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

const rules = ref({
  userId: [{ required: true, message: '请选择员工', trigger: 'blur' }],
  awardName: [{ required: true, message: '请输入荣誉名称', trigger: 'blur' }],
  awardDate: [{ required: true, message: '请输入荣誉时间', trigger: 'blur' }],
  issueOrg: [{ required: true, message: '请输入颁发机构', trigger: 'blur' }],
})

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'w-[calc(50%-12px)] mb-[12px]'
})

const getHonorDate = (date: string) => {
  const years = dayjs().diff(dayjs(date), 'year', true)
  if (years % 1 === 0) {
    return `至今${years}年`
  }

  return `至今${years.toFixed(1)}`.replace('.', '年') + '月'
}

/**
 * 获取部门名称
 */
const getDeptName = (deptId: string) => {
  const dept = Profile.deptListMap[deptId]
  return dept?.deptName || '-'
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

        const res2 = await userAwardSaveApi(query)
        if (res2.status) {
          ElMessage.success('上传成功')
          emit('refresh')
        }
      }
    }
  })
}

const getFileName = (item: any) => {
  return item?.split('_')[1]
}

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

watch(
  [() => props.honor],
  () => {
    if (props.honor) {
      form.value = {
        ...form.value,
        ...props.honor,
        attachmentList: props.honor.attachments
          ? JSON.parse(props.honor.attachments)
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

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
