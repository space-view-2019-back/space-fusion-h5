<template>
  <div>
    <BaseDialog
      v-model:visible="visible"
      :showFullScreen="false"
      :isFullScreen="true"
      :close-on-press-escape="!appStore.isMobile"
      destroy-on-close
      :customClass="
        appStore.isMobile
          ? 'low-code-details-dialog-mobile low-code-details-dialog'
          : 'low-code-details-dialog'
      "
    >
      <template #right-header>
        <div class="base-dialog-header">
          <div
            :style="{
              fontSize: appStore.isMobile ? '16px' : '18px',
            }"
          >
            {{ detailsData.title }}
          </div>
        </div>
      </template>
      <div
        class="dialog-container"
        ref="container"
        id="low-code-details-dialog-container"
        :class="[{ 'dialog-container-desktop': !appStore.isMobile, 'use-vxe-loading': loadLoading }]"
      >
        <div
          ref="formContainer"
          :class="[{ 'form-container': !appStore.isMobile }]"
        >
          <Form
            ref="formRef"
            :model="formData"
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
            class="form-full-height"
            :style="{
              padding: appStore.isMobile ? '0 20px ' : '0 10px 0 20px',
            }"
          >
            <div class="form-items-wrapper">
              <template v-for="item in detailsData.formConfig" :key="item.id">
                <div :class="[fromClass, getClass(item)]">
                  <CustomFormItem
                    v-if="item.type != 'title' && item.controlType != 'TABLE'"
                    v-model="formData[item.fieldName]"
                    showType="dialog"
                    :form-type="item.type"
                    v-bind="item.props"
                    :prop="item.fieldName"
                    :label="item.label"
                    :userNicknameMap="getBase(item)"
                    :options="getOptions(item)"
                    :isMobile="appStore.isMobile"
                    :required="item.required"
                    :placeholder="item.placeholder"
                    :disabled="true"
                    label-position="top"
                    :precision="
                      item.decimalPlaces && Number(item.decimalPlaces)
                    "
                    :showSelectBorder="true"
                    :input-full-width="true"
                    :system-id="appStore.systemId"
                    :userDialogTitle="item.placeholder"
                  />

                  <FormItemTitle
                    v-if="item.type == 'title'"
                    :title="item.label"
                  />

                  <SubTable
                    ref="subTableRefs"
                    v-if="item.controlType == 'TABLE'"
                    :config="item"
                    :subDataList="subDataList"
                    :disabled="true"
                  />
                </div>
              </template>

              <div
                :class="[fromClass, 'process-detail-placeholder']"
                v-if="lowCodeStore.processDetail"
              ></div>
            </div>
          </Form>
        </div>

        <div :class="[{ 'examine-section': !appStore.isMobile }]">
          <FormItemTitle title="审批信息" />
          <LowCodeExamine
            :templateList="detailsData.submitProcessNodeInfo"
            :processInfo="detailsData.submitProcessNodeInfo"
            :userStore="userStore"
            :sendDingApi="lowCodeAPI.sendDingApi"
            class="dialog-examine-process"
          />
        </div>

        <!-- 审批抽屉 -->
        <div
          v-if="drawerVisible"
          class="approval-drawer-overlay"
          @click="drawerVisible = false"
        >
          <div
            class="approval-drawer"
            :class="{ 'approval-drawer-open': drawerVisible }"
            @click.stop
          >
            <div class="approval-drawer-header">
              <span class="approval-drawer-title">审批决定</span>
              <button
                class="approval-drawer-close"
                @click="drawerVisible = false"
              >
                ×
              </button>
            </div>

            <div class="decision-content" v-auto-animate>
              <div class="decision-options">
                <div class="radio-group">
                  <label
                    class="radio-option agree"
                    :class="{
                      active: agreeType === LowCodeAgreeStatus.APPROVE,
                    }"
                    @click="agreeType = LowCodeAgreeStatus.APPROVE"
                  >
                    <div class="radio-content">
                      <div class="radio-custom">
                        <div class="radio-dot"></div>
                      </div>
                      <div class="radio-title">同意</div>
                    </div>
                  </label>

                  <label
                    class="radio-option warning"
                    :class="{
                      active: agreeType === LowCodeAgreeStatus.ROLLBACK,
                    }"
                    @click="agreeType = LowCodeAgreeStatus.ROLLBACK"
                  >
                    <div class="radio-content warning">
                      <div class="radio-custom">
                        <div class="radio-dot"></div>
                      </div>
                      <div class="radio-title">回退</div>
                    </div>
                  </label>

                  <label
                    class="radio-option success"
                    :class="{
                      active: agreeType === LowCodeAgreeStatus.TRANSFER,
                    }"
                    @click="agreeType = LowCodeAgreeStatus.TRANSFER"
                  >
                    <div class="radio-content success">
                      <div class="radio-custom">
                        <div class="radio-dot"></div>
                      </div>
                      <div class="radio-title">转交</div>
                    </div>
                  </label>

                  <label
                    class="radio-option error"
                    :class="{ active: agreeType === LowCodeAgreeStatus.REJECT }"
                    @click="agreeType = LowCodeAgreeStatus.REJECT"
                  >
                    <div class="radio-content error">
                      <div class="radio-custom">
                        <div class="radio-dot"></div>
                      </div>
                      <div class="radio-title">拒绝</div>
                    </div>
                  </label>
                </div>
              </div>

              <div
                class="transfer-user"
                v-if="agreeType === LowCodeAgreeStatus.TRANSFER"
              >
                <Form
                  ref="transferRef"
                  :model="transferUserForm"
                  label-width="200px"
                  label-position="left"
                  v-auto-animate
                  :autoItemWidth="true"
                  :scrollToError="true"
                  :scroll-into-view-options="{
                    block: 'center',
                    behavior: 'smooth',
                  }"
                  :rules="{
                    transferUser: [
                      {
                        required: true,
                        message: '请选择转交人',
                        trigger: 'change',
                      },
                    ],
                  }"
                  require-asterisk-position="left"
                  class="transfer-user-form"
                  :class="{
                    'transfer-user-form-pc': !appStore.isMobile,
                  }"
                >
                  <CustomFormItem
                    v-model="transferUserForm.transferUser"
                    prop="transferUser"
                    form-type="userSelectSearch"
                    label="转交人"
                    placeholder="请选择转交人"
                    showType="dialog"
                    required
                    :isMobile="appStore.isMobile"
                    :inputFullWidth="true"
                    :showSelectBorder="true"
                    :system-id="appStore.systemId"
                    :options="lowCodeStore.userSelect"
                    :userNicknameMap="lowCodeStore.userNicknameMap"
                    :userDialogTitle="`转交人`"
                    label-position="top"
                  />
                </Form>
              </div>

              <div class="comment-section">
                <div class="comment-label">
                  <span>审批意见</span>
                  <span class="comment-optional">(选填)</span>
                </div>
                <textarea
                  v-model="approvalRemark"
                  class="comment-textarea"
                  placeholder="请输入审批意见或备注信息..."
                  rows="2"
                  maxlength="500"
                ></textarea>
              </div>
            </div>

            <div class="approval-drawer-footer">
              <Button
                @click="drawerVisible = false"
                class="cancel-btn"
                size="small"
              >
                取消
              </Button>
              <Button @click="handleSubmitApproval" type="primary" size="small">
                提交
              </Button>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div
          class="approval-footer-wrapper"
          v-if="detailsData.nodeId && !drawerVisible"
        >
          <div></div>
          <div class="approval-actions">
            <Button
              @click="visible = false"
              class="close-btn"
              size="small"
              v-if="!appStore.isMobile"
            >
              关闭
            </Button>
            <Button @click="openApprovalDrawer" type="primary" size="small">
              审批
            </Button>
          </div>
        </div>
      </template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, defineExpose, onMounted, reactive, ref } from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import {
  ApprovalItem,
  BaseDialog,
  Button,
  CustomFormItem,
  Dialog,
  Drawer,
  Form,
  FormItem,
  FormItemTitle,
  LowCodeExamine,
  Radio,
  UserSelectSearch,
} from '../../../../../packages/ui'
import lowCodeAPI from '../../../api/low-code'
import { useAppStore, useUserStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import { LowCodeAgreeStatus, LowCodeProcessType } from '../config'
import SubTable from './SubTable.vue'

const appStore = useAppStore()
const lowCodeStore = useLowCode()
const userStore = useUserStore()

const emit = defineEmits(['refresh'])

const visible = ref(false)
const drawerVisible = ref(false)

const detailsData = ref<any>({})

const formData = ref<any>({})
const transferUserForm = ref<any>({
  transferUser: '',
})
const subDataList = ref<any>({})

const agreeType = ref(LowCodeAgreeStatus.APPROVE)
const approvalRemark = ref('')

const formContainer = ref<HTMLElement>()

const { height } = useElementSize(formContainer)

const getFormConfig = (data: any) => {
  if (data) {
    if (data.mainData) {
      formData.value = data.mainData
    }
    if (data.subDataList) {
      subDataList.value = data.subDataList
    }
    if (data.formMetadata && data.formMetadata.formConfig) {
      const formConfig = JSON.parse(data.formMetadata.formConfig)
      if (formConfig) {
        return formConfig.controlConfigs.map((i: any) => ({
          ...i.controlConfig,
          fieldName: i.fieldName || formConfig.fieldName,
        }))
      }
    }
  }

  return {}
}

const getNodeStatus = (data: any, approvalHistory: any) => {
  if (data.type == 'start') {
    return {
      nodeStatus: 'APPROVED',
    }
  }

  const result = approvalHistory.find((item: any) =>
    item.bpmnNodeId.includes(data.nodeId)
  )

  if (result) {
    return {
      ...result,
      nodeStatus: result.nodeStatus || result.approvalStatus,
    }
  }

  if (
    currentApplyNodeId.value &&
    currentApplyNodeId.value.includes(data.nodeId)
  ) {
    return {
      nodeStatus: LowCodeProcessType.PENDING,
    }
  }

  return {}
}

const currentNode = computed(() => {
  console.log(lowCodeStore, 'lowCodeStore')

  return (
    lowCodeStore.processDetail?.processJson?.formEditPermPropertiesList || []
  )
})

const getSubmitProcessNodeInfo = (data: any, approvalHistory: any) => {
  if (data) {
    const processList = JSON.parse(data)
    console.log(processList, 'getSubmitProcessNodeInfo')

    let result: any = { childNode: {} }

    const setResult = (item: any, newData: any) => {
      if (item.type == 'route' || item.type == 'condition') {
        return newData
      }

      newData.childNode = {
        ...item,
        ...getNodeStatus(item, approvalHistory),
        value: item.properties.userList,
        userItem:
          item.userItem ||
          item.properties.userList.map((userId: any) => {
            return {
              ...lowCodeStore.userMap[userId],
              ...getNodeStatus(item, approvalHistory),
            }
          }),
        childNode: {},
      }
      return newData.childNode
    }

    let res: any = null
    processList.forEach((item: any, index: number) => {
      if (res) {
        res = setResult(item, res)
      } else {
        res = setResult(item, result)
      }

      if (index == processList.length - 1) {
        if (!Object.keys(res.childNode).length) {
          res.childNode = null
        }
      }
    })

    return result.childNode
  }
  return []
}

const openApprovalDrawer = () => {
  drawerVisible.value = true
  agreeType.value = LowCodeAgreeStatus.APPROVE
  approvalRemark.value = ''
}

const transferRef = ref<FormInstance>()
const transferUser = async () => {
  const res = await lowCodeAPI.transferNode({
    nodeId: detailsData.value.nodeId,
    targetUserId: transferUserForm.value.transferUser,
    description: approvalRemark.value,
  })

  if (res.status) {
    ElMessage.success('审批成功')
    getApproval({
      id: currentRow.value.mainData?.id || currentRow.value?.id,
    })
    emit('refresh')
    drawerVisible.value = false
    transferUserForm.value.transferUser = ''
  }
}

const rollbackUser = async () => {
  const res = await lowCodeAPI.rollbackNode({
    nodeId: detailsData.value.nodeId,
    description: approvalRemark.value,
  })

  if (res.status) {
    ElMessage.success('审批成功')
    getApproval({
      id: currentRow.value.mainData?.id || currentRow.value?.id,
    })
    emit('refresh')
    drawerVisible.value = false
  }
}

const handleSubmitApproval = async () => {
  if (!agreeType.value) {
    // 提示用户选择审批类型
    console.log('请选择审批类型')
    return
  }

  // 转交
  if (agreeType.value === LowCodeAgreeStatus.TRANSFER) {
    const valid = await transferRef.value?.validate()
    if (!valid) {
      return
    }
    transferUser()
    return
  }

  // 回退
  if (agreeType.value === LowCodeAgreeStatus.ROLLBACK) {
    rollbackUser()
    return
  }

  const res = await lowCodeAPI.processDetailOperate({
    nodeId: detailsData.value.nodeId,
    processStatus: agreeType.value as string,
    description: approvalRemark.value,
    approvalRecordId: detailsData.value.id,
  })

  if (res.status) {
    ElMessage.success('审批成功')
    getApproval({
      id: currentRow.value.mainData.id || currentRow.value.id,
    })
    emit('refresh')
    drawerVisible.value = false
  }
}

const currentApplyNodeId = ref()
const currentRow = ref()
const getApproval = async (row: any) => {
  currentRow.value = row
  const res = await lowCodeAPI.getProcessDetailByDataIdV2(
    row.mainData?.id || row.id,
    'row'
  )
  if (res.status) {
    open(res.info)
  }
}

const open = (data: any) => {
  visible.value = true
  console.log(data, ' --data-- ')
  detailsData.value = {
    ...data.obj,
    nodeId: data.nodeId,
    title: data.obj?.formMetadata?.formName,
    formConfig: getFormConfig(data.obj),
    submitProcessNodeInfo: data.processNodeList,
  }
}

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'form-item-mobile'
  }

  return 'form-item-desktop'
})

const loadLoading = ref(false)

const getBase = (item: any) => {
  if (item.type == 'userSelectSearch') {
    return lowCodeStore.userNicknameMap
  }
  return {}
}

const getClass = (component: any) => {
  if (component.type == 'inputNumber') {
    return 'input-number'
  }

  if (component.componentType === '2') {
    if (component.type === 'title') {
      return 'component-full-width'
    }
    return ''
  }

  if (component.componentType === '3' || component.controlType == 'TABLE') {
    if (
      component.props?.type == 'departmentSelect' ||
      component.props?.type == 'phone'
    ) {
      return ''
    }
    return 'component-full-width'
  }

  return ''
}

const getOptions = (item: any) => {
  if (
    item.type == 'select' ||
    item.type == 'radio' ||
    item.type == 'checkbox'
  ) {
    return item.props.options
  }
  if (item.type == 'userSelectSearch') {
    return lowCodeStore.userSelect
  }
  return []
}

defineExpose({
  open,
  getApproval,
})
</script>

<style scoped lang="scss">
// 容器样式
.dialog-container {
  position: relative;
  margin-top: 12px;
  height: calc(100% - 20px);
  overflow-y: auto;
  padding-bottom: 20px;

  &.dialog-container-desktop {
    display: flex;
  }
}

.form-items-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding-left: 8px;
}

.process-detail-placeholder {
  width: 100%;
}

.examine-section {
  flex: 1;
}

.form-item-mobile {
  width: 100%;
}

.form-item-desktop {
  width: calc(50% - 12px);
  margin-bottom: 24px;
}

.component-full-width {
  width: 100%;
}

.form-full-height {
  height: 100%;
}

:deep(.low-code-details-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    .right-header {
      padding: 0 34px;
      .base-dialog-header {
        padding-left: 40px;
      }
    }

    // padding: 31px 64px;
    padding: 0;
    padding-top: 31px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    .w-full {
      width: 100% !important;
    }

    .flex-1 {
      flex: 1;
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
    display: none;
  }
}

:deep(.low-code-details-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.low-code-details-dialog-mobile {
    .right-container {
      .right-header .el-button {
        display: none;
      }

      .right-header {
        padding: 0;
        .base-dialog-header {
          padding-left: 20px;
        }
      }

      .radio-option {
        min-width: 80px !important;
        padding: 4px !important;
      }

      .approval-actions {
        padding: 0 20px 10px;
      }

      padding-top: 0;
      #low-code-details-dialog-container {
        padding: 10px 20px !important;
      }

      .approval-footer-wrapper {
        padding: 0;
      }

      .approval-drawer-open {
        position: fixed;
      }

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

// 审批按钮样式
.approval-footer-wrapper {
  display: flex;
  gap: 12px;
  padding: 0 64px 31px;
  align-items: center;
  justify-content: space-between;

  .approval-actions {
    display: flex;
    gap: 12px;
  }
}

.base-dialog-header {
  width: 100%;
  padding: 0;
  font-weight: 700;
  color: var(--text-primary);
}

#low-code-details-dialog-container {
  position: relative;
  padding: 0 64px;
}

.form-container {
  width: 50% !important;
}

// 审批抽屉样式

.approval-drawer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--fill-light);
  border-radius: 12px 12px 0 0;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(100%);
  transition: transform 0.3s ease;
  max-height: 400px;
  display: flex;
  flex-direction: column;

  &.approval-drawer-open {
    transform: translateY(0);
  }

  .approval-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px;
    border-bottom: 1px solid var(--border-lighter);
  }

  .approval-drawer-title {
    font-size: 16px;
    font-weight: 500;
    color: var(--text-primary);
  }
}

.approval-drawer-close {
  width: 28px;
  height: 28px;
  border: none;
  background: none;
  font-size: 24px;
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  line-height: 1;

  &:hover {
    color: var(--text-primary);
  }
}

.approval-drawer-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.decision-content {
  padding: 10px 20px;

  .decision-options {
    margin-bottom: 16px;

    .radio-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;

      .radio-option {
        min-width: 100px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 10px;
        background: var(--fill-light);
        border: 2px solid var(--border-lighter);
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;

        &:hover {
          border-color: var(--el-color-primary);
          box-shadow: 0 4px 12px rgba(12, 140, 233, 0.1);
        }

        &.error {
          &:hover {
            border-color: var(--color-error) !important;
            box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1) !important;
          }
        }

        &.warning {
          &:hover {
            border-color: var(--warning-color) !important;
            box-shadow: 0 4px 12px rgba(255, 184, 91, 0.1) !important;
          }
        }

        &.success {
          &:hover {
            border-color: var(--color-success) !important;
            box-shadow: 0 4px 12px rgba(7, 138, 90, 0.1) !important;
          }
        }

        &.active {
          border-color: var(--el-color-primary);
          background: rgba(12, 140, 233, 0.05);
          box-shadow: 0 4px 16px rgba(12, 140, 233, 0.15);

          .radio-custom .radio-dot {
            opacity: 1;
          }

          &.error {
            border-color: var(--color-error) !important;
            box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1) !important;
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
              background-color: var(--color-error);
            }
          }

          &.warning {
            border-color: var(--warning-color) !important;
            box-shadow: 0 4px 12px rgba(255, 184, 91, 0.1) !important;
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
              background-color: var(--warning-color);
            }
          }

          &.success {
            border-color: var(--color-success) !important;
            box-shadow: 0 4px 12px rgba(7, 138, 90, 0.1) !important;
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
              background-color: var(--color-success);
            }
          }
          &.agree {
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
            }
          }

          .option-icon {
            opacity: 1;
            transform: scale(1.1);
          }
        }

        .radio-input {
          display: none;
        }

        .radio-custom {
          position: relative;
          width: 20px;
          height: 20px;
          border: 2px solid var(--border-dark);
          border-radius: 50%;
          transition: all 0.3s ease;
          margin-right: 10px;

          .radio-dot {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0);
            width: 10px;
            height: 10px;
            background: var(--el-color-primary);
            border-radius: 50%;
            opacity: 0;
            transition: all 0.3s ease;
          }
        }

        .radio-content {
          flex: 1;
          display: flex;
          align-items: center;

          .radio-title {
            font-size: 12px;
            font-weight: 600;
            color: var(--text-primary);
            margin-right: 20px;
          }

          .radio-desc {
            font-size: 13px;
            color: var(--text-regular);
          }
        }

        .option-icon {
          width: 24px;
          height: 24px;
          opacity: 0.3;
          transition: all 0.3s ease;

          &.agree-icon {
            background: var(--color-success);
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z'/%3E%3C/svg%3E")
              no-repeat center;
            mask-size: contain;
          }

          &.reject-icon {
            background: var(--color-error);
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z'/%3E%3C/svg%3E")
              no-repeat center;
            mask-size: contain;
          }
        }
      }
    }
  }

  .comment-section {
    .comment-label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-primary);

      .comment-optional {
        color: var(--text-placeholder);
        font-size: 12px;
        font-weight: normal;
      }
    }

    .comment-textarea {
      width: 100%;
      padding: 10px 12px;
      border: 2px solid var(--border-lighter);
      border-radius: 6px;
      font-size: 14px;
      color: var(--text-primary);
      background: var(--fill-base);
      resize: vertical;
      min-height: 80px;
      transition: all 0.3s ease;
      font-family: inherit;
      line-height: 1.5;

      &::placeholder {
        color: var(--text-placeholder);
      }

      &:focus {
        outline: none;
        border-color: var(--el-color-primary);
        box-shadow: 0 0 0 3px rgba(12, 140, 233, 0.1);
      }

      &:hover {
        border-color: var(--el-color-primary);
      }
    }

    .comment-counter {
      text-align: right;
      margin-top: 8px;
      font-size: 12px;
      color: var(--text-placeholder);
    }
  }
}

.transfer-user {
  margin-bottom: 20px;
  .transfer-user-form {
    &.transfer-user-form-pc {
      :deep(.el-form-item__content) {
        width: 300px;
      }
    }

    :deep(.use-form-label) {
      color: var(--text-primary);
    }

    :deep(.el-form-item__content) {
      & > div {
        width: 100% !important;
        justify-content: start !important;
      }
    }
  }
}

.approval-drawer-footer {
  padding: 0 20px 10px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
