<template>
  <Dialog
    v-model:visible="dialogVisible"
    title="发起节点变更申请"
    width="640px"
    :destroy-on-close="true"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="dialog-body max-h-[70vh] overflow-y-auto">
      <!-- 收款：须上传证明材料 -->
      <Form
        v-if="isReceivable"
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="left"
      >
        <FormItem label="证明材料" prop="proofFiles">
          <div class="proof-block">
            <input
              ref="fileInputRef"
              type="file"
              multiple
              class="hidden-file-input"
              @change="handleFileChange"
            />
            <Button type="primary" @click="triggerFileSelect">
              上传证明材料
            </Button>
            <div
              v-for="(file, index) in form.proofFiles"
              :key="`${file.name}-${index}`"
              class="proof-row"
            >
              <span class="proof-name" :title="file.name">{{ file.name }}</span>
              <Button type="danger" link @click="removeFile(index)">
                删除
              </Button>
            </div>
            <div
              v-if="!form.proofFiles.length"
              class="mt-2 text-sm text-(--text-placeholder)"
            >
              请上传节点变更证明材料
            </div>
          </div>
        </FormItem>
      </Form>

      <!-- 流程节点信息（收款 / 付款均展示，当前为 demo 数据） -->
      <div class="process-section">
        <div class="section-title">流程节点信息</div>
        <LowCodeExamine
          :templateList="demoProcessNodes"
          :processInfo="demoProcessInfo"
          :userStore="userStore"
          :sendDingApi="mockSendDingApi"
          class="dialog-examine-process"
        />
      </div>
    </div>

    <template #footer>
      <Button @click="dialogVisible = false">取消</Button>
      <Button type="primary" :loading="loading" @click="handleConfirm">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ContractNatureEnum } from '@bizOps/api/contract'
import { useUserStore } from '@common/store'
import { ProcessStatus } from '@oa/views/H5/enum'

import { computed, reactive, ref, watch } from 'vue'

import { ElMessage, FormInstance, FormRules } from 'element-plus'

import { Button, Dialog, Form, FormItem, LowCodeExamine } from '@monorepo/ui'

interface Props {
  modelValue: boolean
  contractNature?: ContractNatureEnum
  loading?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm', payload: { proofFiles: File[] }): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})

const emit = defineEmits<Emits>()
const userStore = useUserStore()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const isReceivable = computed(
  () => props.contractNature === ContractNatureEnum.RECEIVABLE
)

const formRef = ref<FormInstance>()
const fileInputRef = ref<HTMLInputElement>()
const form = reactive<{ proofFiles: File[] }>({
  proofFiles: [],
})

const rules = reactive<FormRules>({
  proofFiles: [
    {
      required: true,
      validator: (_rule, value, callback) => {
        if (!Array.isArray(value) || value.length === 0) {
          callback(new Error('请上传证明材料'))
        } else {
          callback()
        }
      },
      trigger: ['change'],
    },
  ],
})

/** 发起申请时流程均为未开始，不展示已审批状态 */
const demoProcessNodes = [
  {
    id: 'demo-1',
    templateId: 'demo',
    nodeName: '发起申请',
    nodeType: 1,
    applyType: 1,
    sequence: 1,
    required: true,
    autoApply: false,
    firstSeq: true,
    nodeStatus: ProcessStatus.UN_START,
    handleInfos: [
      {
        id: 'demo-user-1',
        nickname: '张三',
        label: '张三',
        handleTime: '',
        nodeStatus: ProcessStatus.UN_START,
      },
    ],
  },
  {
    id: 'demo-2',
    templateId: 'demo',
    nodeName: '部门负责人审批',
    nodeType: 2,
    applyType: 1,
    sequence: 2,
    required: true,
    autoApply: false,
    firstSeq: false,
    nodeStatus: ProcessStatus.UN_START,
    handleInfos: [
      {
        id: 'demo-user-2',
        nickname: '李四',
        label: '李四',
        handleTime: '',
        nodeStatus: ProcessStatus.UN_START,
      },
    ],
  },
  {
    id: 'demo-3',
    templateId: 'demo',
    nodeName: '财务确认',
    nodeType: 2,
    applyType: 1,
    sequence: 3,
    required: true,
    autoApply: false,
    firstSeq: false,
    nodeStatus: ProcessStatus.UN_START,
    handleInfos: [
      {
        id: 'demo-user-3',
        nickname: '王五',
        label: '王五',
        handleTime: '',
        nodeStatus: ProcessStatus.UN_START,
      },
    ],
  },
]

const demoProcessInfo = {
  processStatus: ProcessStatus.UN_START,
  processNodeList: demoProcessNodes,
}

const mockSendDingApi = async () => {
  ElMessage.info('演示数据，暂不支持催办')
  return { status: false, msg: '演示数据' }
}

const triggerFileSelect = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  if (!files.length) return
  form.proofFiles.push(...files)
  formRef.value?.validateField('proofFiles')
  input.value = ''
}

const removeFile = (index: number) => {
  form.proofFiles.splice(index, 1)
  formRef.value?.validateField('proofFiles')
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      form.proofFiles = []
      setTimeout(() => {
        formRef.value?.clearValidate()
      }, 50)
    }
  }
)

const handleConfirm = async () => {
  if (isReceivable.value) {
    if (!formRef.value) return
    try {
      const valid = await formRef.value.validate()
      if (!valid) return
    } catch {
      return
    }
  }
  emit('confirm', { proofFiles: [...form.proofFiles] })
}
</script>

<style lang="scss" scoped>
@use '../../styles/formLabelAlign.scss';

.dialog-body {
  padding: 8px 0 0;
}

.hidden-file-input {
  display: none;
}

.proof-block {
  width: 100%;
}

.proof-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  gap: 12px;
}

.proof-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-regular);
}

.process-section {
  margin-top: 8px;
  padding: 0 8px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-regular);
}

.dialog-examine-process {
  :deep(.examine-process-container) {
    min-height: auto;
  }
}
</style>
