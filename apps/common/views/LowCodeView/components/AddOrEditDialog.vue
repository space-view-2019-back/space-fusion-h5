<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      append-to-body
      :customClass="
        appStore.isMobile
          ? 'low-code-classify-dialog-mobile low-code-classify-dialog'
          : 'low-code-classify-dialog'
      "
    >
      <template #right-header>
        <div class="flex flex-1 items-center">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '详情' : '新增' }}
            {{ lowCodeStore.formDetail?.formName }}
          </div>

          <div class="export-btn-group" v-if="formList?.length">
            <Tag
              plain
              @click="importVisible = true"
              size="small"
              type="primary"
              effect="plain"
            >
              数据录入
            </Tag>
          </div>
        </div>
      </template>

      <div
        class="form-container mt-[12px] h-[calc(100%-20px)] overflow-y-auto pb-[50px]"
        ref="container"
        :class="[loadLoading ? 'use-vxe-loading' : '']"
      >
        <div class="h-full">
          <Form
            ref="formRef"
            :model="form"
            :rules="generateRules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            :scrollToError="true"
            :scroll-into-view-options="{
              block: 'center',
              behavior: 'smooth',
            }"
            require-asterisk-position="left"
            class="h-full"
            :style="{
              padding: appStore.isMobile ? '0 10px ' : '0 10px 0 20px',
            }"
          >
            <div ref="formContentRef" class="form-content h-full">
              <template v-for="item in formList" :key="item.id">
                <!-- 标题 -->
                <div
                  v-if="isShowTitle(item)"
                  :class="[fromClass, getClass(item)]"
                >
                  <FormItemTitle :title="item.label" />
                </div>

                <!-- 表格 -->
                <div
                  v-else-if="isShowTable(item)"
                  :class="[fromClass, getClass(item)]"
                  class="sub-table-wrapper"
                  :style="{ height: `${subTableHeight}px` }"
                >
                  <SubTable
                    ref="subTableRefs"
                    :config="item"
                    :currentNode="currentNode"
                    :currentProcessId="currentProcessId"
                    :mergeCells="defaultTableMergeCellsMap"
                    :showType="form.id ? 'edit' : 'add'"
                    :subDataList="subDataList"
                    :height="subTableHeight"
                    @change-table-data="handleChangeTableData"
                  />
                </div>

                <!-- 基本组件 -->
                <div
                  :class="[fromClass, getClass(item)]"
                  v-else-if="isShowFormItem(item)"
                >
                  <!-- 文件上传模版下载按钮 -->
                  <template
                    v-if="
                      item.type == 'uploadFile' &&
                      item.defaultFile &&
                      item.defaultFile.length > 0
                    "
                  >
                    <div>
                      <CustomFormItem
                        label="文件上传模版"
                        form-type=""
                        showType="dialog"
                      >
                        <Button
                          type="primary"
                          size="small"
                          @click="handleDownloadTemplate(item)"
                        >
                          下载模版
                        </Button>
                      </CustomFormItem>
                    </div>
                  </template>

                  <CustomFormItem
                    v-bind="getProps(item)"
                    v-if="isShowFormItem(item)"
                    :model-value="form[item.field]"
                    showType="dialog"
                    :selectType="isSelectV2(item)"
                    :form-type="getFormType(item)"
                    :show-all-levels="false"
                    time-format="HH:mm:ss"
                    :format="getFormat(item)"
                    :valueFormat="getValueFormat(item)"
                    :prop="item.field"
                    :label="item.label"
                    :userNicknameMap="getBase(item)"
                    :options="getOptions(item)"
                    :isMobile="appStore.isMobile"
                    :required="item.required"
                    :placeholder="item.placeholder"
                    :disabled="FormItemIsDisable(item)"
                    label-position="top"
                    :precision="
                      item.decimalPlaces && Number(item.decimalPlaces)
                    "
                    :showSelectBorder="true"
                    :input-full-width="true"
                    :system-id="appStore.systemId"
                    :userDialogTitle="item.placeholder"
                    @update:model-value="
                      handleUpdateModelValue(item.field, $event, item)
                    "
                  />
                </div>
              </template>

              <div ref="approvalSectionRef" class="approval-section">
                <div
                  :class="[fromClass, 'w-full']"
                  v-if="
                    _processJson &&
                    _processJson.childNode &&
                    !expectedToBeFilledIn
                  "
                >
                  <FormItemTitle title="审批信息" />
                </div>
                <ApprovalItem
                  v-if="lowCodeStore.processDetail"
                  :formData="form"
                  :nodeData="_processJson"
                  :options="lowCodeStore.userSelect"
                  :disabled="false"
                  :userNicknameMap="lowCodeStore.userNicknameMap"
                  :input-full-width="true"
                  :userMap="lowCodeStore.userMap"
                  :isMobile="appStore.isMobile"
                  label-position="top"
                />
              </div>
            </div>
          </Form>
        </div>

        <LowCodeExamineProcess
          v-model="lowCodeExamineProcessVisible"
          :isMobile="appStore.isMobile"
          :processJson="_processJson"
          :loading="loadLoading"
          @confirm="handleSubmitConfirm"
        />

        <BatchImportDialog v-model:visible="importVisible" />
      </div>

      <template #footer>
        <div class="dialog-footer" v-if="!hideSubmitBtn">
          <div>
            <Button
              v-if="form.id"
              @click="handleDelete"
              type="danger"
              size="small"
            >
              删除
            </Button>
          </div>
          <div>
            <Button @click="_visible = false" size="small">关闭</Button>
            <Button
              type="primary"
              @click="handleSubmit"
              size="small"
              v-if="showSaveBtn"
            >
              保存
            </Button>
          </div>
        </div>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { ElMessage, FormInstance } from 'element-plus'
import { ElMessageBox } from 'element-plus'

import {
  ApprovalItem,
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  FormItemTitle,
  LowCodeExamineProcess,
  Tag,
} from '@monorepo/ui'

import lowCodeAPI from '../../../api/low-code'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { useFormInit } from '../hooks'
import { useDialogHelpers } from '../hooks/useDialogHelpers'
// 导入所有 hooks
import { useFormData } from '../hooks/useFormData'
import { useFormSubmit } from '../hooks/useFormSubmit'
import { useFormValidation } from '../hooks/useFormValidation'
import { useProcessFlow } from '../hooks/useProcessFlow'
import { useSubTable } from '../hooks/useSubTable'
import BatchImportDialog from './BatchImportDialog.vue'
import SubTable from './SubTable.vue'

// ==================== 组件属性和事件 ====================
const props = withDefaults(
  defineProps<{
    visible: boolean
    planExecute?: any
    // 隐藏提交按钮
    hideSubmitBtn?: boolean
    // 预填写表单
    expectedToBeFilledIn?: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void

  // 预填写表单提交
  (e: 'submitExpectedToBeFilledIn', data: any): void

  // 嵌入填写表单提交成功
  (e: 'submitEmbedFormSuccess'): void
}>()

// ==================== Store 和基础 Ref ====================
const lowCodeStore = useLowCode()
const appStore = useAppStore()
const _visible = ref(props.visible)
const container = ref<HTMLDivElement>()
const formContentRef = ref<HTMLDivElement>()
const approvalSectionRef = ref<HTMLDivElement>()
const formRef = ref<FormInstance>()
const { height: containerHeight } = useElementSize(container)
const { height: formContentHeight } = useElementSize(formContentRef)
const { height: approvalSectionHeight } = useElementSize(approvalSectionRef)
const subTableRefs = ref<any[]>([])
const lowCodeExamineProcessVisible = ref(false)
const importVisible = ref(false)

// ==================== 使用 Hooks ====================
// 表单数据管理
const {
  form,
  formList,
  currentRowId,
  currentProcessId,
  currentNodeId,
  setDefaultValues,
  getProps,
  getFormat,
  getValueFormat,
  getOptions,
  getFormType,
  isSelectV2,
  getBase,
  getClass,
  resetForm,
  loadEditData,
  handleUpdateModelValue,
} = useFormData()

// 流程管理
const {
  _processJson,
  currentNode,
  isonlyStart,
  updateProcessJson,
  FormItemIsDisable,
  isShowTitle,
  isShowFormItem,
  isShowTable,
  getApproval,
} = useProcessFlow(form, currentNodeId)

// 表单验证
const { generateRules } = useFormValidation(formList)

// 子表格管理
const {
  subDataList,
  subTableData,
  defaultTableMergeCellsMap,
  initSubDataList,
  handleChangeTableData,
  resetSubTableData,
  loadSubTableData,
} = useSubTable(form, formList)

// 表单提交
const { loadLoading, submitConfirm, deleteFormData } = useFormSubmit(
  form,
  formList,
  subTableData,
  _processJson,
  currentNodeId,
  currentRowId,
  emit
)

// 将组件嵌入到其他页面时 该hook执行获取表单数据
const { getDetail, userSelectList } = useFormInit()

/**
 * 反序列化默认值：尝试JSON解析，如果失败则直接返回原字符串
 */
const deserializeDefaultValue = (value: string): any => {
  try {
    // 尝试解析 JSON
    const parsed = JSON.parse(value)
    return parsed
  } catch (e) {
    // 解析失败，说明是普通字符串，直接返回
    return value
  }
}

const setDefaultFormData = () => {
  // 设置默认值
  if (props.planExecute.defaultValueList?.length) {
    formList.value.forEach((item: any) => {
      const defaultItem = props.planExecute.defaultValueList.find(
        (dItem: any) =>
          dItem.fieldName ==
          (item.fieldName || (item.controlType == 'TABLE' && item.tableName))
      )

      if (defaultItem) {
        if (item.controlType == 'TABLE') {
          subDataList.value[item.tableName] = deserializeDefaultValue(
            defaultItem.defaultValue
          )
        } else {
          form.value[item.fieldName] = deserializeDefaultValue(
            defaultItem.defaultValue
          )
        }
      }
    })
  }
}

const initEmbedForm = async (formId: string) => {
  lowCodeStore.setEmbedFormDetail(props.planExecute)
  await userSelectList()
  await getDetail(formId)

  setDefaultFormData()
}
// 辅助功能
const { handleDownloadTemplate } = useDialogHelpers()

// ==================== 计算属性 ====================
const showSaveBtn = computed(() => {
  if (!form.value.id || !_processJson.value.currentNode?.nodeId) {
    return true
  }

  if (currentNodeId.value) {
    return true
  }

  return false
})

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }
  return 'half-width mb-[24px]'
})

const visibleTableCount = computed(
  () => formList.value.filter((item: any) => isShowTable(item)).length
)

const DEFAULT_SUB_TABLE_HEIGHT = 500
const CONTAINER_BOTTOM_PADDING = 50
const layoutVersion = ref(0)

const getElementVerticalMargin = (el: HTMLElement) => {
  const style = window.getComputedStyle(el)
  const marginTop = Number.parseFloat(style.marginTop) || 0
  const marginBottom = Number.parseFloat(style.marginBottom) || 0

  return marginTop + marginBottom
}

const getElementOuterHeight = (el: HTMLElement) => {
  return el.offsetHeight + getElementVerticalMargin(el)
}

/** 表格以外的内容高度（表单项、标题、审批信息） */
const nonTableContentHeight = computed(() => {
  void formContentHeight.value
  void approvalSectionHeight.value
  void layoutVersion.value

  if (!formContentRef.value) return 0

  let height = 0
  Array.from(formContentRef.value.children).forEach((child) => {
    const el = child as HTMLElement
    if (el.classList.contains('sub-table-wrapper')) return
    height += getElementOuterHeight(el)
  })
  return height
})

/** 表格自身的外边距也会占用纵向空间，需要从可分配高度里扣除 */
const tableSpacingHeight = computed(() => {
  void formContentHeight.value
  void layoutVersion.value

  if (!formContentRef.value) return 0

  let height = 0
  Array.from(formContentRef.value.children).forEach((child) => {
    const el = child as HTMLElement
    if (!el.classList.contains('sub-table-wrapper')) return
    height += getElementVerticalMargin(el)
  })
  return height
})

/** 表格可分配区域高度 = 容器 - 非表格内容 - 表格外边距 - 底部 padding */
const availableTableAreaHeight = computed(() => {
  if (!containerHeight.value) return 0

  return (
    containerHeight.value -
    nonTableContentHeight.value -
    tableSpacingHeight.value -
    CONTAINER_BOTTOM_PADDING
  )
})

/** 表格高度：平分剩余空间，最低 DEFAULT_SUB_TABLE_HEIGHT */
const subTableHeight = computed(() => {
  if (
    !_visible.value ||
    !containerHeight.value ||
    visibleTableCount.value === 0
  ) {
    return DEFAULT_SUB_TABLE_HEIGHT
  }

  const tableCount = visibleTableCount.value
  const containerH = containerHeight.value
  const totalAtDefault =
    nonTableContentHeight.value +
    tableCount * DEFAULT_SUB_TABLE_HEIGHT +
    tableSpacingHeight.value +
    CONTAINER_BOTTOM_PADDING

  if (totalAtDefault > containerH + 1) {
    return DEFAULT_SUB_TABLE_HEIGHT
  }

  const remaining = availableTableAreaHeight.value
  if (remaining <= 0) {
    return DEFAULT_SUB_TABLE_HEIGHT
  }

  return Math.max(
    DEFAULT_SUB_TABLE_HEIGHT,
    Math.floor(remaining / tableCount)
  )
})

watch(
  [
    () => lowCodeStore.processDetail,
    approvalSectionHeight,
    formContentHeight,
    () => _processJson.value,
    () => _visible.value,
  ],
  () => {
    nextTick(() => {
      nextTick(() => {
        layoutVersion.value++
      })
    })
  }
)

// ==================== 监听器 ====================

// 监听表单数据变化，重新计算流程数据
watch(
  [() => form.value],
  () => {
    updateProcessJson()
  },
  {
    deep: true,
    immediate: true,
  }
)

// 监听formId变化
watch(
  [() => props.planExecute?.targetFormId, () => _visible.value],
  () => {
    if (_visible.value && props.planExecute?.targetFormId) {
      initEmbedForm(props.planExecute.targetFormId)
    }
  },
  {
    immediate: true,
  }
)

// 监听对话框显示状态
watch([() => _visible.value, () => lowCodeStore.processDetail], () => {
  emit('update:visible', _visible.value)

  if (_visible.value && lowCodeStore.processDetail) {
    updateProcessJson()
  }

  if (!_visible.value) {
    resetForm()
    resetSubTableData()
  } else {
    // 打开对话框时，先清空子表格数据，避免上一个表单的数据被缓存
    resetSubTableData()
    // 清除表单校验状态，避免打开时触发校验
    nextTick(() => {
      formRef.value?.clearValidate()
      // 清除子表格的校验状态
      subTableRefs.value.forEach((ref: any) => {
        ref?.clearValidate?.()
      })
    })
    if (!form.value?.id) {
      setDefaultValues()
      initSubDataList()
    } else {
      initSubDataList()
    }
  }
})

// 监听 props.visible 变化
watch([() => props.visible], () => {
  _visible.value = props.visible
})

// ==================== 事件处理 ====================
/**
 * 删除表单
 */
const handleDelete = () => {
  ElMessageBox.confirm('确定要删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    buttonSize: 'small',
    type: 'error',
  }).then(async () => {
    const success = await deleteFormData()
    if (success) {
      _visible.value = false
    }
  })
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!formRef.value) return

  // 预填写表单不走流程审批 且 不走表单验证
  if (props.expectedToBeFilledIn) {
    emit('submitExpectedToBeFilledIn', {
      formData: form.value,
      subTableData: subTableData.value,
    })
    return
  }

  // 验证子表单
  const subTableValid = await Promise.all(
    subTableRefs.value.map((item: any) => {
      return item.fullValidEvent()
    })
  )
  if (subTableValid.some((item: any) => !item)) {
    ElMessage.warning('请检查子表单填写是否正确')
    return
  }

  // 处理子表格中待上传的文件
  await Promise.all(
    subTableRefs.value.map(async (item: any, index: number) => {
      if (item.processAllPendingFiles) {
        await item.processAllPendingFiles()
      }
    })
  )

  try {
    // 验证表单
    formRef.value?.validate(async (valid: any, fields: any) => {
      if (valid) {
        // 不走流程审批
        if (!lowCodeStore.processDetail || isonlyStart.value) {
          const success = await submitConfirm()
          if (success) {
            _visible.value = false
            lowCodeExamineProcessVisible.value = false
          }
          return
        }

        lowCodeExamineProcessVisible.value = true
      } else {
        console.log('表单验证失败')
      }
    })
  } catch (error) {
    console.log('表单验证失败:', error)
    ElMessage.error('请检查表单填写是否正确')
  }
}

/**
 * 提交确认回调
 */
const handleSubmitConfirm = async () => {
  const success = await submitConfirm()
  if (success) {
    _visible.value = false
    lowCodeExamineProcessVisible.value = false
  }
}

// ==================== 事件总线监听 ====================
eventbus.$on('addOrEditDialog', () => {
  _visible.value = true
})

eventbus.$on('editForm', (data: any) => {
  console.log(data, 'data ----------')

  // 先清空子表格数据，避免上一个表单的数据被缓存
  resetSubTableData()
  loadEditData(data)
  currentProcessId.value = data.processId
  getApproval(data.id)

  nextTick(() => {
    // 清除表单校验状态，避免打开时触发校验
    formRef.value?.clearValidate()
    // 清除子表格的校验状态
    subTableRefs.value.forEach((ref: any) => {
      ref?.clearValidate?.()
    })
    loadSubTableData(data.subDataList)
  })
  _visible.value = true
})

// ==================== 生命周期 ====================
onBeforeUnmount(() => {
  eventbus.$off('addOrEditDialog')
  eventbus.$off('editForm')
})
</script>

<style lang="scss" scoped>
.sub-table-wrapper {
  min-height: 500px;
}
</style>

<style lang="scss">
.low-code-classify-dialog {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    .w-full {
      width: 100% !important;
    }
    .input-number {
      .el-input__wrapper {
        padding-left: 11px !important;
        padding-right: 11px !important;
      }
      input {
        text-align: left !important;
      }
    }

    .el-form-item__label {
      padding-bottom: 0 !important;
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.vxe-cell--col-resizable) {
  &::before {
    background-color: var(--fill-dark);
  }
}

.half-width {
  width: calc(50% - 12px);
}

.low-code-classify-dialog {
  // z-index: 9999 !important;
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.low-code-classify-dialog-mobile {
    .right-container {
      padding: 10px 20px !important;

      .right-footer {
        button {
          width: auto !important;
          font-size: 12px !important;
          padding: 5px 11px !important;
          height: 28px !important;
        }
      }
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

.form-container {
  overflow-x: hidden;
  scrollbar-width: 10px;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
}

.export-btn-group {
  display: flex;
  gap: 10px;
  margin-left: auto;
  margin-right: 20px;
  user-select: none;

  span {
    cursor: pointer;
  }
}
</style>
