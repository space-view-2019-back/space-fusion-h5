<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="880"
    :title="getTitle"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="110"
        label-position="left"
        :disabled="mode === 'view'"
      >
        <div class="form-grid">
          <FormItem label="项目名称" prop="projectName">
            <Input
              v-model="form.projectName"
              placeholder="请输入项目名称"
              clearable
              maxlength="200"
            />
          </FormItem>

          <FormItem label="项目分类" prop="projectCategory">
            <SelectV2
              v-model="form.projectCategory"
              placeholder="请选择项目分类"
              clearable
              :options="projectCategoryOptions"
            />
          </FormItem>

          <FormItem label="用户" prop="userName">
            <Input
              v-model="form.userName"
              placeholder="请输入委托方/客户单位名称"
              clearable
              maxlength="200"
            />
          </FormItem>

          <FormItem label="项目负责人" prop="projectLeaderId">
            <UserSelectSearch
              v-model="form.projectLeaderId"
              :options="userStore.userList"
              :inputFull="true"
              userDialogTitle="项目负责人"
              :Base="{ userNicknameMap: userStore.idNicknameMap }"
              :disabled="mode === 'view'"
              @update:model-value="handleProjectLeaderIdUpdate"
            />
          </FormItem>

          <FormItem label="责任部门" prop="responsibleDeptId">
            <SelectV2
              v-model="form.responsibleDeptId"
              placeholder="请选择责任部门"
              clearable
              filterable
              :options="deptOptions"
            />
          </FormItem>

          <FormItem
            label="用户初步诉求"
            prop="userInitialDemand"
            class="form-grid__full"
          >
            <Input
              v-model="form.userInitialDemand"
              type="textarea"
              :rows="4"
              maxlength="1000"
              show-word-limit
              placeholder="客户提出的原始需求描述"
            />
          </FormItem>
        </div>
      </Form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <div class="dialog-footer__left">
          <Button
            v-if="mode === 'create'"
            @click="handleSaveDraft"
            :loading="draftLoading"
            type="warning"
            link
          >
            存为草稿
          </Button>
        </div>
        <div class="dialog-footer__right">
          <Button
            v-if="mode === 'view'"
            type="primary"
            @click="dialogFormVisible = false"
          >
            关闭
          </Button>
          <template v-else>
            <Button link @click="dialogFormVisible = false">取消</Button>
            <Button
              type="primary"
              :loading="loading"
              @click="handleConfirm(ruleFormRef)"
            >
              {{ mode === 'create' ? '创建' : '保存' }}
            </Button>
          </template>
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  createProjectApi,
  getProjectDetailApi,
  ProjectFormData,
  updateProjectApi,
} from '@bizOps/api/project'
import { PROJECT_CATEGORY_OPTIONS } from '@bizOps/constants/projectEnums'
import { useUserStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  SelectV2,
  UserSelectSearch,
} from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import {
  batchDeleteLocalProjectDraft,
  saveLocalProjectDraft,
} from './utils/projectDraftStorage'
import { useDeptOptions } from './utils/deptOptions'

const mode = ref<'create' | 'edit' | 'view'>('create')
const draftLoading = ref(false)
const currentDraftId = ref<string>()

const userStore = useUserStore()

/** 责任部门下拉选项（部门树扁平化） */
const { deptOptions } = useDeptOptions()

/** 枚举下拉选项（后端固定枚举） */
const projectCategoryOptions = computed(() => PROJECT_CATEGORY_OPTIONS)

const getTitle = computed(() => {
  switch (mode.value) {
    case 'create':
      return '创建项目'
    case 'edit':
      return '编辑项目'
    case 'view':
      return '查看项目'
    default:
      return '项目'
  }
})

const dialogFormVisible = ref(false)
const ruleFormRef = ref<FormInstance>()

const rules = reactive<FormRules>({
  projectName: [
    {
      required: true,
      message: '项目名称不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 200,
      message: '项目名称不能超过200个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectCategory: [
    {
      required: true,
      message: '项目分类不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  userName: [
    {
      required: true,
      message: '用户不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 200,
      message: '用户不能超过200个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectLeaderId: [
    {
      required: true,
      message: '项目负责人不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  responsibleDeptId: [
    {
      required: true,
      message: '责任部门不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  userInitialDemand: [
    {
      max: 1000,
      message: '用户初步诉求不能超过1000个字符',
      trigger: ['blur', 'change'],
    },
  ],
})

const baseForm: ProjectFormData = {
  projectName: '',
  // 新建默认开拓项目，后续通过「转立项」流转为立项项目
  projectType: 1,
  projectCategory: undefined as unknown as number,
  userName: '',
  projectLeaderId: '',
  responsibleDeptId: '',
  userInitialDemand: '',
}

const form = ref<ProjectFormData>(cloneDeep(baseForm))

const handleProjectLeaderIdUpdate = () => {
  setTimeout(() => {
    ruleFormRef.value?.validateField('projectLeaderId')
  }, 100)
}

const loading = ref(false)

/** 提交字段与后端 ProjectCreateDTO / ProjectUpdateDTO 对齐 */
const buildSubmitPayload = () => {
  const payload = cloneDeep(form.value)
  return {
    projectName: (payload.projectName || '').trim(),
    projectCategory: Number(payload.projectCategory),
    projectType: Number(payload.projectType) || 1,
    userName: (payload.userName || '').trim(),
    projectLeaderId: payload.projectLeaderId,
    responsibleDeptId: String(payload.responsibleDeptId || ''),
    userInitialDemand: (payload.userInitialDemand || '').trim(),
  }
}

const deleteDraftAfterCreate = () => {
  const draftId = currentDraftId.value
  if (!draftId) return
  batchDeleteLocalProjectDraft([draftId])
  currentDraftId.value = undefined
}

const handleSaveDraft = async () => {
  const projectName = (form.value.projectName || '').trim()
  if (!projectName) {
    ElMessage.warning('请先填写项目名称')
    return
  }

  if (projectName.length > 200) {
    ElMessage.warning('项目名称不能超过200个字符')
    return
  }

  draftLoading.value = true
  try {
    const draftId = saveLocalProjectDraft({
      id: currentDraftId.value,
      projectName,
      projectData: JSON.stringify(form.value),
      // 新建草稿标为手动；已有草稿（含导入）保留原 sourceType
      sourceType: currentDraftId.value ? undefined : 'manual',
    })
    currentDraftId.value = draftId
    ElMessage.success('草稿保存成功')
    dialogFormVisible.value = false
  } catch (error) {
    console.error('草稿保存失败:', error)
    ElMessage.error('草稿保存失败')
  } finally {
    draftLoading.value = false
  }
}

/** 表单校验通过后直接创建/保存 */
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (!valid) {
      console.log('表单验证失败:', fields)
      return
    }
    const payload = buildSubmitPayload()
    loading.value = true
    try {
      const { status } =
        mode.value === 'create'
          ? await createProjectApi(payload)
          : await updateProjectApi({ ...payload, id: form.value.id! })
      if (status) {
        if (mode.value === 'create') {
          try {
            deleteDraftAfterCreate()
          } catch (error) {
            console.error('创建成功后删除草稿失败:', error)
          }
        }
        ElMessage.success(mode.value === 'create' ? '创建成功' : '保存成功')
        form.value = cloneDeep(baseForm)
        dialogFormVisible.value = false
        mode.value === 'create'
          ? eventbus.$emit('searchProject')
          : eventbus.$emit('queryTable')
      }
    } catch (error) {
      console.error('操作失败:', error)
    } finally {
      loading.value = false
    }
  })
}

const fillFormFromDetail = (detail: Partial<ProjectFormData>) => {
  form.value = {
    ...cloneDeep(baseForm),
    ...detail,
  }
}

onMounted(() => {
  eventbus.$on('openCreateProjectDialog', async (data: any) => {
    mode.value = data.mode
    currentDraftId.value = undefined

    // 责任部门下拉依赖部门树，未加载时先补拉
    if (!userStore.deptList?.length) {
      await userStore.getDeptList()
    }

    if (data.mode === 'create') {
      // 从草稿/导入进入创建：回填草稿中的表单数据
      if (data.row) {
        fillFormFromDetail(data.row)
        delete (form.value as any).id
        if (data.draftId) {
          currentDraftId.value = data.draftId
        }
      } else {
        form.value = cloneDeep(baseForm)
      }
    } else if (data.row?.id) {
      try {
        const { status, info } = await getProjectDetailApi(data.row.id)
        if (status && info) {
          fillFormFromDetail(info)
        } else {
          fillFormFromDetail(data.row)
        }
      } catch (error) {
        console.error('获取项目详情失败:', error)
        fillFormFromDetail(data.row)
      }
    }

    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateProjectDialog')
})
</script>

<style lang="scss" scoped>
.dialog-body {
  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 32px;

    :deep(.el-form-item) {
      margin-bottom: 20px;
    }

    /* 控件撑满各自栅格列，避免出现宽度参差 */
    :deep(.el-form-item__content > *) {
      flex: 1;
      min-width: 0;
    }
  }

  /* 跨整行的表单项 */
  .form-grid__full {
    grid-column: 1 / -1;
  }
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  &__right {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
}

:deep(.el-dialog) {
  margin-top: 10vh;
}

:deep(.el-dialog__body) {
  max-height: calc(80vh - 140px);
  overflow-y: auto;
  padding: 16px 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
