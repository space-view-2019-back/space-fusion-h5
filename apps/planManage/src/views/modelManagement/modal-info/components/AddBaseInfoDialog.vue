<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      showCloseType="danger"
      :showCloseBtn="Boolean(form.id)"
      destroy-on-close
      :customClass="
        Boolean(form.id) ? 'classify-dialog space-between' : 'classify-dialog'
      "
      @confirm="handleSubmit"
      closeBtnText="删除"
      :closeBtn="deleteRow"
      submit-text="保存提交"
      :loading="loading"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑' : '新增' }}型号基本信息
          </div>
        </div>
      </template>

      <div
        class="mx-auto mt-[12px] h-[calc(100%-20px)] max-w-[930px]"
        ref="container"
      >
        <div class="mt-[12px]">
          <div
            class="mb-[16px] flex items-center border-b border-(--border-dark) pb-[52px] font-bold text-(--text-primary)"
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
            label-width="200px"
            label-position="left"
            v-auto-animate
            :scrollToError="true"
            :scroll-into-view-options="{
              block: 'center',
              behavior: 'smooth',
            }"
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pb-[30px] pl-[8px]"
          >
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              prop="name"
              form-type="input"
              label-position="top"
              label="型号名称"
              placeholder="请输入型号名称"
              required
              :inputFullWidth="true"
            />

            <CustomFormItem
              v-model="form.code"
              showType="dialog"
              prop="code"
              form-type="input"
              label-position="top"
              label="型号代号"
              placeholder="请输入型号代号"
              required
              :inputFullWidth="true"
            />

            <CustomFormItem
              v-model="form.type"
              showType="dialog"
              prop="type"
              form-type="select"
              label-position="top"
              label="型号类别"
              :inputFullWidth="true"
              :options="[
                {
                  label: '宇航',
                  value: '宇航',
                },
                {
                  label: '研发',
                  value: '研发',
                },
              ]"
              placeholder="请选择型号类别"
              required
            />

            <CustomFormItem
              v-model="form.useAccount"
              showType="dialog"
              prop="useAccount"
              form-type=""
              label="责任人"
              :options="Base.userSelect"
              placeholder="请选择责任人"
              :user-nickname-map="Base.userNicknameMap"
              label-position="top"
              required
              :inputFullWidth="true"
            >
              <UserSelectSearch
                v-model="form.useAccount"
                :options="Base.userSelect"
                user-dialog-title="责任人"
                :Base="Base"
                :inputFull="true"
                :left-border-radius="true"
              />
            </CustomFormItem>

            <CustomFormItem
              v-model="form.projectUserId"
              showType="dialog"
              prop="projectUserId"
              form-type=""
              label="项目经理"
              :options="Base.userSelect"
              placeholder="请选择项目经理"
              :user-nickname-map="Base.userNicknameMap"
              label-position="top"
              required
              :inputFullWidth="true"
            >
              <UserSelectSearch
                v-model="form.projectUserId"
                :options="Base.userSelect"
                user-dialog-title="项目经理"
                :Base="Base"
                :inputFull="true"
                :left-border-radius="true"
              />
            </CustomFormItem>

            <CustomFormItem
              v-model="form.satelliteCount"
              showType="dialog"
              prop="satelliteCount"
              form-type="inputNumber"
              label="卫星数量"
              :min="0"
              :max="999"
              placeholder="请输入卫星数量"
              required
            />

            <CustomFormItem
              v-model="form.spaceWeight"
              showType="dialog"
              prop="spaceWeight"
              form-type="inputNumber"
              label="航天器重量（KG）"
              placeholder="请输入航天器重量"
              :min="0"
              :max="999999999"
              required
            />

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
              required
              :inputFullWidth="true"
            />

            <CustomFormItem
              v-model="form.outFactoryDate"
              showType="dialog"
              prop="outFactoryDate"
              form-type="datePicker"
              label-position="top"
              label="计划出厂时间"
              value-format="YYYY-MM-DD"
              format="YYYY-MM-DD"
              placeholder="请选择计划出厂时间"
              required
              :inputFullWidth="true"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除吗？`"
      :confirm-type="`danger`"
      @confirm="deleteConfirm"
      :loading="deleteLoading"
      append-to-body
    />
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

import { ElMessage, FormInstance } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  BaseDialog,
  Button,
  ConfirmDialog,
  CustomFormItem,
  Form,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'

import { saveBasicInfoApi, SaveBasicInfoApiData } from '@/api/model/index2'
import { getModelListApiRES } from '@/api/model/index2'
import { removeModelApi } from '@/api/model/index2'
import { useAppStore } from '@/store/modules/app'
import { useBaseStore } from '@/store/modules/baseManage'
import eventbus from '@/utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)
const form = ref<SaveBasicInfoApiData>({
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

const minWidth = 400
const Base = useBaseStore()
const appStore = useAppStore()

const fromClass = computed(() => {
  return 'w-[calc(50%-12px)]'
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
  spaceWeight: [
    { required: true, message: '请输入航天器重量', trigger: 'blur' },
  ],
})

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (!props.visible) {
    restForm()
  }
})
const restForm = () => {
  form.value = {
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
  }
}

onMounted(() => {
  eventbus.$on('showAddBaseInfoDialog', () => {
    _visible.value = true
  })

  eventbus.$on('baseInfoDialog', (row: getModelListApiRES) => {
    form.value = row
    _visible.value = true
  })
})

const formRef = ref<FormInstance>()
const loading = ref(false)
const handleSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const query = {
          ...form.value,
        }

        if (!form.value.id) {
          delete query.id
        }

        const res = await saveBasicInfoApi(query)
        if (res.status) {
          ElMessage.success('保存成功')
          _visible.value = false
          eventbus.$emit('refreshModelList')
        }
      } catch (error) {
        console.log(error)
      } finally {
        loading.value = false
      }
    }
  })
}

const deleteDialogVisible = ref(false)
const deleteData = ref<getModelListApiRES>()
const deleteRow = () => {
  deleteDialogVisible.value = true
}

const deleteLoading = ref(false)
const deleteConfirm = async () => {
  if (!form.value?.id) return
  try {
    deleteLoading.value = true
    const res = await removeModelApi(form.value?.id)
    if (res.status) {
      eventbus.$emit('refreshModelList')
      deleteDialogVisible.value = false
    }
  } catch (error) {
    console.log(error)
  } finally {
    deleteLoading.value = false
  }
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      width: 129px !important;
      margin-right: 0 !important;
      background-color: var(--primary-color) !important;

      &.el-button--danger {
        background-color: #f56c6c !important;
      }

      &:hover {
        background-color: var(--primary-color) !important;
      }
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
        color: var(--success) !important;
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

:deep(.el-form-item__content) {
  & > div {
    width: 100%;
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

<style lang="scss">
#app {
  .custom-dialog {
    &.space-between {
      .right-footer {
        justify-content: space-between;
      }
    }
  }
  .right-footer {
    display: flex;

    .el-button {
      &:hover {
        background-color: #3375b9 !important;
      }
      &.el-button--danger {
        &:hover {
          background-color: #b25252 !important;
        }
      }
    }
  }
}
</style>
