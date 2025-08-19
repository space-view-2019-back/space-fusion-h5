<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑荣誉' : '新增荣誉' }}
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
            基本身份信息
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
                :disabled="Boolean(form.id)"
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
            />

            <CustomFormItem
              v-model="form.fileBase"
              showType="dialog"
              prop="fileBase"
              form-type=""
              class="!pt-0"
              label="上传附件"
            />

            <div>
              <UploadList
                class="!p-[0px]"
                v-model:fileList="fileList"
                :showList="false"
                tip="支持xlsx、xls、csv格式"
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
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  UploadList,
  UserSelectSearch,
} from '@monorepo/ui'

import CustomTag from '@/components/CustomTag.vue'

import { uploadFileApi } from '@/api/sat-basic/file'
import {
  userAwardSaveApi,
  userCertificateBatchImportApi,
  userCertificateBatchImportTemplateApi,
} from '@/api/userProfile'
import { useAppStore } from '@/store'
import { useProfileStore } from '@/store/modules/profile'
import { useUserStore } from '@/store/modules/user'
import eventbus from '@/utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const fileList = ref<any[]>([])

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const appStore = useAppStore()
const Profile = useProfileStore()
const user = useUserStore()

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
}

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    fileList.value = []
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

onMounted(() => {
  eventbus.$on('editHonor', (row: any) => {
    if (row) {
      form.value = {
        ...form.value,
        ...row,
        attachmentList: row.attachments ? JSON.parse(row.attachments) : [],
      }
    }
    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('editHonor')
})

const formRef = ref<FormInstance>()
const loading = ref(false)
const handleConfirm = async () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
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
          _visible.value = false
          emit('refresh')
        }
      } catch (error) {
        console.log(error)
      } finally {
        loading.value = false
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

:deep(.dialog-form-item) {
  &::after {
    display: none;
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

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
