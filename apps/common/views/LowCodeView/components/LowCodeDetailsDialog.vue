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
        :class="[
          {
            'dialog-container-desktop': !appStore.isMobile,
            'use-vxe-loading': loadLoading,
          },
        ]"
      >
        <div
          ref="formContainer"
          :class="[{ 'form-container': !appStore.isMobile }]"
        >
          <Form
            ref="formRef"
            :model="formData"
            label-width="200px"
            :rules="generateRules"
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
                    v-bind="getProps(item)"
                    v-if="isShowFormItem(item) && !isShowDictionaryTxt(item)"
                    :model-value="formData[item.fieldName]"
                    showType="dialog"
                    :form-type="getFormType(item)"
                    :show-all-levels="false"
                    :selectType="isSelectV2(item)"
                    :prop="item.fieldName"
                    :label="item.label"
                    :userNicknameMap="getBase(item)"
                    :options="getOptions(item)"
                    :isMobile="appStore.isMobile"
                    :required="item.required"
                    :disabled="FormItemIsDisable(item)"
                    :placeholder="item.placeholder"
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

                  <CustomFormItem
                    v-if="isShowDictionaryTxt(item)"
                    v-model="formData[item.fieldName]"
                    :label="item.label"
                    prop="formData[item.fieldName]"
                    showType="dialog"
                    form-type="input"
                    label-position="top"
                    placeholder="item.placeholder"
                    :input-full-width="true"
                    :disabled="FormItemIsDisable(item)"
                  />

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
                    class="sub-table-container"
                    :style="isOnlySingleTable ? { height: '80vh' } : undefined"
                  >
                    <SubTable
                      ref="subTableRefs"
                      :userSetSubDataList="userSetSubDataList"
                      :nodeId="detailsData.nodeId"
                      :config="item"
                      :currentNode="currentNode"
                      :mergeCells="defaultTableMergeCellsMap"
                      showType="edit"
                      :isDetails="showType === 'details'"
                      :subDataList="subDataList"
                      :isEndProcess="isEndProcess"
                      :height="isOnlySingleTable ? '80vh' : undefined"
                      @change-table-data="handleChangeTableData"
                    />
                  </div>
                </div>
              </template>
            </div>
          </Form>
        </div>

        <div :class="[{ 'examine-section': !appStore.isMobile }]">
          <FormItemTitle title="审批信息" :defaultMarginTop="false" />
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
                    v-if="agreeNodes.includes(LowCodeAgreeStatus.APPROVE)"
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
                    v-if="agreeNodes.includes(LowCodeAgreeStatus.ROLLBACK)"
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
                    v-if="agreeNodes.includes(LowCodeAgreeStatus.TRANSFER)"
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
                    v-if="agreeNodes.includes(LowCodeAgreeStatus.REJECT)"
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

                  <label
                    v-if="
                      agreeNodes.includes(
                        LowCodeAgreeStatus.ROLLBACK_TO_PENDING
                      )
                    "
                    class="radio-option warning"
                    :class="{
                      active:
                        agreeType === LowCodeAgreeStatus.ROLLBACK_TO_PENDING,
                    }"
                    @click="agreeType = LowCodeAgreeStatus.ROLLBACK_TO_PENDING"
                  >
                    <div class="radio-content warning">
                      <div class="radio-custom">
                        <div class="radio-dot"></div>
                      </div>
                      <div class="radio-title">回退至待办</div>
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

              <div
                class="comment-section"
                v-if="agreeType != LowCodeAgreeStatus.ROLLBACK_TO_PENDING"
              >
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
                {{
                  isUpdateFormData && agreeType == LowCodeAgreeStatus.APPROVE
                    ? '保存并提交'
                    : '提交'
                }}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="approval-footer-wrapper" v-if="!drawerVisible">
          <div>
            <Button
              v-if="
                !appStore.isMobile && showType !== 'details' && !drawerVisible
              "
              @click="handleDelete"
              type="danger"
              size="small"
            >
              删除
            </Button>
          </div>
          <div class="approval-actions" v-if="detailsData.nodeId">
            <Button
              @click="visible = false"
              class="close-btn"
              size="small"
              v-if="!appStore.isMobile"
            >
              关闭
            </Button>
            <Button
              @click="openApprovalDrawer"
              type="primary"
              size="small"
              v-if="showType !== 'details'"
            >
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
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage, FormInstance } from 'element-plus'
import { ElMessageBox } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  FormItemTitle,
  LowCodeExamine,
} from '@monorepo/ui'

import { ProcessStatus } from '../../../../oa/src/views/H5/enum/index'
import lowCodeAPI from '../../../api/low-code'
import { backToWaitingApi } from '../../../api/low-code'
import dictionaryAPI from '../../../api/low-code/dictionary'
import { deptListApi } from '../../../api/sat-basic/dept'
import { uploadFileApi } from '../../../api/sat-basic/file'
import { useAppStore, useUserStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { LowCodeAgreeStatus, LowCodeProcessType } from '../config'
import { LogicOperatorEnum } from '../config'
import { DATA_SOURCE, systemFields } from '../config'
import { processToData } from '../hooks'
import SubTable from './SubTable.vue'

const props = withDefaults(
  defineProps<{
    // details 预览模式
    showType?: '' | 'h5' | 'details'
  }>(),
  {
    showType: '',
  }
)

const appStore = useAppStore()
const lowCodeStore = useLowCode()
const userStore = useUserStore()

const emit = defineEmits(['refresh', 'changeFormId'])

const visible = ref(false)
const drawerVisible = ref(false)

const detailsData = ref<any>({})

const formData = ref<any>({})
const transferUserForm = ref<any>({
  transferUser: '',
})

// 模版数据
const subDataList = ref<any>({})
// 用户提交的数据
const userSetSubDataList = ref<any>({})

const agreeType = ref(LowCodeAgreeStatus.APPROVE)
const approvalRemark = ref('')

const formContainer = ref<HTMLElement>()

const { height } = useElementSize(formContainer)

const initSubDataList = (formConfig: any) => {
  subDataList.value = {}
  const formList = formConfig.controlConfigs
  setTimeout(() => {
    formList
      .filter(
        (item: any) =>
          item.controlType == 'TABLE' || item.controlType == 'CUSTOM_TABLE'
      )
      .forEach((item: any) => {
        if (item.controlType == 'CUSTOM_TABLE') {
          // 强制使用 fieldName
          item.tableConfig.tableName = item.fieldName

          if (processDetail.value?.obj) {
            try {
              const tableDataJson =
                processDetail.value?.obj?.mainData?.[item.fieldName]
              // 判断是否是JSON字符串
              if (
                typeof tableDataJson === 'string' &&
                (tableDataJson[0] === '[' || tableDataJson[0] === '{')
              ) {
                const tableData = JSON.parse(tableDataJson)
                subDataList.value[item.fieldName] = tableData
              }
            } catch (e) {
              console.log(e)
              console.log('数据解析失败')
            }
          }
          try {
            defaultTableMergeCellsMap.value =
              item.controlConfig?.props?.defaultTableMergeCells || []
          } catch (e) {
            console.log(e)
            console.log('defaultTableMergeCellsMap数据解析失败')
          }
        }

        if (item.controlType == 'TABLE') {
          subDataList.value[item.tableConfig.tableName] = cloneDeep(
            detailsData.value.subDataList[item.tableConfig.tableName]
          )
        }
      })
  }, 300)
}

const systemFieldMap = ref<{ [key: string]: any }>({})
const getFormConfig = (data: any) => {
  if (data) {
    if (data.mainData) {
      systemFields.forEach((field) => {
        if (data.mainData) {
          systemFieldMap.value[field] = data.mainData[field]
          delete data.mainData[field]
        }
      })
      formData.value = data.mainData
    }

    if (data.formMetadata && data.formMetadata.formConfig) {
      const formConfig = JSON.parse(data.formMetadata.formConfig)
      userSetSubDataList.value = data.subDataList

      initSubDataList(formConfig)

      if (formConfig) {
        return formConfig.controlConfigs.map((i: any) => {
          if (i.controlType == 'CUSTOM_TABLE') {
            return i
          }

          if (i.controlType == 'TABLE') {
            return i
          }

          if (i.controlType == 'DROPDOWN_MULTI') {
            return {
              ...i.controlConfig,
              fieldName: i.fieldName || i.controlConfig.fieldName,
              props: {
                ...i.controlConfig.props,
                multiple: i.controlConfig.multiple,
              },
            }
          }

          return {
            ...i.controlConfig,
            fieldName: i.fieldName || formConfig.fieldName,
            tableName: data.formMetadata.mainTableName,
          }
        })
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

const getProps = (row: any) => {
  if (row.props.type == 'datetime' || row.props.type == 'datetimerange') {
    return {
      ...row.props,
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    }
  }

  if (row.type == 'select' && row.props.type == 'departmentSelect') {
    return {
      multiple: true,

      props: {
        value: 'id',
        label: 'deptName',
        children: 'children',
        multiple: row.multiple,
        checkStrictly: true,
      },
    }
  }

  return row.props
}

const isSelectV2 = (item: any) => {
  if (item.type == 'select' && item.props.type == 'departmentSelect') {
    return 'selectV2'
  }

  return 'select'
}

const userItemMap = ref<{ [key: string]: any[] }>({})
const setUserItemMap = () => {
  userItemMap.value = {}
  const deepNodeData = (data: any) => {
    if (!data) return

    if (data.userItem) {
      userItemMap.value[data.nodeId] = data.userItem
    }

    if (data.childNode) {
      deepNodeData(data.childNode)
    }
  }

  deepNodeData(_processJson.value)
}

// 使用 ref 和 watchEffect 来确保响应式更新
const _processJson = ref<any>({})

const updateProcessJson = () => {
  if (!lowCodeStore.processDetail?.processJson) {
    console.log('无流程数据')

    return
  }

  const currentFormData = formData.value

  // 定义内部的路由节点检查函数
  const checkRouteNode = (data: any[][]): boolean => {
    return data.some((item: any) => {
      if (Array.isArray(item)) {
        return item.every((i: any) => {
          switch (i.logic) {
            case LogicOperatorEnum.eq:
              return currentFormData[i.key] == i.value

            case LogicOperatorEnum.ge:
              return currentFormData[i.key] >= i.value

            case LogicOperatorEnum.lt:
              return currentFormData[i.key] < i.value

            case LogicOperatorEnum.le:
              return currentFormData[i.key] <= i.value

            case LogicOperatorEnum.gt:
              return currentFormData[i.key] > i.value

            default:
              break
          }
        })
      }
      return false
    })
  }

  // 生成已选节点的用户对象
  setUserItemMap()

  const getUserID = (data: any[]) => {
    if (!Array.isArray(data)) {
      return []
    }

    return data
      .map((item: any) => item.value || item.userId || item.id)
      .filter((i) => i)
  }

  const dataToUserItem = (data: any) => {
    if (!userItemMap.value[data.nodeId]) {
      if (data.value) {
        return data.value.map((item: any) => lowCodeStore.userMap[item])
      }
      return []
    }

    if (userItemMap.value[data.nodeId]) {
      return userItemMap.value[data.nodeId]
    }

    return []
  }

  const getValue = (data: any) => {
    if (userItemMap.value[data.nodeId]) {
      return getUserID(userItemMap.value[data.nodeId]) || []
    }

    return data.value || []
  }

  const processData = cloneDeep(lowCodeStore.processDetail.processJson)
  const deepData = (data: any, newData: any) => {
    if (!data) {
      return
    }
    // 直接修改传入对象的属性
    if (data && data.type != 'route') {
      Object.assign(newData, {
        ...data,
        userItem: dataToUserItem(data),
        value: getValue(data),
        childNode: data.childNode ? {} : null,
      })
    }

    // 判断是否是条件节点
    if (data.type == 'route') {
      // 条件打断标记
      let flag = false

      data.conditionNodes.forEach((cItem: any) => {
        if (Array.isArray(cItem.properties.conditions)) {
          console.log(
            cItem.properties.conditions,
            'cItem.properties.conditions'
          )

          if (checkRouteNode(cItem.properties.conditions)) {
            // 校验通过
            flag = true
            Object.assign(newData, {
              ...cItem.childNode,
              route: data,
              routeNode: cItem,
              childNode: cItem.childNode.childNode ? {} : null,
            })

            if (cItem.childNode.childNode) {
              deepData(cItem.childNode.childNode, cItem.childNode.childNode)
            }
          }

          if (!flag && cItem.isdefault) {
            // 直接修改传入对象的属性
            Object.assign(newData, {
              ...cItem.childNode,
              route: data,
              routeNode: cItem,
              childNode: cItem.childNode.childNode ? {} : null,
            })

            if (cItem.childNode.childNode) {
              deepData(cItem.childNode.childNode, cItem.childNode.childNode)
            }
          }
        }
      })

      return newData
    }

    if (data.childNode && data.childNode.type) {
      if (data.childNode.type == 'route') {
        // 条件打断标记
        let flag = false

        let condition = ''
        data.childNode.conditionNodes.forEach((cItem: any) => {
          if (Array.isArray(cItem.properties.conditions)) {
            let __condition = cItem.properties.conditions
              .flat()
              .map((item: any) => {
                if (item.type == 'select') {
                  return `${item.label} + ${item.logic} ${item.options.find((option: any) => option.value == item.value)?.label}(${item.value}): ${currentFormData[item.key]}`
                }

                return `${item.label} + ${item.logic} ${item.value}: ${currentFormData[item.key]}`
              })
              .join(' && ')

            if (__condition) {
              condition = __condition
            }

            if (
              checkRouteNode(cItem.properties.conditions) &&
              cItem.properties.conditions.flat().length
            ) {
              // 校验通过
              flag = true
              Object.assign(newData, {
                ...newData,
                userItem: dataToUserItem(data),
                value: getValue(data),
                childNode: {
                  ...cItem.childNode,
                  route: data.childNode,
                  routeNode: cItem,
                  condition,
                  childNode:
                    data.childNode.childNode || cItem.childNode.childNode
                      ? {}
                      : null,
                },
              })

              let deepNode: any = null

              // 判断条件节点下是否还有节点
              if (cItem.childNode.childNode) {
                deepNode = deepData(
                  cItem.childNode.childNode,
                  newData.childNode.childNode
                )
              }

              if (data.childNode) {
                // 使用递归回来的数据
                if (deepNode) {
                  Object.assign(deepNode, {
                    ...deepNode,
                    childNode: {},
                  })
                  deepData(data.childNode.childNode, deepNode.childNode)
                } else {
                  // 使用直接数据
                  deepData(
                    data.childNode.childNode,
                    newData.childNode.childNode
                  )
                }
              }
            }

            if (!flag && cItem.isdefault) {
              console.log(condition, 'isdefault condition')

              // 直接修改传入对象的属性
              Object.assign(newData, {
                ...newData,
                userItem: dataToUserItem(data),
                value: getValue(data),
                childNode: {
                  ...cItem.childNode,
                  route: data.childNode,
                  routeNode: cItem,
                  condition,
                  childNode:
                    data.childNode.childNode || cItem.childNode.childNode
                      ? {}
                      : null,
                },
              })

              if (data.childNode) {
                deepData(data.childNode.childNode, newData.childNode.childNode)
              }
            }
          }
        })
      } else if (data.childNode) {
        deepData(data.childNode, newData.childNode)
      }
    }
  }
  _processJson.value = {
    childNode: {},
  }

  deepData(processData, _processJson.value.childNode)
  _processJson.value = _processJson.value.childNode

  // 使用完成后清空用户对象映射
  userItemMap.value = {}
  console.log('流程数据更新完成:', _processJson.value)
}

// 监听表单数据变化，重新计算流程数据
watch(
  [() => formData.value, () => lowCodeStore.processDetail?.processJson],
  () => {
    updateProcessJson()
  },
  {
    deep: true,
    immediate: true,
  }
)

const currentNodeId = ref<string | number>('')
const currentNode = computed(() => {
  if (currentNodeId.value) {
    if (!Object.keys(_processJson.value).length) {
      console.log('数据为空', _processJson.value)

      return []
    }
    console.log('数据有值')
    console.log(_processJson.value, '_processJson.value')

    const result = processToData(_processJson.value, 'permission')
    const targetNode = result.find(
      (item: any) => item.nodeId === currentNodeId.value
    )
    if (targetNode) {
      return targetNode.formEditPermPropertiesList
    }
  }

  return (
    lowCodeStore.processDetail?.processJson?.formEditPermPropertiesList || []
  )
})

const handleDelete = () => {
  ElMessageBox.confirm('确定要删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    buttonSize: 'small',
    type: 'error',
  }).then(() => {
    lowCodeAPI
      .deleteFormData(
        lowCodeStore.formDetail?.id || '',
        detailsData.value.dataId || ''
      )
      .then(() => {
        ElMessage.success('删除成功')
        visible.value = false
        eventbus.$emit('refreshTableData')
      })
  })
}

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

const isUpdateForm = (): boolean => {
  return editableFields.value.some((item: any) => {
    return formData.value[item]
  })
}

const isUpdateFormData = ref(false)
const formRef = ref<FormInstance>()
const openApprovalDrawer = async () => {
  // 标识是否可以提交审批
  let flag = true

  if (editableFields.value.length) {
    // 触发表单校验
    await formRef.value?.validate((valid: any) => {
      if (valid) {
        console.log('表单校验通过')
      } else {
        console.log('表单校验失败')
        flag = false
      }
    })
  }

  if (!flag) {
    ElMessage.warning('有必填项未填写')
    return
  }

  if (editableFields.value.length && isUpdateForm()) {
    // 更新了表单
    isUpdateFormData.value = true
  }

  drawerVisible.value = true
  agreeType.value = LowCodeAgreeStatus.APPROVE
  approvalRemark.value = ''
}

const isRollBackToPending = computed(() => {
  if (systemFieldMap.value.data_source) {
    if (systemFieldMap.value.data_source == DATA_SOURCE) {
      return true
    }
  }
  return false
})

const agreeNodes = computed(() => {
  if (isRollBackToPending.value) {
    return [
      // 回退至待办
      LowCodeAgreeStatus.ROLLBACK_TO_PENDING,
      // 转交
      LowCodeAgreeStatus.TRANSFER,
      // 同意
      LowCodeAgreeStatus.APPROVE,
      // 拒绝
      LowCodeAgreeStatus.REJECT,
    ]
  }

  return [
    // 同意
    LowCodeAgreeStatus.APPROVE,
    // 转交
    LowCodeAgreeStatus.TRANSFER,
    // 同意
    LowCodeAgreeStatus.APPROVE,
    // 拒绝
    LowCodeAgreeStatus.REJECT,
    // 回退
    LowCodeAgreeStatus.ROLLBACK,
  ]
})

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
      id: currentRow.value.processId || currentRow.value?.id,
    })
    emit('refresh')
    drawerVisible.value = false
    transferUserForm.value.transferUser = ''
  }
}

const isShowTitle = (row: any) => {
  // 流程结束，所有控件都显示
  if (isEndProcess.value && row.type == 'title') {
    return true
  }

  if (row.type == 'title') {
    return isShowControl(row)
  }

  return false
}

const rollbackUser = async () => {
  const res = await lowCodeAPI.rollbackNode({
    nodeId: detailsData.value.nodeId,
    description: approvalRemark.value,
  })

  if (res.status) {
    ElMessage.success('审批成功')
    getApproval({
      id: currentRow.value.processId || currentRow.value?.id,
    })
    emit('refresh')
    drawerVisible.value = false
  }
}

const updateFormDataOrApproval = async () => {
  loadLoading.value = true
  try {
    const obj: any = {}

    // 上传文件字段
    const uploadFileFields =
      detailsData.value.formConfig
        ?.filter((item: any) => item.type === 'uploadFile')
        .map((i: any) => i.fieldName || i.field) || []

    // 使用 for...of 循环来正确处理异步操作
    for (const key of Object.keys(formData.value)) {
      if (typeof formData.value[key] === 'object') {
        // 上传文件
        if (uploadFileFields.includes(key)) {
          if (Array.isArray(formData.value[key])) {
            const files = formData.value[key]

            const reqList = files
              .filter((i) => i.raw)
              .map((file: any) => {
                return uploadFileApi(appStore.systemId, file.raw)
              })
            const res = await Promise.all(reqList)
            if (res.every((item: any) => item.status)) {
              obj[key] = JSON.stringify([
                ...res.map((item: any) => item.info),
                ...files.filter((i) => !i.raw),
              ])
            }
          }
        } else {
          if (formData.value[key]) {
            if (Array.isArray(formData.value[key])) {
              if (formData.value[key].length) {
                const filtered = formData.value[key].filter((i) =>
                  (i as string).trim()
                )
                if (filtered.length) {
                  obj[key] = JSON.stringify(filtered)
                }
              }
            } else {
              obj[key] = JSON.stringify(formData.value[key])
            }
          }
        }
      } else {
        obj[key] = formData.value[key]
      }
    }

    const result = processToData(_processJson.value)
    await updateFormData(
      {
        ...obj,
      },

      result
    )
  } catch (error) {
    console.log('表单保存失败:', error)
  } finally {
    loadLoading.value = false
  }
}

const addFormData = async (obj: any, processNodeConfig: any) => {
  const queryData: any = {}
  if (Object.keys(obj).length > 0) {
    queryData.mainData = obj
  }
  if (Object.keys(subTableData.value).length > 0) {
    const result: { [key: string]: any[] } = {}

    Object.keys(subTableData.value).forEach((key: any) => {
      result[key] = subTableData.value[key].map((item: any) => {
        if (item._id) {
          delete item._id
        }
        return item
      })
    })

    queryData.subDataList = result
  }

  if (processNodeConfig) {
    queryData.processNodeConfigList = processNodeConfig
  }

  const res = await lowCodeAPI.insertFormData(
    lowCodeStore.formDetail?.id || '',
    queryData
  )
  if (res.status) {
    ElMessage.success('保存成功')
  }
}

const updateFormData = async (obj: any, processNodeConfig: any) => {
  const queryData: any = {}
  if (Object.keys(obj).length > 0) {
    queryData.mainData = obj
  }
  if (Object.keys(subTableData.value).length > 0) {
    const CUSTOM_TABLE_KEYS = detailsData.value.formConfig
      .filter((i: any) => i.controlType == 'CUSTOM_TABLE')
      .map((i: any) => i.fieldName)

    const result: { [key: string]: any[] } = {}

    Object.keys(subTableData.value).forEach((key: any) => {
      // 模板表格数据存储到主表中
      if (CUSTOM_TABLE_KEYS.includes(key)) {
        if (!queryData.mainData) {
          queryData.mainData = {}
        }

        queryData.mainData[key] = JSON.stringify(subTableData.value[key])
      } else {
        result[key] = subTableData.value[key].map((item: any) => {
          if (item._id) {
            delete item._id
          }
          return item
        })
      }
    })

    if (Object.keys(result).length) {
      queryData.subDataList = result
    }
  }

  if (processNodeConfig) {
    queryData.processNodeConfigList = processNodeConfig
  }

  const res = await lowCodeAPI.updateFormData(
    lowCodeStore.formDetail?.id || '',
    {
      ...queryData,
      applyProcessNodeDTO: {
        nodeId: detailsData.value.nodeId,
        processStatus: agreeType.value as string,
        description: approvalRemark.value,
        approvalRecordId: detailsData.value.id,
        loginId: userStore.userInfo?.userId || '',
      },
    },
    detailsData.value.nodeId || '',
    detailsData.value.dataId || ''
  )

  if (res.status) {
    ElMessage.success('更新成功')
    drawerVisible.value = false
    emit('refresh')
    getApproval({
      id: currentRow.value.processId || currentRow.value.id,
    })
  }
}

// 回退到待办
const backToWaiting = async () => {
  const res = await backToWaitingApi({
    formId: lowCodeStore.formDetail?.id || '',
    mainDataId: formData.value.id || '',
  })
  if (res.status) {
    ElMessage.success('回退成功')
    visible.value = false
    drawerVisible.value = false
    eventbus.$emit('refreshTableData')
    emit('refresh')
    return
  }
  drawerVisible.value = false
}

const handleSubmitApproval = async () => {
  if (agreeType.value == LowCodeAgreeStatus.ROLLBACK_TO_PENDING) {
    backToWaiting()
    return
  }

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

  // 触发了更新表单
  if (
    isUpdateFormData.value &&
    agreeType.value === LowCodeAgreeStatus.APPROVE
  ) {
    // 更新表单
    updateFormDataOrApproval()
    return
  }

  // 同意 或者 拒绝 agreeType.value
  const res = await lowCodeAPI.processDetailOperate({
    nodeId: detailsData.value.nodeId,
    processStatus: agreeType.value as string,
    description: approvalRemark.value,
    approvalRecordId: detailsData.value.id,
  })

  if (res.status) {
    ElMessage.success('审批成功')
    drawerVisible.value = false
    emit('refresh')
    getApproval({
      id: currentRow.value.processId || currentRow.value.id,
    })
  }
}

const handleUpdateModelValue = (field: string, value: any, item?: any) => {
  if (item?.props?.dataType === 'dictionary') {
    formData.value[field] = value[value.length - 1]
    return
  }
  formData.value[field] = value
}

const getFormType = (item: any) => {
  if (item.props?.dataType === 'dictionary') {
    return 'cascader'
  }
  return item.type
}

const currentApplyNodeId = ref()
const currentRow = ref()
const processDetail = ref()
const getApproval = async (row: any) => {
  currentRow.value = row

  const res = await lowCodeAPI.getProcessDetailByDataIdV2(
    row.processId || row.id,
    'approval'
  )

  processDetail.value = res.info
  if (props.showType == 'h5') {
    emit('changeFormId', processDetail.value?.obj?.formMetadata?.id)
    return
  }

  if (res.status) {
    currentNodeId.value = res.info.designNodeId
    open(res.info)
  }
}

const h5Open = () => {
  currentNodeId.value = processDetail.value.designNodeId
  open(processDetail.value)
}

const isEndProcess = computed(() => {
  return detailsData.value.processStatus == ProcessStatus.COMPLETED
})

const open = (data: any) => {
  visible.value = true
  console.log(data, ' --data-- ')

  detailsData.value = {
    ...data.obj,
    nodeId: data.nodeId,
    title: data.obj?.formMetadata?.formName,
    processStatus: data.processStatus,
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

const defaultTableMergeCellsMap = ref<any>({})

// 控制项是否显示
const isShowControl = (row: any) => {
  const currentItem = currentNode.value.find(
    (i: any) => i.fieldName === row.fieldName && i.tableName === row.tableName
  )

  if (currentItem) {
    // 当前节点类型不等于隐藏，则显示
    return currentItem.type !== FormOperationPermissionEnum.HIDDEN
  }

  // 默认显示
  return true
}

// 收集当前节点可输入的控件
const editableFields = computed(() => {
  return detailsData.value.formConfig
    .filter((item: any) => {
      return !FormItemIsDisable(item)
    })
    .map((item: any) => {
      return item.fieldName
    })
})

// 生成表单验证规则
const generateRules = computed(() => {
  const validationRules: any = {}

  if (!detailsData.value.formConfig) return validationRules

  detailsData.value.formConfig.forEach((item: any) => {
    if (item.type === 'title') return // 标题不需要验证

    const fieldRules: any[] = []

    // 必填验证
    if (item.required) {
      fieldRules.push({
        required: true,
        message: item.placeholder || `请输入${item.label}`,
        trigger: ['blur', 'change'],
      })
    }

    // 根据字段类型添加特定验证
    switch (item.type) {
      case 'input':
        // 文本输入框验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              // 将值转换为字符串再验证长度
              const strValue = value != null ? String(value) : ''
              if (strValue.length < 1 || strValue.length > 200) {
                callback(new Error('长度在 1 到 200 个字符'))
              } else {
                callback()
              }
            },
            trigger: 'blur',
          })
        }
        break

      case 'inputNumber':
        // 数字输入框验证
        if (item.required) {
          fieldRules.push({
            type: 'number',
            message: '请输入有效的数字',
            trigger: 'blur',
          })
        }
        break

      case 'select':
      case 'radio':
        // 选择框验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value && value !== 0) {
                callback(new Error(item.placeholder || `请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'checkbox':
        // 多选框验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value || (Array.isArray(value) && value.length === 0)) {
                callback(new Error(item.placeholder || `请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'userSelectSearch':
        // 用户选择验证
        if (item.required) {
          fieldRules[0].message = `请选择${item.label}`
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value || (Array.isArray(value) && value.length === 0)) {
                callback(new Error(`请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'datePicker':
        // 日期选择验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              const isRange =
                item.props?.type === 'daterange' ||
                item.props?.type === 'datetimerange'
              if (
                !value ||
                (isRange &&
                  (!Array.isArray(value) ||
                    value.length < 2 ||
                    !value[0] ||
                    !value[1]))
              ) {
                callback(new Error(item.placeholder || `请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'timePicker':
        // 时间选择验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value) {
                callback(new Error(item.placeholder || `请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'cascader':
        // 级联选择验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value || (Array.isArray(value) && value.length === 0)) {
                callback(new Error(item.placeholder || `请选择${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break

      case 'uploadImage':
      case 'uploadFile':
        // 文件上传验证
        if (item.required) {
          fieldRules.push({
            validator: (rule: any, value: any, callback: any) => {
              if (!value || (Array.isArray(value) && value.length === 0)) {
                callback(new Error(item.placeholder || `请上传${item.label}`))
              } else {
                callback()
              }
            },
            trigger: 'change',
          })
        }
        break
    }

    // 如果有验证规则，则添加到字段规则中
    if (fieldRules.length > 0) {
      validationRules[item.fieldName] = fieldRules
    }
  })

  return validationRules
})

const isShowFormItem = (row: any) => {
  if (row.type == 'title') {
    return false
  }
  if (row.controlType == 'TABLE' || row.controlType == 'CUSTOM_TABLE') {
    return false
  }

  // 流程结束，所有控件都显示
  if (isEndProcess.value) {
    return true
  }

  return isShowControl(row)
}

const isShowDictionaryTxt = (row: any) => {
  return row.props?.dataType === 'dictionary' && FormItemIsDisable(row)
}

const loadLoading = ref(false)

const getBase = (item: any) => {
  if (item.type == 'userSelectSearch') {
    return lowCodeStore.userNicknameMap
  }
  return {}
}

const FormItemIsDisable = (row: any) => {
  if (props.showType == 'details') {
    return true
  }

  if (!detailsData.value.nodeId) {
    return true
  }

  const currentItem = currentNode.value.find(
    (i: any) =>
      i.fieldName === (row.fieldName || row.field) &&
      i.tableName === row.tableName
  )

  if (currentItem) {
    return currentItem.type == FormOperationPermissionEnum.READONLY
  }
  return false
}

const isShowTable = (row: any) => {
  // 流程结束，所有控件都显示
  if (
    isEndProcess.value &&
    (row.controlType == 'TABLE' || row.controlType == 'CUSTOM_TABLE')
  ) {
    return true
  }

  if (row.controlType == 'TABLE') {
    const result = row.tableConfig.controls.some((item: any) => {
      return isShowControl({ ...item, tableName: row.tableConfig.tableName })
    })
    return result
  }

  if (
    row.controlType == 'CUSTOM_TABLE' ||
    (!row.controlType && row.props?.type == 'templateTable')
  ) {
    const result = row.tableConfig.controls.some((item: any) => {
      return isShowControl({ ...item, tableName: row.fieldName })
    })
    return result
  }

  return false
}

// 判断是否只有一个组件且是表格
const isOnlySingleTable = computed(() => {
  const formConfig = detailsData.value.formConfig
  if (!formConfig || !Array.isArray(formConfig)) return false

  // 过滤出实际显示的组件（排除标题等）
  const visibleComponents = formConfig.filter((item: any) => {
    // 排除标题类型
    if (item.type === 'title') return false
    // 排除隐藏的组件
    if (!isShowFormItem(item) && !isShowTable(item)) return false
    return true
  })

  // 只有一个可见组件，且是表格类型
  if (visibleComponents.length === 1) {
    const item = visibleComponents[0]
    return item.controlType === 'TABLE' || item.controlType === 'CUSTOM_TABLE'
  }

  return false
})

const subTableData = ref<any>({})
const handleChangeTableData = (data: any) => {
  console.log('------------', data)

  subTableData.value[data.tableName] = data.tableData
}

const getClass = (component: any) => {
  // 文本域
  if (component.type == 'input' && component.props.type == 'textarea') {
    return 'w-full'
  }

  if (component.type == 'inputNumber') {
    return 'input-number'
  }

  if (component.componentType === '2') {
    if (component.type === 'title') {
      return 'w-full'
    }
    return ''
  }

  if (
    component.componentType === '3' ||
    component.controlType == 'TABLE' ||
    component.controlType == 'CUSTOM_TABLE'
  ) {
    if (
      component.props?.type == 'departmentSelect' ||
      component.props?.type == 'phone'
    ) {
      return ''
    }
    return 'w-full'
  }

  return ''
}

/**
 * 获取部门列表
 */
const getDeptList = async () => {
  const res = await deptListApi()
  if (res.status) {
    lowCodeStore.setDeptList(res.info)
  }
}
const setDeptListData = () => {
  getDeptList()
}

/**
 * 获取选项列表
 */

const dictionaryInfoList = ref<any[]>([])
const getDictionaryListByServicePath = async (item: any) => {
  const res = await dictionaryAPI.getDictionaryListByServicePath(
    item.servicePath,
    item.value
  )
  if (res.status) {
    dictionaryInfoList.value = res.info
  }
}

const getOptions = (item: any) => {
  if (
    item.type == 'select' ||
    item.type == 'radio' ||
    item.type == 'checkbox'
  ) {
    // 优先判断但是否是字典下拉框
    if (typeof item.useDictionary === 'object') {
      if (Object.keys(item.useDictionary).length > 0) {
        if (dictionaryInfoList.value.length > 0) {
          return dictionaryInfoList.value
        }
        getDictionaryListByServicePath(item.useDictionary)
      }
    }

    if (item.props.options?.length) {
      return item.props.options
    }

    if (item.props.type == 'departmentSelect') {
      if (lowCodeStore.deptList.length) {
        return lowCodeStore.deptList
      }

      setDeptListData()
      return lowCodeStore.deptList
    }

    return []
  }
  if (item.type == 'userSelectSearch') {
    return lowCodeStore.userSelect
  }

  return []
}
defineExpose({
  open,
  h5Open,
  getApproval,
})
</script>

<style scoped lang="scss">
// 容器样式
.dialog-container {
  position: relative;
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

.sub-table-container {
  height: 300px;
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
    display: none !important;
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
            border-color: var(--error-color) !important;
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
            border-color: var(--success-color) !important;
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
            border-color: var(--error-color) !important;
            box-shadow: 0 4px 12px rgba(255, 0, 0, 0.1) !important;
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
              background-color: var(--error-color);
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
            border-color: var(--success-color) !important;
            box-shadow: 0 4px 12px rgba(7, 138, 90, 0.1) !important;
            .radio-dot {
              transform: translate(-50%, -50%) scale(1);
              background-color: var(--success-color);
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
            background: var(--success-color);
            mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z'/%3E%3C/svg%3E")
              no-repeat center;
            mask-size: contain;
          }

          &.reject-icon {
            background: var(--error-color);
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
