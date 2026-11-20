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
        :label-width="130"
        label-position="left"
        :disabled="mode === 'view'"
      >
        <div class="form-row">
          <div class="form-col">
            <FormItem label="项目全称" prop="projectName">
              <Input
                v-model="form.projectName"
                placeholder="请输入项目全称"
                clearable
                maxlength="200"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="项目名称" prop="projectNumber">
              <Input
                v-model="form.projectNumber"
                placeholder="请输入项目名称"
                clearable
                maxlength="100"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="项目类型" prop="projectType">
              <SelectV2
                v-model="form.projectType"
                placeholder="请选择项目类型"
                clearable
                :options="projectTypeOptions"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="业务类型" prop="businessType">
              <SelectV2
                v-model="form.businessType"
                placeholder="请选择业务类型"
                clearable
                :options="businessTypeOptions"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="项目分类" prop="projectTypeAttr">
              <SelectV2
                v-model="form.projectTypeAttr"
                placeholder="请选择项目分类"
                clearable
                :options="projectTypeAttrOptions"
              />
            </FormItem>
          </div>
          <!-- <div class="form-col">
            <FormItem label="项目类别" prop="projectCategory">
              <SelectV2
                v-model="form.projectCategory"
                placeholder="请选择项目类别"
                clearable
                :options="projectCategoryOptions"
              />
            </FormItem>
          </div> -->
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
            <FormItem label="承研单位" prop="undertakingUnit">
              <Input
                v-model="form.undertakingUnit"
                placeholder="请输入承研单位"
                clearable
                maxlength="200"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="经费渠道" prop="fundingChannel">
              <Input
                v-model="form.fundingChannel"
                placeholder="请输入经费渠道"
                clearable
                maxlength="100"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="创建日期" prop="creationDate">
              <DatePicker
                v-model="form.creationDate"
                type="date"
                placeholder="不传默认当天"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="经费概算(万元)" prop="budgetEstimate">
              <InputNumber
                v-model="form.budgetEstimate"
                :min="0"
                :precision="2"
                :controls="false"
                placeholder="请输入经费概算"
                style="width: 100%"
                @change="handleBudgetChange"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="预计总成本(万元)" prop="estimatedTotalCost">
              <InputNumber
                v-model="form.estimatedTotalCost"
                :min="0"
                :precision="2"
                :controls="false"
                placeholder="请输入预计总成本"
                style="width: 100%"
                @change="handleBudgetChange"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="预留费用(万元)" prop="reservedCost">
              <InputNumber
                v-model="form.reservedCost"
                :precision="2"
                :controls="false"
                placeholder="默认=概算-总成本"
                style="width: 100%"
                @change="onReservedCostManual"
              />
              <div
                v-if="
                  form.reservedCostCalc != null &&
                  form.reservedCost != null &&
                  Number(form.reservedCost) !== Number(form.reservedCostCalc)
                "
                class="calc-hint"
              >
                系统计算值：{{ form.reservedCostCalc }}（已人工修正）
              </div>
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="项目启动时间" prop="startTime">
              <DatePicker
                v-model="form.startTime"
                type="date"
                placeholder="新增默认取研制开始时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="研制开始时间" prop="devStartDate">
              <DatePicker
                v-model="form.devStartDate"
                type="date"
                placeholder="请选择研制开始时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                @change="handleDevDateChange"
              />
            </FormItem>
          </div>
          <div class="form-col">
            <FormItem label="研制结束时间" prop="devEndDate">
              <DatePicker
                v-model="form.devEndDate"
                type="date"
                placeholder="请选择研制结束时间"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                @change="handleDevDateChange"
              />
            </FormItem>
          </div>
        </div>

        <div class="form-row">
          <div class="form-col">
            <FormItem label="时长(天)" prop="devDurationDays">
              <InputNumber
                v-model="form.devDurationDays"
                :min="0"
                :precision="0"
                :controls="false"
                placeholder="默认=结束-开始+1"
                style="width: 100%"
                @change="onDurationManual"
              />
              <div
                v-if="
                  form.devDurationDaysCalc != null &&
                  form.devDurationDays != null &&
                  Number(form.devDurationDays) !==
                    Number(form.devDurationDaysCalc)
                "
                class="calc-hint"
              >
                系统计算值：{{ form.devDurationDaysCalc }}（已人工修正）
              </div>
            </FormItem>
          </div>
        </div>

        <FormItem label="任务来源" prop="taskSourceList">
          <div class="task-source-list">
            <div
              v-for="(_item, index) in form.taskSourceList"
              :key="index"
              class="task-source-row"
            >
              <Input
                v-model="form.taskSourceList[index]"
                placeholder="请输入任务来源"
                clearable
                maxlength="200"
              />
              <Button
                v-if="mode !== 'view'"
                type="danger"
                link
                :disabled="form.taskSourceList.length <= 1"
                @click="removeTaskSource(index)"
              >
                删除
              </Button>
            </div>
            <Button
              v-if="mode !== 'view'"
              type="primary"
              link
              @click="addTaskSource"
            >
              添加任务来源
            </Button>
          </div>
        </FormItem>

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

        <FormItem label="进度安排" prop="schedulePlan">
          <Input
            v-model="form.schedulePlan"
            type="textarea"
            :rows="3"
            maxlength="1000"
            show-word-limit
            placeholder="请输入进度安排"
          />
        </FormItem>

        <FormItem label="其他说明" prop="otherNotes">
          <Input
            v-model="form.otherNotes"
            type="textarea"
            :rows="3"
            maxlength="1000"
            show-word-limit
            placeholder="其他需要补充说明的事项"
          />
        </FormItem>

        <!-- <FormItem label="附件明细" prop="attachmentList">
          <div class="attachment-block">
            <input
              v-if="mode !== 'view'"
              ref="fileInputRef"
              type="file"
              multiple
              class="hidden-file-input"
              @change="handleFileChange"
            />
            <Button
              v-if="mode !== 'view'"
              type="primary"
              :loading="uploading"
              @click="triggerFileSelect"
            >
              上传附件
            </Button>
            <div
              v-for="(file, index) in form.attachmentList"
              :key="file.id || file.fileUrl || index"
              class="attachment-row"
            >
              <a
                :href="file.fileUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="attachment-link"
              >
                {{ file.fileName || file.fileUrl }}
              </a>
              <Button
                v-if="mode !== 'view'"
                type="danger"
                link
                @click="removeAttachment(index)"
              >
                删除
              </Button>
            </div>
            <div
              v-if="!form.attachmentList?.length"
              class="text-(--text-placeholder)"
            >
              暂无附件
            </div>
          </div>
        </FormItem> -->
      </Form>
    </div>

    <template #footer v-if="mode !== 'view'">
      <div class="flex w-full justify-between">
        <div>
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
        <div>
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
        </div>
      </div>
    </template>

    <template #footer v-else>
      <Button @click="dialogFormVisible = false" type="primary">关闭</Button>
    </template>

    <!-- 审批信息弹窗：暂时注释，创建/保存直接提交 -->
    <!--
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
    -->
  </Dialog>
</template>

<script lang="ts" setup>
import {
  addProjectRemoteFileApi,
  createProjectApi,
  getProjectDetailApi,
  ProjectAttachmentItem,
  ProjectFormData,
  updateProjectApi,
} from '@bizOps/api/project'
import {
  BUSINESS_TYPE_OPTIONS,
  PROJECT_DICT_LABELS,
  PROJECT_TYPE_ATTR_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '@bizOps/constants/projectEnums'
// import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { useUserStore } from '@common/store'
// import { NodeType } from '@oa/views/H5/enum'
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
  InputNumber,
  SelectV2,
  // UserSelectSearch,
} from '@monorepo/ui'

import { useCustomDictStore } from '@/store'
import eventbus from '@/utils/eventbus'

import {
  batchDeleteLocalProjectDraft,
  saveLocalProjectDraft,
} from './utils/projectDraftStorage'

const mode = ref<'create' | 'edit' | 'view'>('create')
const draftLoading = ref(false)
const currentDraftId = ref<string>()

// const appStore = useAppStore()
const userStore = useUserStore()
const customDictStore = useCustomDictStore()

/**
 * 字典下拉选项（字段名 -> 自定义字典标签）
 */
const projectTypeOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectType')
)
const businessTypeOptions = computed(() =>
  customDictStore.getDictSelectOptions('businessType')
)
const projectTypeAttrOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectTypeAttr')
)
const projectCategoryOptions = computed(() =>
  customDictStore.getDictSelectOptions('projectCategory')
)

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
const fileInputRef = ref<HTMLInputElement>()
const uploading = ref(false)
const reservedCostManual = ref(false)
const durationManual = ref(false)

const validateTaskSourceList = (
  _rule: unknown,
  value: string[],
  callback: (error?: Error) => void
) => {
  const list = (value || []).map((v) => v?.trim()).filter(Boolean)
  if (!list.length) {
    callback(new Error('任务来源不能为空'))
    return
  }
  callback()
}

const validateDecimal2 = (label: string) => {
  return (
    _rule: unknown,
    value: number | null | undefined,
    callback: (error?: Error) => void
  ) => {
    if (value === null || value === undefined || value === ('' as any)) {
      callback(new Error(`${label}不能为空`))
      return
    }
    if (Number(value) < 0) {
      callback(new Error(`${label}不能小于0`))
      return
    }
    const str = String(value)
    if (/\.\d{3,}$/.test(str)) {
      callback(new Error(`${label}最多保留2位小数`))
      return
    }
    callback()
  }
}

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
  projectNumber: [
    {
      required: true,
      message: '请输入项目编号',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '项目编号不能超过100个字符',
      trigger: ['blur', 'change'],
    },
  ],
  projectType: [
    {
      required: true,
      message: '项目类型不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  businessType: [
    {
      required: true,
      message: '业务类型不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  projectTypeAttr: [
    {
      required: true,
      message: '项目分类不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  // projectCategory: [
  //   {
  //     required: true,
  //     message: '项目类别不能为空',
  //     trigger: ['blur', 'change'],
  //   },
  // ],
  projectLeaderId: [
    {
      required: true,
      message: '项目负责人不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  undertakingUnit: [
    {
      required: true,
      message: '承研单位不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 200,
      message: '承研单位不能超过200个字符',
      trigger: ['blur', 'change'],
    },
  ],
  fundingChannel: [
    {
      required: true,
      message: '经费渠道不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 100,
      message: '经费渠道不能超过100个字符',
      trigger: ['blur', 'change'],
    },
  ],
  budgetEstimate: [
    {
      required: true,
      validator: validateDecimal2('经费概算'),
      trigger: ['blur', 'change'],
    },
  ],
  estimatedTotalCost: [
    {
      required: true,
      validator: validateDecimal2('预计总成本'),
      trigger: ['blur', 'change'],
    },
  ],
  reservedCost: [
    {
      validator: (
        _rule: unknown,
        value: number | null | undefined,
        callback: (error?: Error) => void
      ) => {
        if (value === null || value === undefined || value === ('' as any)) {
          callback()
          return
        }
        if (/\.\d{3,}$/.test(String(value))) {
          callback(new Error('预留费用最多保留2位小数'))
          return
        }
        callback()
      },
      trigger: ['blur', 'change'],
    },
  ],
  taskSourceList: [
    {
      required: true,
      validator: validateTaskSourceList,
      trigger: ['blur', 'change'],
    },
  ],
  establishmentBasis: [
    {
      required: true,
      message: '立项依据不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 500,
      message: '立项依据不能超过500个字符',
      trigger: ['blur', 'change'],
    },
  ],
  deliverables: [
    {
      required: true,
      message: '交付物不能为空',
      trigger: ['blur', 'change'],
    },
    {
      max: 500,
      message: '交付物不能超过500个字符',
      trigger: ['blur', 'change'],
    },
  ],
  devStartDate: [
    {
      required: true,
      message: '研制开始时间不能为空',
      trigger: ['blur', 'change'],
    },
  ],
  devEndDate: [
    {
      required: true,
      message: '研制结束时间不能为空',
      trigger: ['blur', 'change'],
    },
    {
      validator: (
        _rule: unknown,
        value: string,
        callback: (error?: Error) => void
      ) => {
        if (
          value &&
          form.value.devStartDate &&
          value < form.value.devStartDate
        ) {
          callback(new Error('研制结束时间不能早于研制开始时间'))
          return
        }
        callback()
      },
      trigger: ['blur', 'change'],
    },
  ],
  schedulePlan: [
    {
      max: 1000,
      message: '进度安排长度不能超过1000字符',
      trigger: ['blur', 'change'],
    },
  ],
  otherNotes: [
    {
      max: 1000,
      message: '其他需要说明事项长度不能超过1000字符',
      trigger: ['blur', 'change'],
    },
  ],
})

const baseForm: ProjectFormData = {
  projectName: '',
  projectNumber: '',
  projectType: undefined as unknown as number,
  businessType: undefined as unknown as number,
  projectTypeAttr: undefined as unknown as number,
  projectCategory: undefined as unknown as number,
  establishmentBasis: '',
  taskSourceList: [''],
  undertakingUnit: '',
  projectLeaderId: '',
  fundingChannel: '',
  budgetEstimate: undefined as unknown as number,
  estimatedTotalCost: undefined as unknown as number,
  reservedCost: undefined,
  reservedCostCalc: undefined,
  devStartDate: '',
  devEndDate: '',
  devDurationDays: undefined,
  devDurationDaysCalc: undefined,
  deliverables: '',
  startTime: '',
  creationDate: '',
  schedulePlan: '',
  otherNotes: '',
  attachmentList: [],
}

const form = ref<ProjectFormData>(cloneDeep(baseForm))

const calcDurationDays = (start?: string, end?: string) => {
  if (!start || !end) return undefined
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return undefined
  }
  const diff = Math.floor(
    (endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)
  )
  return diff + 1
}

const calcReservedCost = (
  budget?: number | null,
  cost?: number | null
): number | undefined => {
  if (budget === null || budget === undefined) return undefined
  if (cost === null || cost === undefined) return undefined
  return Number((Number(budget) - Number(cost)).toFixed(2))
}

const handleBudgetChange = () => {
  const calc = calcReservedCost(
    form.value.budgetEstimate,
    form.value.estimatedTotalCost
  )
  form.value.reservedCostCalc = calc
  if (!reservedCostManual.value) {
    form.value.reservedCost = calc
  }
}

const handleDevDateChange = () => {
  const calc = calcDurationDays(form.value.devStartDate, form.value.devEndDate)
  form.value.devDurationDaysCalc = calc
  if (!durationManual.value) {
    form.value.devDurationDays = calc
  }
  if (
    mode.value === 'create' &&
    !form.value.startTime &&
    form.value.devStartDate
  ) {
    form.value.startTime = form.value.devStartDate
  }
}

const onReservedCostManual = () => {
  reservedCostManual.value = true
}

const onDurationManual = () => {
  durationManual.value = true
}

const addTaskSource = () => {
  form.value.taskSourceList.push('')
}

const removeTaskSource = (index: number) => {
  if (form.value.taskSourceList.length <= 1) return
  form.value.taskSourceList.splice(index, 1)
}

const triggerFileSelect = () => {
  fileInputRef.value?.click()
}

const normalizeUploadResult = (
  info: string | ProjectAttachmentItem,
  file: File
): ProjectAttachmentItem => {
  if (typeof info === 'string') {
    return {
      fileName: file.name,
      fileUrl: info,
      fileSize: file.size,
    }
  }
  return {
    id: info.id,
    fileName: info.fileName || file.name,
    fileUrl: info.fileUrl,
    fileSize: info.fileSize ?? file.size,
  }
}

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''
  if (!files.length) return

  uploading.value = true
  try {
    for (const file of files) {
      const { status, info } = await addProjectRemoteFileApi(file)
      if (status && info) {
        if (!form.value.attachmentList) {
          form.value.attachmentList = []
        }
        form.value.attachmentList.push(normalizeUploadResult(info, file))
      }
    }
  } catch (error) {
    console.error('上传附件失败:', error)
  } finally {
    uploading.value = false
  }
}

const removeAttachment = (index: number) => {
  form.value.attachmentList?.splice(index, 1)
}

const handleProjectLeaderIdUpdate = () => {
  setTimeout(() => {
    ruleFormRef.value?.validateField('projectLeaderId')
  }, 100)
}

// 审批信息弹窗相关逻辑暂时注释
// const approvalInfoDialogVisible = ref(false)
// const approvalInfoFormRef = ref<FormInstance>()
// const configList = ref<any[]>([])
//
// const getTemplateConfigData = async () => {
//   const { status, info } = await getTemplateConfigApi({
//     templateType: 5,
//     subTemplateType: 502,
//     systemId: appStore.systemId,
//     loginId: userStore.userInfo!.userId,
//   })
//   if (status) {
//     configList.value = info.map((item: any) => {
//       const isMultiple =
//         item.nodeType === NodeType.APPROVER_MULTIPLE ||
//         item.nodeType === NodeType.CC_USER
//       const newItem = {
//         ...item,
//         value: isMultiple ? [] : '',
//       }
//       if (item.handleInfos.length > 0) {
//         const _handleInfos = item.handleInfos.map((e: any) => e.id)
//         newItem.value =
//           _handleInfos.length > 1
//             ? _handleInfos
//             : isMultiple
//               ? _handleInfos
//               : _handleInfos[0]
//       }
//       return newItem
//     })
//   }
// }
//
// const getValidator = (item: any) => {
//   return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
//     if (
//       item.nodeType === NodeType.APPROVER_MULTIPLE ||
//       item.nodeType === NodeType.CC_USER
//     ) {
//       if (Array.isArray(item.value) && item.value?.length) {
//         callback()
//       } else {
//         callback(new Error('请选择'))
//       }
//     } else {
//       if (item.value) {
//         callback()
//       } else {
//         callback(new Error('请选择'))
//       }
//     }
//   }
// }
//
// const validateField = (item: any, index: number) => {
//   setTimeout(() => {
//     approvalInfoFormRef.value?.validateField(
//       item.required ? `${index}.value` : ''
//     )
//   }, 50)
// }

const loading = ref(false)
let cloneForm: any = null

const buildSubmitPayload = () => {
  const payload = cloneDeep(form.value)
  payload.taskSourceList = (payload.taskSourceList || [])
    .map((item) => item?.trim())
    .filter(Boolean)
  payload.attachmentList = payload.attachmentList || []
  if (!payload.startTime && payload.devStartDate) {
    payload.startTime = payload.devStartDate
  }
  return payload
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
    ElMessage.warning('请先填写项目全称')
    return
  }

  if (projectName.length > 200) {
    ElMessage.warning('项目全称不能超过200个字符')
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

/** 表单校验通过后直接创建/保存（跳过审批信息弹窗） */
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async (valid, fields) => {
    if (!valid) {
      console.log('表单验证失败:', fields)
      return
    }
    cloneForm = buildSubmitPayload()
    loading.value = true
    try {
      mode.value === 'create' && delete cloneForm.id
      const { status } =
        mode.value === 'create'
          ? await createProjectApi(cloneForm)
          : await updateProjectApi(cloneForm)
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

// 审批信息弹窗相关逻辑暂时注释
// const approvalInfoLoading = ref(false)
// const handleConfirmApprovalInfo = async (formEl: FormInstance | undefined) => {
//   if (!formEl) return
//   formEl.validate(async (valid) => {
//     if (valid) {
//       configList.value.forEach((item: any) => {
//         item.handleInfos = Array.isArray(item.value)
//           ? item.value.map((e: string) => {
//               return {
//                 id: e,
//               }
//             })
//           : [{ id: item.value }]
//       })
//
//       cloneForm = buildSubmitPayload()
//       cloneForm.nodeVos = configList.value
//
//       approvalInfoLoading.value = true
//       try {
//         mode.value === 'create' && delete cloneForm.id
//         const { status } =
//           mode.value === 'create'
//             ? await createProjectApi(cloneForm)
//             : await updateProjectApi(cloneForm)
//         if (status) {
//           ElMessage.success(mode.value === 'create' ? '创建成功' : '保存成功')
//           form.value = cloneDeep(baseForm)
//           dialogFormVisible.value = false
//           approvalInfoDialogVisible.value = false
//           mode.value === 'create'
//             ? eventbus.$emit('searchProject')
//             : eventbus.$emit('queryTable')
//         }
//       } catch (error) {
//         console.error('操作失败:', error)
//       } finally {
//         approvalInfoLoading.value = false
//       }
//     }
//   })
// }

/** 中文 label / 字符串数字 → 字典数字 value，保证下拉能回显 */
const normalizeDictFieldValue = (
  dictLabel: string,
  raw: unknown,
  fallbackOptions: { label: string; value: number }[]
): number | undefined => {
  if (raw === undefined || raw === null || raw === '') return undefined
  return customDictStore.getDictValueByLabel(
    dictLabel,
    raw as string | number,
    fallbackOptions
  )
}

const fillFormFromDetail = (detail: ProjectFormData) => {
  const businessType = normalizeDictFieldValue(
    'businessType',
    detail.businessType,
    BUSINESS_TYPE_OPTIONS
  )
  const projectTypeAttr = normalizeDictFieldValue(
    'projectTypeAttr',
    detail.projectTypeAttr,
    PROJECT_TYPE_ATTR_OPTIONS
  )
  const projectType = normalizeDictFieldValue(
    'projectType',
    detail.projectType,
    PROJECT_TYPE_OPTIONS
  )

  form.value = {
    ...cloneDeep(baseForm),
    ...detail,
    businessType: (businessType ?? detail.businessType) as number,
    projectTypeAttr: (projectTypeAttr ?? detail.projectTypeAttr) as number,
    projectType: (projectType ?? detail.projectType) as number,
    taskSourceList:
      detail.taskSourceList?.length > 0 ? [...detail.taskSourceList] : [''],
    attachmentList: detail.attachmentList ? [...detail.attachmentList] : [],
  }
  reservedCostManual.value =
    detail.reservedCost != null &&
    detail.reservedCostCalc != null &&
    Number(detail.reservedCost) !== Number(detail.reservedCostCalc)
  durationManual.value =
    detail.devDurationDays != null &&
    detail.devDurationDaysCalc != null &&
    Number(detail.devDurationDays) !== Number(detail.devDurationDaysCalc)
  handleBudgetChange()
  handleDevDateChange()
}

onMounted(() => {
  // 确保项目相关字典已加载（已加载则复用缓存）
  customDictStore.loadCustomDictList(PROJECT_DICT_LABELS)

  eventbus.$on('openCreateProjectDialog', async (data: any) => {
    mode.value = data.mode
    currentDraftId.value = undefined
    reservedCostManual.value = false
    durationManual.value = false

    // 草稿/导入回填前确保字典就绪，便于中文 label → value
    await customDictStore.loadCustomDictList(PROJECT_DICT_LABELS)

    if (data.mode === 'create') {
      // 从草稿进入创建：回填草稿中的表单数据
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
  .form-row {
    display: flex;
    gap: 20px;

    .form-col {
      flex: 1;
    }
  }
}

.calc-hint {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.task-source-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-source-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.attachment-block {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attachment-link {
  color: var(--el-color-primary);
  word-break: break-all;
}

.hidden-file-input {
  display: none;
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
