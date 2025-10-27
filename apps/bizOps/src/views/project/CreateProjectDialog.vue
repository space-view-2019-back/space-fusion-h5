<template>
  <Dialog
    v-model:visible="dialogFormVisible"
    width="1000"
    :title="getTitle"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-body">
      <Form
        :model="form"
        ref="ruleFormRef"
        :rules="rules"
        :label-width="120"
        label-position="left"
        :disabled="mode === 'view'"
      >
        <div class="form-row">
          <div class="form-col">
            <FormItem label="项目名称" prop="projectName">
              <Input
                v-model="form.projectName"
                placeholder="项目的全称"
                clearable
                maxlength="100"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="项目简称" prop="projectAbbreviation">
              <Input
                v-model="form.projectAbbreviation"
                clearable
                maxlength="50"
                placeholder="项目的缩写或简称"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="项目编号" prop="projectNumber">
              <Input
                v-model="form.projectNumber"
                placeholder="项目的唯一业务编号"
                clearable
                maxlength="50"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <CustomFormItem
              v-model="form.creatorUserId"
              showType="dialog"
              form-type="userSelectSearch"
              label="编制人"
              label-width="100px"
              userDialogTitle="编制人"
              prop="creatorUserId"
              class="projectLeaderId-form-item"
              :options="userStore.userList"
              :userNicknameMap="userStore.idNicknameMap"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <CustomFormItem
              v-model="form.projectLeaderId"
              showType="dialog"
              form-type="userSelectSearch"
              label="项目负责人"
              label-width="100px"
              userDialogTitle="项目负责人"
              required
              prop="projectLeaderId"
              class="projectLeaderId-form-item"
              :options="userStore.userList"
              :userNicknameMap="userStore.idNicknameMap"
              @update:model-value="handleProjectLeaderIdUpdate"
            />
          </div>
          <div class="form-col">
            <FormItem label="项目属性" prop="projectAttributes">
              <Input
                v-model="form.projectAttributes"
                clearable
                maxlength="200"
                placeholder="描述项目的一些关键属性或标签"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="资金来源" prop="fundingSource">
              <Input
                v-model="form.fundingSource"
                placeholder="项目的经费来源，例如：国家拨款、自筹等"
                clearable
                maxlength="100"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="客户名称" prop="customerName">
              <Input
                v-model="form.customerName"
                clearable
                maxlength="100"
                placeholder="项目的最终用户或客户名称"
              />
            </FormItem>
          </div>
        </div>
        <div class="form-row">
          <div class="form-col">
            <FormItem label="创建日期" prop="creationDate">
              <DatePicker
                v-model="form.creationDate"
                type="date"
                placeholder="记录的创建时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="预计研制周期" prop="developmentCycle">
              <Input
                v-model="form.developmentCycle"
                clearable
                maxlength="50"
                placeholder="项目的预计研制周期"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="开始时间" prop="startTime">
              <DatePicker
                v-model="form.startTime"
                type="date"
                placeholder="项目的正式启动日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="项目类别" prop="projectCategory">
              <Input
                v-model="form.projectCategory"
                clearable
                maxlength="50"
                placeholder="例如：型号、武器装备、技术服务"
              />
            </FormItem>
          </div>
        </div>

        <FormItem label="立项依据" prop="establishmentBasis">
          <Input
            v-model="form.establishmentBasis"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="项目立项的依据、背景文件或政策"
          />
        </FormItem>

        <FormItem label="交付物" prop="deliverables">
          <Input
            v-model="form.deliverables"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="项目完成后需要交付的成果物清单或描述"
          />
        </FormItem>

        <FormItem label="项目背景" prop="projectBackground">
          <Input
            v-model="form.projectBackground"
            type="textarea"
            :rows="4"
            maxlength="1000"
            show-word-limit
            placeholder="目所属的类别，例如：型号、武器装备、技术服务"
          />
        </FormItem>

        <FormItem label="其他说明" prop="otherNotes">
          <Input
            v-model="form.otherNotes"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="其他需要补充说明的事项"
          />
        </FormItem>
      </Form>
    </div>

    <template #footer v-if="mode !== 'view'">
      <Button
        @click="dialogFormVisible = false"
        type="primary"
        link
        style="margin-left: auto"
      >
        取消
      </Button>
      <Button
        type="primary"
        :loading="loading"
        @click="handleConfirm(ruleFormRef)"
      >
        {{ mode === 'create' ? '创建' : '保存' }}
      </Button>
    </template>

    <template #footer v-else>
      <Button @click="dialogFormVisible = false" type="primary">关闭</Button>
    </template>

    <!-- 审批信息对话框 -->
    <Dialog
      v-model:visible="approvalInfoDialogVisible"
      title="审批信息"
      width="800px"
      class="approval-info-dialog"
      :close-on-click-modal="false"
    >
      <div class="max-h-[calc(60vh)] overflow-y-auto pl-6">
        <Form ref="approvalInfoFormRef" :model="configList">
          <template v-for="(item, index) in configList" :key="item.id">
            <CustomFormItem
              showType="dialog"
              form-type=""
              :prop="item.required ? `${index}.value` : ''"
              :label="item.nodeName"
              :rules="
                item.required
                  ? [
                      {
                        required: true,
                        message: '请选择',
                        validator: getValidator(item),
                      },
                    ]
                  : []
              "
            >
              <UserSelectSearch
                :disabled="
                  !(
                    item.nodeType == NodeType.APPROVER_SINGLE ||
                    item.nodeType == NodeType.APPROVER_MULTIPLE ||
                    item.nodeType == NodeType.CC_USER
                  )
                "
                v-model="item.value"
                :options="userStore.userList"
                :inputFull="true"
                :userDialogTitle="item.nodeName"
                :Base="{ userNicknameMap: userStore.idNicknameMap }"
                @update:model-value="validateField(item, index)"
              />
            </CustomFormItem>
          </template>
        </Form>
      </div>
      <template #footer>
        <Button
          type="primary"
          :loading="approvalInfoLoading"
          @click="handleConfirmApprovalInfo(approvalInfoFormRef)"
        >
          确定
        </Button>
      </template>
    </Dialog>
  </Dialog>
</template>

<script lang="ts" setup>
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { useAppStore, useUserStore } from '@common/store'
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
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  UserSelectSearch,
} from '@monorepo/ui'

import {
  createProjectApi,
  getProjectDetailApi,
  ProjectCreateRequest,
  ProjectFormData,
  ProjectUpdateRequest,
  updateProjectApi,
} from '@/api/project'
import eventbus from '@/utils/eventbus'

const mode = ref<'create' | 'edit' | 'view'>('create')

enum NodeType {
  // 0 - 提交  表示节点类型为提交者，通常是流程的发起人。者
  SUBMITTER = 0,

  // 1 - 审批人（单选）表示节点类型为单选审批人，流程中只有一个审批人。
  APPROVER_SINGLE = 1,

  // 2 - 审批人（多选）表示节点类型为多选审批人，流程中有多个审批人。
  APPROVER_MULTIPLE = 2,

  // 3 - 审批人（默认单）表示节点类型为默认单个审批人，系统根据默认规则自动选择一个审批人。
  APPROVER_DEFAULT_SINGLE = 3,
  // 4- 抄送人（多选）表示节点类型为抄送人，无实际意义，不参与审批,追加在流程最后面
  CC_USER = 4,
}

const appStore = useAppStore()
const userStore = useUserStore()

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
      message: '请输入项目名称',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '项目名称不能超过100个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectAbbreviation: [
    {
      message: '请输入项目简称',
      trigger: ['blur', 'change'],
    },
    {
      max: 50,
      message: '项目简称不能超过50个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectNumber: [
    {
      required: true,
      message: '请输入项目编号',
      trigger: ['blur', 'change'],
    },
    {
      max: 50,
      message: '项目编号不能超过50个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectCategory: [
    {
      message: '请输入项目类别',
      trigger: ['blur', 'change'],
    },
  ],
  customerName: [
    {
      message: '请输入客户名称',
      trigger: ['blur', 'change'],
    },
  ],
  projectLeaderId: [
    {
      required: true,
      message: '请输入项目负责人ID',
      trigger: ['blur', 'change'],
    },
  ],
  startTime: [
    {
      message: '请选择开始时间',
      trigger: ['blur', 'change'],
    },
  ],
  creationDate: [
    {
      message: '请选择创建日期',
      trigger: ['blur', 'change'],
    },
  ],
})

/**
 * 表单基础数据
 */
const baseForm: ProjectFormData = {
  projectName: '',
  projectAbbreviation: '',
  projectNumber: '',
  creatorUserId: '',
  creationDate: '',
  projectAttributes: '',
  fundingSource: '',
  customerName: '',
  establishmentBasis: '',
  projectLeaderId: '',
  developmentCycle: '',
  deliverables: '',
  startTime: '',
  projectCategory: '',
  projectBackground: '',
  otherNotes: '',
}

const form = ref<ProjectFormData>(cloneDeep(baseForm))

const handleProjectLeaderIdUpdate = () => {
  // 重新校验
  setTimeout(() => {
    ruleFormRef.value?.validateField('projectLeaderId')
  }, 100)
}

/**
 * 审批信息相关
 */
const approvalInfoDialogVisible = ref(false)
const approvalInfoFormRef = ref<FormInstance>()
const configList = ref<any[]>([])

// 获取审批配置
const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 502,
    systemId: appStore.systemId,
    loginId: userStore.userInfo!.userId,
  })
  if (status) {
    configList.value = info.map((item: any) => {
      const isMultiple =
        item.nodeType === NodeType.APPROVER_MULTIPLE ||
        item.nodeType === NodeType.CC_USER
      const newItem = {
        ...item,
        value: isMultiple ? [] : '',
      }
      if (item.handleInfos.length > 0) {
        const _handleInfos = item.handleInfos.map((e: any) => e.id)
        newItem.value =
          _handleInfos.length > 1
            ? _handleInfos
            : isMultiple
              ? _handleInfos
              : _handleInfos[0]
      }
      return newItem
    })
  }
}

// 审批信息表单验证器
const getValidator = (item: any) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (
      item.nodeType === NodeType.APPROVER_MULTIPLE ||
      item.nodeType === NodeType.CC_USER
    ) {
      if (Array.isArray(item.value) && item.value?.length) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    } else {
      if (item.value) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    }
  }
}

// 验证审批信息字段
const validateField = (item: any, index: number) => {
  setTimeout(() => {
    approvalInfoFormRef.value?.validateField(
      item.required ? `${index}.value` : ''
    )
  }, 50)
}

/**
 * 创建或编辑项目
 */
const loading = ref(false)
let cloneForm: any = null
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        // 先打开审批信息对话框，让用户选择审批人
        approvalInfoDialogVisible.value = true
        await getTemplateConfigData()
      } catch (error) {
        console.error('操作失败:', error)
      } finally {
        loading.value = false
      }
    } else {
      console.log('表单验证失败:', fields)
    }
  })
}

/**
 * 确认审批信息并提交
 */
const approvalInfoLoading = ref(false)
const handleConfirmApprovalInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid) => {
    if (valid) {
      console.log(configList.value, 'configList.value')

      // 处理审批信息
      configList.value.forEach((item: any) => {
        item.handleInfos = Array.isArray(item.value)
          ? item.value.map((e: string) => {
              return {
                id: e,
              }
            })
          : [{ id: item.value }]
      })

      // 克隆表单数据并添加审批信息
      cloneForm = cloneDeep(form.value)
      cloneForm.nodeVos = configList.value

      console.log(cloneForm, 'cloneForm')

      approvalInfoLoading.value = true
      try {
        mode.value === 'create' && delete cloneForm.id
        const { status } =
          mode.value === 'create'
            ? await createProjectApi(cloneForm)
            : await updateProjectApi(cloneForm)
        if (status) {
          ElMessage.success(mode.value === 'create' ? '创建成功' : '保存成功')
          form.value = cloneDeep(baseForm)
          dialogFormVisible.value = false
          approvalInfoDialogVisible.value = false
          // 刷新表格
          mode.value === 'create'
            ? eventbus.$emit('searchProject')
            : eventbus.$emit('queryTable')
        }
      } catch (error) {
        console.error('操作失败:', error)
      } finally {
        approvalInfoLoading.value = false
      }
    }
  })
}

onMounted(() => {
  eventbus.$on('openCreateProjectDialog', async (data: any) => {
    mode.value = data.mode

    if (data.mode === 'create') {
      form.value = cloneDeep(baseForm)
    } else if (data.row) {
      if (data.mode === 'edit') {
        // 对于查看和编辑模式，加载完整的项目详情
        form.value = data.row
      }
    }

    setTimeout(() => {
      nextTick(() => {
        ruleFormRef.value?.clearValidate()
      })
    }, 0)
    dialogFormVisible.value = true
    console.log('form.value', form.value)
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openCreateProjectDialog')
})
</script>

<style lang="scss" scoped>
.dialog-body {
  .form-row {
    display: flex;
    gap: 20px;

    .form-col {
      flex: 1;
    }
  }
}

:deep(.el-dialog) {
  margin-top: 10vh;
}

:deep(.el-dialog__body) {
  height: calc(80vh - 120px);
  overflow-y: auto;
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
:deep(.projectLeaderId-form-item) {
  padding-top: 0 !important;
  margin-left: 10px;
  .el-form-item__content {
    & > div {
      width: calc(100% - 10px) !important;
    }
  }
  .el-form-item__error {
    margin-left: 10px !important;
  }
}

.approval-info-dialog {
  :deep(.el-dialog__body) {
    height: auto;
    max-height: calc(60vh - 120px);
    min-height: 300px;
    overflow-y: auto;
    padding: 20px;
  }
}
</style>
