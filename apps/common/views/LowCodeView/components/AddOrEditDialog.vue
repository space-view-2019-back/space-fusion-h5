<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :customClass="
        appStore.isMobile
          ? 'classify-dialog-mobile classify-dialog'
          : 'classify-dialog'
      "
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '详情' : '新增' }}
            {{ lowCodeStore.formDetail?.formName }}
          </div>
        </div>
      </template>
      <div
        class="form-container mt-[12px] h-[calc(100%-20px)] overflow-y-auto pb-[50px]"
        ref="container"
        :class="[loadLoading ? 'use-vxe-loading' : '']"
      >
        <div>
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
            <div class="flex flex-wrap justify-between">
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
                >
                  <SubTable
                    ref="subTableRefs"
                    :config="item"
                    :currentNode="currentNode"
                    :currentProcessId="currentProcessId"
                    :mergeCells="defaultTableMergeCellsMap"
                    :showType="form.id ? 'edit' : 'add'"
                    :subDataList="subDataList"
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
                    v-if="isShowFormItem(item)"
                    v-model="form[item.field]"
                    showType="dialog"
                    :selectType="isSelectV2(item)"
                    :form-type="item.type"
                    v-bind="getProps(item)"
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
                  />
                </div>
              </template>

              <div
                :class="[fromClass, 'w-full']"
                v-if="
                  lowCodeStore.processDetail &&
                  lowCodeStore.processDetail.length > 1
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
          </Form>
        </div>

        <LowCodeExamineProcess
          v-model="lowCodeExamineProcessVisible"
          :isMobile="appStore.isMobile"
          :processJson="_processJson"
          :loading="loadLoading"
          @confirm="submitConfirm"
        />
      </div>

      <template #footer>
        <div class="dialog-footer">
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
import { cloneDeep } from 'lodash-es'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'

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
} from '@monorepo/ui'

import lowCodeAPI from '../../../api/low-code'
import { deptListApi } from '../../../api/sat-basic/dept'
import { uploadFileApi } from '../../../api/sat-basic/file'
import { useAppStore } from '../../../store'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { FormOperationPermissionEnum } from '../../lowCodeProcess/config'
import { LogicOperatorEnum } from '../config'
import { ProcessTypeEnum } from '../config'
import { processToData } from '../hooks'
import SubTable from './SubTable.vue'

const container = ref<HTMLDivElement>()

const formRef = ref<FormInstance>()
const form = ref<any>({})
const lowCodeExamineProcessVisible = ref(false)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const lowCodeStore = useLowCode()
const appStore = useAppStore()
const _visible = ref(props.visible)

const processJson = ref<any>({})

const showSaveBtn = computed(() => {
  if (!form.value.id || !_processJson.value.currentNode?.nodeId) {
    return true
  }

  if (currentNodeId.value) {
    return true
  }

  return false
})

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
    return
  }

  const currentFormData = form.value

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
            console.log(cItem.properties.conditions, '校验通过')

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
              console.log(__condition, '__condition')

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
              console.log('使用默认数据', condition)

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
  [() => form.value],
  () => {
    updateProcessJson()
  },
  {
    deep: true,
    immediate: true,
  }
)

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
      multiple: row.multiple,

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

const getFormat = (row: any): string => {
  console.log(row, 'row')
  if (row.props.type == 'datetime' || row.props.type == 'datetimerange') {
    return 'YYYY-MM-DD HH:mm:ss'
  }

  return 'YYYY-MM-DD'
}
const getValueFormat = (row: any): string => {
  if (row.props.type == 'datetime' || row.props.type == 'datetimerange') {
    return 'YYYY-MM-DD HH:mm:ss'
  }

  return 'YYYY-MM-DD'
}

const currentNodeId = ref<string | number>('')
const getApproval = async () => {
  const res = await lowCodeAPI.getProcessDetailByDataIdV2(
    currentRowId.value,
    'row'
  )
  if (res.status) {
    console.log(res.info, 'res.info')
    currentNodeId.value = res.info.designNodeId
  }
}

const currentNode = computed(() => {
  if (currentNodeId.value) {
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

const defaultTableMergeCellsMap = ref<any>({})
const initSubDataList = () => {
  setTimeout(() => {
    formList.value
      .filter((item: any) => item.controlType == 'CUSTOM_TABLE')
      .forEach((item: any) => {
        if (item.controlType == 'CUSTOM_TABLE') {
          // 强制使用 fieldName
          item.tableConfig.tableName = item.fieldName
          if (!form.value.id) {
            subDataList.value[item.tableConfig.tableName] =
              item.controlConfig.props.defaultTableData || []
            return
          }

          if (form.value[item.tableConfig.tableName]) {
            const tableDataJson = form.value[item.tableConfig.tableName]

            // 判断是否是JSON字符串
            if (
              typeof tableDataJson === 'string' &&
              (tableDataJson[0] === '[' || tableDataJson[0] === '{')
            ) {
              const tableData = JSON.parse(tableDataJson)
              subDataList.value[item.tableConfig.tableName] = tableData
            }
          }

          defaultTableMergeCellsMap.value =
            item.props.defaultTableMergeCells || []
        }

        if (item.controlType == 'TABLE') {
          if (!item.controlConfig.controlConfig) {
            subDataList.value[item.tableConfig.tableName] =
              item.controlConfig.props.defaultTableData || []
            return
          }

          if (!form.value.id) {
            subDataList.value[item.tableConfig.tableName] =
              item.controlConfig.controlConfig.props.defaultTableData || []
          } else {
            subDataList.value[item.tableConfig.tableName] = cloneDeep(
              subDataList.value[item.tableConfig.tableName]
            )
          }

          defaultTableMergeCellsMap.value =
            item.controlConfig.controlConfig.props.defaultTableMergeCells || []
        }
      })

    console.log(subDataList.value, ' subDataList.value ')
  }, 300)
}

watch(_visible, (newVal) => {
  emit('update:visible', newVal)

  if (newVal && lowCodeStore.processDetail) {
    processJson.value = cloneDeep(lowCodeStore.processDetail.processJson)
    // 确保在对话框打开时重新计算流程数据
    updateProcessJson()
  }

  if (!newVal) {
    form.value = {}
    subTableData.value = {}
    subDataList.value = {}
  } else if (!form.value.id) {
    setDefaultValues()
    initSubDataList()
  }

  if (newVal) {
    initSubDataList()
  }
})

const setDefaultValues = () => {
  lowCodeStore.formDetail?.formConfig.controlConfigs.map((item: any) => {
    if (!item.controlConfig?.defaultValue) {
      return
    }

    if (item.controlConfig.type == 'select') {
      const targetData = item.controlConfig.props.options.find(
        (option: any) => option.label === item.controlConfig.defaultValue
      )
      if (targetData) {
        return (form.value[item.controlConfig.field] = targetData.value)
      }
    }

    if (item.controlConfig.type == 'uploadFile') {
      form.value[item.controlConfig.field] = []
      return
    }

    form.value[item.controlConfig.field] = item.controlConfig.defaultValue
  })
}

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const formList = computed(() => {
  return (lowCodeStore.formDetail?.formConfig.controlConfigs as any[]).map(
    (item: any) => {
      const mainTableName = lowCodeStore.formDetail?.mainTableName
      if (item.controlType == 'TABLE') {
        return {
          ...item,
          ...item.tableConfig,
        }
      }

      if (item.controlType == 'CUSTOM_TABLE') {
        return {
          ...item,
          ...item.controlConfig,
        }
      }

      if (item.controlConfig.type == 'select') {
        return {
          ...item.controlConfig,
          tableName: mainTableName,
          props: {
            ...item.controlConfig.props,
            multiple: item.controlConfig.multiple,
          },
        }
      }

      if (item.controlType == 'DEPARTMENT') {
        return {
          ...item,
          type: 'select',
          tableName: mainTableName,
          props: {
            ...item.controlConfig.props,
            options: lowCodeStore.departmentList,
            multiple: item.controlConfig.multiple,
          },
        }
      }

      if (item.controlConfig.type == 'userSelectSearch') {
        form.value[item.controlConfig.field] = item.controlConfig.multiple
          ? []
          : ''
      }

      return {
        ...item.controlConfig,
        fieldName: item.controlConfig.fieldName || item.fieldName,
        tableName: mainTableName,
      }
    }
  )
})

// 生成表单验证规则
const generateRules = computed(() => {
  const validationRules: any = {}

  if (!formList.value) return validationRules

  formList.value.forEach((item: any) => {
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
            min: 1,
            max: 200,
            message: '长度在 1 到 200 个字符',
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
      validationRules[item.field] = fieldRules
    }
  })

  return validationRules
})

const getClass = (component: any) => {
  if (component.type == 'inputNumber') {
    return 'input-number'
  }

  if (component.componentType === '2') {
    if (component.type === 'title') {
      return 'w-full'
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
    return 'w-full'
  }

  return ''
}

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

const FormItemIsDisable = (row: any) => {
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

const isShowTitle = (row: any) => {
  if (row.type == 'title') {
    return isShowControl(row)
  }

  return false
}

const isShowFormItem = (row: any) => {
  if (row.type == 'title') {
    return false
  }
  if (row.controlType == 'TABLE') {
    return false
  }

  return isShowControl(row)
}

const isShowTable = (row: any) => {
  if (row.controlType == 'TABLE') {
    const result = row.tableConfig.controls.some((item: any) => {
      return isShowControl({ ...item, tableName: row.tableConfig.tableName })
    })
    return result
  }

  if (row.controlType == 'CUSTOM_TABLE') {
    const result = row.controlConfig.subTableComponents.some((item: any) => {
      return isShowControl({ ...item, tableName: row.tableConfig.tableName })
    })
    return result
  }

  return false
}

const fromClass = computed(() => {
  if (appStore.isMobile) {
    return 'w-full'
  }

  return 'half-width mb-[24px]'
})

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

const getOptions = (item: any) => {
  if (
    item.type == 'select' ||
    item.type == 'radio' ||
    item.type == 'checkbox'
  ) {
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

const isSelectV2 = (item: any) => {
  if (item.type == 'select' && item.props.type == 'departmentSelect') {
    return 'selectV2'
  }

  return 'select'
}

const getBase = (item: any) => {
  if (item.type == 'userSelectSearch') {
    return lowCodeStore.userNicknameMap
  }
  return {}
}

const handleDownloadTemplate = (data: any) => {
  try {
    const a = document.createElement('a')
    a.href = data.defaultFile[0]

    a.download = a.href.split('_')[1] || '下载文件'
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
      document.body.removeChild(a)
    }, 100)
  } catch (error) {
    ElMessage.warning('下载失败')
  }
}

const subTableData = ref<any>({})

const handleChangeTableData = (data: any) => {
  subTableData.value[data.tableName] = data.tableData
}

const addFormData = async (obj: any, processNodeConfig: any) => {
  const queryData: any = {}
  if (Object.keys(obj).length > 0) {
    queryData.mainData = obj
  }

  if (Object.keys(subTableData.value).length > 0) {
    const CUSTOM_TABLE_KEYS = formList.value
      .filter((i) => i.controlType == 'CUSTOM_TABLE')
      .map((i) => i.fieldName)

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

  const res = await lowCodeAPI.insertFormData(
    lowCodeStore.formDetail?.id || '',
    queryData
  )
  if (res.status) {
    ElMessage.success('保存成功')
    eventbus.$emit('refreshTableData')
    _visible.value = false
    lowCodeExamineProcessVisible.value = false
  }
}

const updateFormData = async (obj: any, processNodeConfig: any) => {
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

  const res = await lowCodeAPI.updateFormData(
    lowCodeStore.formDetail?.id || '',
    queryData,
    currentNodeId.value || '',
    currentRowId.value || ''
  )

  if (res.status) {
    ElMessage.success('更新成功')
    eventbus.$emit('refreshTableData')
    _visible.value = false
    lowCodeExamineProcessVisible.value = false
  }
}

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
        currentRowId.value || ''
      )
      .then(() => {
        ElMessage.success('删除成功')
        _visible.value = false
        eventbus.$emit('refreshTableData')
      })
  })
}

const isonlyStart = computed(() => {
  return (
    _processJson.value?.type == ProcessTypeEnum.START &&
    !_processJson.value?.childNode
  )
})

const loadLoading = ref(false)
const subTableRefs = ref<any[]>([])
const handleSubmit = async () => {
  if (!formRef.value) return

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

  try {
    // 验证表单
    formRef.value?.validate(async (valid: any) => {
      if (valid) {
        // 不走流程审批
        if (!lowCodeStore.processDetail || isonlyStart.value) {
          console.log('不走流程审批')
          await submitConfirm()
          return
        }

        console.log(lowCodeStore.processDetail, 'lowCodeStore.processDetail')

        lowCodeExamineProcessVisible.value = true
        console.log(_processJson.value, '_processJson')
      } else {
        console.log('表单验证失败')
      }
    })
  } catch (error) {
    console.log('表单验证失败:', error)
    ElMessage.error('请检查表单填写是否正确')
  }
}

const submitConfirm = async () => {
  loadLoading.value = true
  try {
    const obj: any = {}

    // 上传文件字段
    const uploadFileFields =
      formList.value
        ?.filter((item: any) => item.type === 'uploadFile')
        .map((i: any) => i.fieldName || i.field) || []

    // 使用 for...of 循环来正确处理异步操作
    for (const key of Object.keys(form.value)) {
      if (typeof form.value[key] === 'object') {
        // 上传文件
        if (uploadFileFields.includes(key)) {
          if (Array.isArray(form.value[key])) {
            const files = form.value[key]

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
          if (form.value[key]) {
            if (Array.isArray(form.value[key])) {
              if (form.value[key].length) {
                const filtered = form.value[key].filter((i) =>
                  (i as string).trim()
                )
                if (filtered.length) {
                  obj[key] = JSON.stringify(filtered)
                }
              }
            } else {
              obj[key] = JSON.stringify(form.value[key])
            }
          }
        }
      } else {
        obj[key] = form.value[key]
      }
    }

    console.log(_processJson.value, '_processJson.value ----')

    let result: any[] = []
    if (Object.keys(_processJson.value).length) {
      result = processToData(_processJson.value)
    }

    if (form.value.id) {
      await updateFormData(
        {
          ...obj,
        },
        result
      )
    } else {
      await addFormData(
        {
          ...obj,
        },
        result
      )
    }
  } catch (error) {
    console.log('表单保存失败:', error)
  } finally {
    loadLoading.value = false
  }
}

eventbus.$on('addOrEditDialog', () => {
  _visible.value = true
})

// 系统自带字段过滤
const systemFields = [
  'user_id',
  'create_by',
  'create_time',
  'update_by',
  'update_time',
  'del_flag',
]

const subDataList = ref<any>({})
const currentRowId = ref('')
const currentProcessId = ref('')
eventbus.$on('editForm', (data: any) => {
  currentRowId.value = data.id
  currentProcessId.value = data.processId
  getApproval()

  systemFields.forEach((field) => {
    delete data.mainData[field]
  })
  nextTick(() => {
    form.value = cloneDeep(data.mainData)
    subDataList.value = cloneDeep(data.subDataList)
  })
  _visible.value = true
})

onBeforeUnmount(() => {
  eventbus.$off('addOrEditDialog')
  eventbus.$off('editForm')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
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
    display: none;
  }
}

.half-width {
  width: calc(50% - 12px);
}

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.classify-dialog-mobile {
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
</style>
