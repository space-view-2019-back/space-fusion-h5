<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      destroy-on-close
      title="节点属性"
      fullscreen
      append-to-body
    >
      <div class="mt-[12px] flex h-[85vh] gap-[20px] px-[20px]" ref="container">
        <div class="h-full flex-1 overflow-hidden">
          <Form :model="form" :rules="rules" label-position="top" ref="formRef">
            <CustomFormItem
              label="节点名称"
              show-type="dialog"
              prop="label"
              form-type="input"
              :input-full-width="true"
              v-model="form.label"
              placeholder="请输入节点名称"
              :disabled="showType === 'info'"
            ></CustomFormItem>

            <CustomFormItem
              label="节点编码"
              show-type="dialog"
              prop="code"
              form-type="input"
              :input-full-width="true"
              v-model="form.code"
              placeholder="请输入节点编码"
              :disabled="showType === 'info'"
            ></CustomFormItem>
          </Form>
        </div>

        <div class="form-item-config h-full flex-1 overflow-hidden">
          <div class="h-full">
            <div class="form-label">
              <div>
                <span class="required">*</span>
                <span>
                  表单列表 ({{ form.processPlanNodeJoinList.length }}) :
                </span>
              </div>

              <div>
                <Button
                  type="primary"
                  size="small"
                  circle
                  class="add-form-btn"
                  @click="handleAddForm"
                  v-if="showType === 'process'"
                >
                  <el-icon :size="16">
                    <Plus />
                  </el-icon>
                </Button>
              </div>
            </div>

            <div class="form-list h-[calc(100%-110px)] overflow-y-auto">
              <div
                v-for="item in form.processPlanNodeJoinList"
                :key="item.targetFormId"
                class="form-list-item"
                :class="{
                  'completed-item':
                    item.processStatus == ProcessStatus.COMPLETED,
                }"
              >
                <div class="form-list-header">
                  <div class="form-list-header-left">
                    <span
                      class="form-name info-form-name cursor-pointer"
                      @click="handleFormNameClick(item.targetFormId)"
                    >
                      {{ getAutoFormName(item.targetFormId) }}
                    </span>
                  </div>
                  <span
                    class="form-remove"
                    @click.stop="removeForm(item.targetFormId)"
                    v-if="showType === 'process'"
                  >
                    ×
                  </span>
                </div>

                <div class="form-list-content">
                  <div class="personnel-item">
                    <div class="personnel-label">
                      <span class="required">*</span>
                      <span>检查/记录人员:</span>
                    </div>

                    <UserSelectSearch
                      :options="modelRoleList"
                      v-model="item.checkRecordUserIdList"
                      :Base="ProcessPlanning"
                      :user-nickname-map="ProcessPlanning.userNicknameMap"
                      :isMobile="false"
                      userDialogTitle="检查/记录人员"
                      :inputFull="true"
                      :disabled="showType === 'info'"
                      :left-border-radius="true"
                    />
                  </div>

                  <div class="personnel-item">
                    <div class="personnel-label">
                      <span class="required">*</span>
                      <span>复核人员:</span>
                    </div>

                    <UserSelectSearch
                      :options="modelRoleList"
                      v-model="item.reviewUserIdList"
                      :Base="ProcessPlanning"
                      :user-nickname-map="ProcessPlanning.userNicknameMap"
                      userDialogTitle="复核人员"
                      :isMobile="false"
                      :inputFull="true"
                      :disabled="showType === 'info'"
                      :left-border-radius="true"
                    />
                  </div>

                  <div class="personnel-item">
                    <div class="personnel-label">
                      <span class="required">*</span>
                      <span>批准人员:</span>
                    </div>

                    <UserSelectSearch
                      :options="modelRoleList"
                      v-model="item.approveUserIdList"
                      :Base="ProcessPlanning"
                      :user-nickname-map="ProcessPlanning.userNicknameMap"
                      userDialogTitle="批准人员"
                      :isMobile="false"
                      :inputFull="true"
                      :disabled="showType === 'info'"
                      :left-border-radius="true"
                    />
                  </div>
                </div>
              </div>

              <div
                v-if="
                  !form.processPlanNodeJoinList ||
                  form.processPlanNodeJoinList.length === 0
                "
                class="form-list-empty"
              >
                暂无关联表单
              </div>
            </div>

            <!-- 批量切换审批人 -->
            <div
              class="flex gap-[10px]"
              v-if="
                showType === 'process' && form.processPlanNodeJoinList?.length
              "
            >
              <div class="flex-1">
                <div class="mb-[4px] text-[13px]">批量检查/记录:</div>
                <UserSelectSearch
                  :options="modelRoleList"
                  v-model="batchCheckRecordUserIdList"
                  :Base="ProcessPlanning"
                  :user-nickname-map="ProcessPlanning.userNicknameMap"
                  :isMobile="false"
                  userDialogTitle="检查/记录人员"
                  :inputFull="true"
                  :left-border-radius="true"
                  placeholder="批量设置"
                />
              </div>
              <div class="flex-1">
                <div class="mb-[4px] text-[13px]">批量复核:</div>
                <UserSelectSearch
                  :options="modelRoleList"
                  v-model="batchReviewUserIdList"
                  :Base="ProcessPlanning"
                  :user-nickname-map="ProcessPlanning.userNicknameMap"
                  userDialogTitle="复核人员"
                  :isMobile="false"
                  :inputFull="true"
                  :left-border-radius="true"
                  placeholder="批量设置"
                />
              </div>
              <div class="flex-1">
                <div class="mb-[4px] text-[13px]">批量批准:</div>
                <UserSelectSearch
                  :options="modelRoleList"
                  v-model="batchApproveUserIdList"
                  :Base="ProcessPlanning"
                  :user-nickname-map="ProcessPlanning.userNicknameMap"
                  userDialogTitle="批准人员"
                  :isMobile="false"
                  :inputFull="true"
                  :left-border-radius="true"
                  placeholder="批量设置"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div
          class="flex justify-between px-[20px]"
          v-if="showType === 'process'"
        >
          <Button @click="handleDelete" type="danger" size="small">
            删除节点
          </Button>
          <div>
            <Button @click="handleSubmit" type="primary" size="small">
              保存节点
            </Button>
          </div>
        </div>
      </template>
    </Dialog>

    <FillInFormDialog
      v-model:visible="fillInFormDialogVisible"
      :data="fillInFormData"
      :hideSubmitBtn="hideSubmitBtn"
      :expectedToBeFilledIn="true"
      @submitExpectedToBeFilledIn="handleSubmitExpectedToBeFilledIn"
    />
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { ProcessStatus } from '@oa/views/documentManage/enum'
import { getUserIdListApi } from '@quality/api/process'
import { useProcessPlanningStore } from '@quality/store/modules/processPlanning'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'

import { onMounted, ref, watch } from 'vue'

import { useRouter } from 'vue-router'

import { ElMessage, FormInstance } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  UserSelectSearch,
} from '@monorepo/ui'

import FillInFormDialog from '@/views/toDoList/components/FillInFormDialog.vue'

import type { Node } from './types'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const ProcessPlanning = useProcessPlanningStore()
const router = useRouter()
const props = withDefaults(
  defineProps<{
    visible: boolean
    node: Node | null
    showType: 'process' | 'info'
    processPlanDefinition: any
  }>(),
  {
    node: null,
    showType: 'process',
    processPlanDefinition: () => ({}),
  }
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'save', node: Node): void
  (e: 'delete', node: Node): void
  (e: 'add-form'): void
  (e: 'remove-form', targetFormId: string): void
  (e: 'open-low-code-details-dialog', targetFormId: string): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)

  if (!newVal) {
    form.value = {
      label: '',
      code: '',
      processPlanNodeJoinList: [],
    }
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (props.visible && props.node) {
    // 当对话框打开时，初始化表单数据
    form.value = {
      label: props.node.label || '',
      code: props.node.code || '',
      processPlanNodeJoinList: (props.node.processPlanNodeJoinList || []).map(
        (item) => ({
          ...item,
          checkRecordUserIdList: item.checkRecordUserIdList || [],
          reviewUserIdList: item.reviewUserIdList || [],
          approveUserIdList: item.approveUserIdList || [],
        })
      ),
    }

    console.log(form.value, 'form.value---')
  }
})

const getProcessPlanNodeJoinList = (processPlanNodeJoinList: any[]) => {
  console.log(processPlanNodeJoinList, 'processPlanNodeJoinList')

  // 如果form.value中有数据, 则除去props.node.processPlanNodeJoinList中相同的数据
  const newProcessPlanNodeJoinList = processPlanNodeJoinList.filter(
    (item) =>
      !form.value.processPlanNodeJoinList.some(
        (fItem) => fItem.targetFormId === item.targetFormId
      )
  )
  return form.value.processPlanNodeJoinList.concat(newProcessPlanNodeJoinList)
}

watch(
  [() => props.node],
  () => {
    if (props.visible && props.node) {
      // 当对话框打开时，初始化表单数据
      form.value = {
        label: form.value.label || '',
        code: form.value.code || '',
        processPlanNodeJoinList: getProcessPlanNodeJoinList(
          props.node.processPlanNodeJoinList || []
        ).map((item) => ({
          ...item,
          checkRecordUserIdList: item.checkRecordUserIdList || [],
          reviewUserIdList: item.reviewUserIdList || [],
          approveUserIdList: item.approveUserIdList || [],
        })),
      }
    }
  },
  {
    deep: true,
  }
)

const form = ref<{
  label: string
  code: string
  processPlanNodeJoinList: any[]
}>({
  label: '',
  code: '',
  processPlanNodeJoinList: [],
})

const rules = ref({
  label: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入节点编码', trigger: 'blur' }],
})

/**
 * 批量设置人员
 */
const batchCheckRecordUserIdList = ref([])
const batchReviewUserIdList = ref([])
const batchApproveUserIdList = ref([])

// 监听批量设置变化
watch(batchCheckRecordUserIdList, (val) => {
  if (form.value.processPlanNodeJoinList?.length) {
    form.value.processPlanNodeJoinList.forEach((item) => {
      item.checkRecordUserIdList = [...val]
    })
  }
})

watch(batchReviewUserIdList, (val) => {
  if (form.value.processPlanNodeJoinList?.length) {
    form.value.processPlanNodeJoinList.forEach((item) => {
      item.reviewUserIdList = [...val]
    })
  }
})

watch(batchApproveUserIdList, (val) => {
  if (form.value.processPlanNodeJoinList?.length) {
    form.value.processPlanNodeJoinList.forEach((item) => {
      item.approveUserIdList = [...val]
    })
  }
})

// 监听弹窗关闭清空批量选择
watch(_visible, (val) => {
  if (!val) {
    batchCheckRecordUserIdList.value = []
    batchReviewUserIdList.value = []
    batchApproveUserIdList.value = []
  }
})

const formRef = ref<FormInstance>()

/**
 * 获取表单名称
 */
const getAutoFormName = (targetFormId: string) => {
  return (
    ProcessPlanning.autoFormList.find((item) => item.id === targetFormId)
      ?.formName || '-'
  )
}

/**
 * 点击表单名称
 */
const fillInFormDialogVisible = ref(false)
const fillInFormData = ref({
  targetFormId: '',
  executionNodeId: '',
  approveUserIdList: [],
  reviewUserIdList: [],
  defaultValueList: {},
})

const showFillInFormDialog = (targetFormId: string) => {
  fillInFormDialogVisible.value = true
  fillInFormData.value = {
    targetFormId,
    executionNodeId: '',
    approveUserIdList: [],
    reviewUserIdList: [],
    defaultValueList:
      form.value.processPlanNodeJoinList.find(
        (item) => item.targetFormId === targetFormId
      )?.defaultValueList || {},
  }
}

const hideSubmitBtn = ref(false)
const handleFormNameClick = (targetFormId: string) => {
  if (props.showType === 'process') {
    hideSubmitBtn.value = false
    showFillInFormDialog(targetFormId)
    return
  }

  if (props.showType === 'info') {
    const targetNode = form.value.processPlanNodeJoinList.find(
      (item) => item.targetFormId === targetFormId
    )

    if (!targetNode?.waveProcessId) {
      hideSubmitBtn.value = true
      showFillInFormDialog(targetFormId)
      return
    }

    emit('open-low-code-details-dialog', targetNode)
  }
}

/**
 * 序列化默认值：如果是对象则JSON序列化，如果是字符串则直接返回
 */
const serializeDefaultValue = (value: any): string => {
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value)
  }
  return String(value)
}

/**
 * 预填写表单提交
 */
const handleSubmitExpectedToBeFilledIn = (data: any) => {
  form.value.processPlanNodeJoinList.forEach((item) => {
    if (item.targetFormId === fillInFormData.value.targetFormId) {
      item.defaultValueList = []
      Object.keys(data.subTableData).forEach((key) => {
        item.defaultValueList.push({
          fieldName: key,
          defaultValue: serializeDefaultValue(data.subTableData[key]),
        })
      })

      Object.keys(data.formData).forEach((key) => {
        item.defaultValueList.push({
          fieldName: key,
          defaultValue: serializeDefaultValue(data.formData[key]),
        })
      })
    }
  })

  fillInFormDialogVisible.value = false
}

/**
 * 移除表单
 */
const removeForm = (targetFormId: string) => {
  form.value.processPlanNodeJoinList =
    form.value.processPlanNodeJoinList?.filter(
      (item) => item.targetFormId !== targetFormId
    ) || []

  emit('remove-form', targetFormId)
}

/**
 * 添加表单
 */
const handleAddForm = () => {
  emit('add-form')
}

/**
 * 删除节点
 */
const handleDelete = () => {
  if (!props.node) return
  emit('delete', props.node)
  _visible.value = false
}

/**
 * 保存节点
 */
const handleSubmit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      // 验证表单列表
      if (!form.value.processPlanNodeJoinList?.length) {
        ElMessage.warning('请添加表单')
        return
      }

      // 验证每个表单的人员选择
      for (const item of form.value.processPlanNodeJoinList) {
        const formName = getAutoFormName(item.targetFormId)
        if (!item.checkRecordUserIdList?.length) {
          ElMessage.warning(`请为表单"${formName}"选择检查/记录人员`)
          return
        }
        if (!item.reviewUserIdList?.length) {
          ElMessage.warning(`请为表单"${formName}"选择复核人员`)
          return
        }
        if (!item.approveUserIdList?.length) {
          ElMessage.warning(`请为表单"${formName}"选择批准人员`)
          return
        }
      }

      // 更新节点数据
      if (props.node) {
        const updatedNode = {
          ...props.node,
          label: form.value.label,
          code: form.value.code,
          processPlanNodeJoinList: form.value.processPlanNodeJoinList,
        }

        console.log(updatedNode, 'updatedNode')
        emit('save', updatedNode)
        _visible.value = false
      }
    }
  })
}

const modelRoleList = ref([])
const getUserIdList = async () => {
  console.log(props.processPlanDefinition, '----')

  const res = await getUserIdListApi(props.processPlanDefinition.modelId)
  if (res.status) {
    modelRoleList.value = res.info.records
  }
}

onMounted(() => {
  getUserIdList()
})
</script>

<style scoped lang="scss">
.form-item-config {
  margin-bottom: 20px;

  .form-label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 14px;
    color: var(--text-primary);

    .required {
      color: var(--error-color);
      margin-right: 4px;
    }
  }

  .form-list {
    margin-bottom: 12px;
    overflow-y: auto;

    .form-list-item {
      border: 1px solid var(--fill-dark);
      border-radius: 8px;
      margin-bottom: 12px;
      transition: all 0.2s ease;
      background: var(--fill-light);

      &:hover {
        border-color: var(--primary-color);
      }

      &.completed-item {
        background: linear-gradient(
          135deg,
          rgba(103, 194, 58, 0.05) 0%,
          rgba(103, 194, 58, 0.08) 100%
        );
        border-color: rgba(103, 194, 58, 0.4);
        position: relative;

        &::before {
          content: '✓';
          position: absolute;
          top: 12px;
          right: 14px;
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: bold;
          box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
          z-index: 1;
        }

        &:hover {
          border-color: rgba(103, 194, 58, 0.6);
          box-shadow: 0 2px 8px rgba(103, 194, 58, 0.15);
        }

        .form-list-header {
          background: linear-gradient(
            90deg,
            rgba(103, 194, 58, 0.1) 0%,
            transparent 100%
          );
        }

        .form-name {
          color: rgba(103, 194, 58, 0.9);
          font-weight: 600;
        }
      }

      .form-list-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        user-select: none;
        border-top-left-radius: 8px;
        border-top-right-radius: 8px;

        .form-list-header-left {
          display: flex;
          align-items: center;
          flex: 1;
          gap: 8px;

          .form-name {
            flex: 1;
            font-size: 14px;
            font-weight: 500;
            color: var(--text-primary);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        .form-remove {
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          color: var(--text-placeholder);
          cursor: pointer;
          border-radius: 4px;
          transition: all 0.2s ease;
          flex-shrink: 0;
          margin-left: 8px;

          &:hover {
            color: var(--error-color);
            background: rgba(255, 77, 79, 0.1);
          }
        }
      }

      .form-list-content {
        padding: 14px;
        border-top: 1px solid var(--fill-dark);
        display: flex;
        gap: 16px;
        color: var(--text-primary);

        .personnel-item {
          flex: 1;
          min-width: 0;

          .personnel-label {
            margin-bottom: 8px;
            font-size: 13px;
            white-space: nowrap;

            .required {
              color: var(--error-color);
              margin-right: 4px;
            }
          }

          .personnel-select {
            width: 100%;
          }
        }
      }
    }

    .form-list-empty {
      padding: 30px 20px;
      text-align: center;
      font-size: 13px;
      color: var(--text-placeholder);
      background: var(--fill-light);
      border: 1px dashed var(--fill-dark);
      border-radius: 8px;
    }
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      margin-top: -10px;
    }
    to {
      opacity: 1;
      margin-top: 0;
    }
  }

  .add-form-btn {
    width: 100%;
    margin-top: 8px;
  }
}

.info-form-name {
  color: var(--text-primary);
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    color: var(--primary-color) !important;
  }
}
</style>
