<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      :submitLoading="saveLoading"
      @confirm="submit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">保存配置</div>
        </div>
      </template>
      <div class="upload-dialog mt-[12px]">
        <div class="save-param-content" v-auto-animate>
          <Form
            ref="formRef"
            :model="fromData"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-model="fromData.majorGroup"
              label="分系统"
              :required="true"
              :options="majorOptions"
              form-type="select"
              showType="dialog"
            />

            <CustomFormItem
              label="配置名称"
              :required="true"
              form-type="input"
              v-model="fromData.projectName"
              placeholder="请输入"
              showType="dialog"
            />

            <CustomFormItem
              v-model="fromData.saveContent"
              label="保存内容"
              :required="true"
              form-type="radio"
              showType="dialog"
              :options="[
                { label: '参数设置', value: '0' },
                {
                  label: '查询条件',
                  value: '1',
                },
              ]"
            />

            <CustomFormItem
              v-model="fromData.saveType"
              label="配置保存"
              :required="true"
              form-type="radio"
              showType="dialog"
              :options="saveTypeList"
            />

            <CustomFormItem
              label="可见范围"
              :required="true"
              v-model="fromData.authRange"
              form-type="radio"
              showType="dialog"
              :options="authRangeList"
            />

            <CustomFormItem
              label="项目组"
              :required="true"
              form-type="select"
              showType="dialog"
              v-model="fromData.paramGroup"
              v-if="fromData.authRange === '2'"
              :options="paramGroup"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { authRangeApi, AuthRequest } from '@common/api/sat-basic/authRange'
import TeamAPI from '@common/api/sat-basic/TeamModel'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { reactive } from 'vue'

import { ElMessage } from 'element-plus'
import { type FormInstance } from 'element-plus'

import { BaseDialog, CustomFormItem, Form } from '@monorepo/ui'

import { useAppStore, useParamQueryStore, useUserStore } from '@/store'
import Bus from '@/utils/eventbus'

import { authRangeList } from '../config'

const props = defineProps({
  validate: {
    type: Function,
    default: () => true,
  },
  visible: {
    type: Boolean,
    default: false,
  },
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
})

const PQStore = useParamQueryStore()
const User = useUserStore()

// 保存配置选项
const saveTypeList = computed(() => {
  if (!PQStore.currentConfig) {
    return [
      {
        label: '保存新配置',
        value: '0',
      },
      {
        label: '覆盖原有配置',
        value: '1',
      },
    ]
  }

  return [
    {
      label: '保存新配置',
      value: '0',
    },
    {
      label: '覆盖原有配置',
      value: '1',
      disable: PQStore.currentConfig.createUser != User.userInfo?.username,
    },
  ]
})

// 生命周期钩子，用于设置事件监听器
const searchParams = ref<any>()
onMounted(() => {
  // 接受查询参数
  Bus.$on('saveParam', (query: any) => {
    searchParams.value = query
    _visible.value = true

    if (PQStore.currentConfig) {
      fromData.projectName = PQStore.currentConfig.authName
      fromData.authRange = String(PQStore.currentConfig.authRange)
      // @ts-ignore
      fromData.majorGroup = PQStore.currentConfig.groupName
    }
    nextTick(() => {
      memberList()
    })
  })
})

const fromData = reactive({
  paramGroup: '',
  projectName: '',
  authRange: '0',
  appointUser: '',
  saveContent: '0',
  majorGroup: '',
  saveType: '0',
})

watch([() => _visible.value], () => {
  if (!_visible.value) {
    fromData.authRange = '0'
    fromData.projectName = ''
    fromData.saveContent = '0'
    fromData.majorGroup = ''
    fromData.saveType = '0'
    fromData.paramGroup = ''
    fromData.appointUser = ''
  } else {
    // 有已保存配置的id时，默认选择覆盖
    fromData.saveType = PQStore.currentConfig?.id ? '1' : '0'
  }
})

/**
 * 表单验证
 */
const resolver = (data: any) => {
  const errors: any = {}
  data.names.forEach((name: any) => {
    if (!data.values[name]) {
      errors[name] = [{ message: '' }]
    }
  })
  // 自定义表单验证
  if (fromData.saveContent) {
    delete errors.saveContent
  } else {
    errors.saveContent = [{ message: '' }]
  }
  if (fromData.authRange) {
    delete errors.authRange
  } else {
    errors.authRange = [{ message: '' }]
  }
  return { errors }
}

const formRef = ref<FormInstance>()
const submitCheck = () => {
  if (!formRef.value) return
  formRef.value.validate(async (valid, fields) => {
    if (valid) {
      saveParams()
    }
  })
}

/**
 * 保存参数
 */
const saveParams = async () => {
  saveLoading.value = true
  try {
    const selectedParam: any = {}
    // 参数简化
    Object.keys(searchParams.value.selectedParam).forEach((key) => {
      searchParams.value.selectedParam[key].forEach((i: any) => {
        if (selectedParam[key]) {
          selectedParam[key].push({
            l: i.l,
            v: i.v,
          })
        } else {
          selectedParam[key] = [
            {
              l: i.l,
              v: i.v,
            },
          ]
        }
      })
    })

    // 递归清理树形结构中的data字段
    const cleanTreeData = (tree: any[]): any[] => {
      if (!tree || !Array.isArray(tree)) return tree
      return tree.map((node: any) => {
        const { data, ...nodeRest } = node
        if (node.children && Array.isArray(node.children)) {
          return {
            ...nodeRest,
            children: cleanTreeData(node.children),
          }
        }
        return nodeRest
      })
    }

    const paramTree = searchParams.value.paramTree
    const cleanParamTree = cleanTreeData(paramTree)

    // 深拷贝并去除异步返回的data数据
    const cleanTableData = PQStore.tableData.map((group: any) => ({
      ...group,
      tableData: group.tableData.map((param: any) => {
        const { data, ...rest } = param
        return rest
      }),
    }))

    const query: AuthRequest = {
      satelliteId: searchParams.value.satelliteId,
      authName: fromData.projectName,
      // @ts-ignore
      groupName: majorOptions.find((i) => i.label == fromData.majorGroup)
        ?.label,
      // @ts-ignore
      authRange: fromData.authRange,
      refIds: searchParams.value.params.map((i: { v: string }) => i.v),
      authType: 1, // 默认
      // JSON串
      authDetail: JSON.stringify({
        paramGroup: selectedParam,
        paramTree: cleanParamTree, // 使用清理后的paramTree（去除data字段）
        saveType: 1, // 保存对象为1 时 仅仅保存弹窗汇中的参数
        // 保存分组信息（去除data数据）
        tableData: cleanTableData,
        paramTypes: searchParams.value.paramTypes,
        // time: searchParams.value.time,
        // timeType: searchParams.value.timeType,
        // showTypes: searchParams.value.showTypes,
      }),
    }

    // 覆盖
    if (fromData.saveType == '1') {
      if (!PQStore.currentConfig?.id) {
        return ElMessage.error('没有选择配置，无法覆盖')
      }
      query.id = PQStore.currentConfig?.id
    }

    const res = await authRangeApi(query)

    if (res.status) {
      ElMessage.success('保存成功')
      Bus.$emit('refreshConfigList')
      _visible.value = false
    } else {
      ElMessage.error('保存失败')
    }
  } catch (error) {
    console.log(error)
  } finally {
    saveLoading.value = false
  }
}

/**
 * 提交
 */
const submit = async () => {
  if (fromData.saveContent == '1') {
    // 参数查询条件校验
    if (!props.validate()) return
  } else {
    // 仅仅保存参数
    return saveParams()
  }
  saveLoading.value = true
  try {
    const selectedParam: any = {}

    // 参数简化
    Object.keys(searchParams.value.selectedParam).forEach((key) => {
      searchParams.value.selectedParam[key].forEach((i: any) => {
        if (selectedParam[key]) {
          selectedParam[key].push({
            l: i.l,
            v: i.v,
          })
        } else {
          selectedParam[key] = [
            {
              l: i.l,
              v: i.v,
            },
          ]
        }
      })
    })

    // 递归清理树形结构中的data字段
    const cleanTreeData = (tree: any[]): any[] => {
      if (!tree || !Array.isArray(tree)) return tree
      return tree.map((node: any) => {
        const { data, ...nodeRest } = node
        if (node.children && Array.isArray(node.children)) {
          return {
            ...nodeRest,
            children: cleanTreeData(node.children),
          }
        }
        return nodeRest
      })
    }

    const cleanParamTree = cleanTreeData(searchParams.value.paramTree)

    // 深拷贝并去除异步返回的data数据
    const cleanTableData = PQStore.tableData.map((group: any) => ({
      ...group,
      tableData: group.tableData.map((param: any) => {
        const { data, ...rest } = param
        return rest
      }),
    }))

    const query: AuthRequest = {
      satelliteId: searchParams.value.satelliteId,
      authName: fromData.projectName,
      // @ts-ignore
      groupName: majorOptions.find((i) => i.label == fromData.majorGroup)
        ?.label,
      // @ts-ignore
      authRange: fromData.authRange,
      refIds: searchParams.value.params.map((i: { v: string }) => i.v),
      // JSON串
      authDetail: JSON.stringify({
        paramGroup: selectedParam,
        paramTypes: searchParams.value.paramTypes,
        time: searchParams.value.time,
        timeType: searchParams.value.timeType,
        showTypes: searchParams.value.showTypes,
        paramTree: cleanParamTree, // 使用清理后的paramTree（去除data字段）
        tableData: cleanTableData, // 使用清理后的数据（去除data字段）
        saveType: 2, // 保存对象为2 时 则保存包括图表曲线颜色 | 分组
      }),
      authType: 1, // 默认
    }

    console.log(
      searchParams.value.paramTree,
      'searchParams.value.paramTree----'
    )

    // 覆盖
    if (fromData.saveType == '1') {
      if (!PQStore.currentConfig?.id) {
        return ElMessage.error('没有选择配置，无法覆盖')
      }
      query.id = PQStore.currentConfig?.id
    }

    const res = await authRangeApi(query)

    if (res.status) {
      ElMessage.success('保存成功')
      Bus.$emit('refreshConfigList')
      _visible.value = false
    } else {
      ElMessage.error('保存失败')
    }
  } catch (error) {
    console.log(error)
  } finally {
    saveLoading.value = false
  }
}

/**
 * 提交
 */
const saveLoading = ref(false)

const paramGroup = [
  {
    label: '全部',
    value: '全部',
  },
  {
    label: '参数组1',
    value: '参数组1',
  },
]

/**
 * 专业组
 */
const majorOptions = [
  { label: '综合电子', value: '综合电子' },
  { label: '控制', value: '控制' },
  { label: '热控', value: '热控' },
  { label: '电源', value: '电源' },
  { label: '载荷', value: '载荷' },
  { label: '数传', value: '数传' },
]

/**
 * 项目组
 */
const projectGroup = ref<{}[]>([])
const memberList = async () => {
  const app = useAppStore()
  if (!app.satellite?.id) {
    return
  }
  const res = await TeamAPI.memberList(app.satellite?.id, app.systemId)
  if (res.info) {
    projectGroup.value = res.info.map((i: any) => {
      return {
        label: i.name,
        value: i.id,
      }
    })
  }
}

const rules = ref({
  title: [{ required: true, message: '请输入试卷名称', trigger: 'blur' }],
  time: [{ required: true, message: '请选择考试时间', trigger: 'blur' }],
  needRepeatExam: [
    { required: true, message: '请选择是否需要补考', trigger: 'blur' },
  ],
  repeatExamScopeType: [
    { required: true, message: '请选择补考范围', trigger: 'blur' },
  ],
  joinUserIdList: [
    { required: true, message: '请选择考试人员', trigger: 'blur' },
  ],
  maxRepeatExamCount: [
    { required: true, message: '请输入补考次数', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择考试分类', trigger: 'blur' }],
  beforeNotifyMinute: [
    { required: true, message: '请输入提前通知时间', trigger: 'blur' },
  ],
})

onBeforeUnmount(() => {
  // 移除事件监听器
  Bus.$off('saveParam')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;

    .vxe-table--body-inner-wrapper {
      background-color: transparent !important;
    }
    .vxe-header--row {
      background-color: transparent !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}
.form-item {
  :deep(label) {
    color: #8e8e8e;
  }
}
</style>

<style lang="scss">
.save-param-dialog {
  padding: 0 !important;
  overflow: hidden;
  background-color: var(--fill-base) !important;

  .p-dialog-content {
    padding: 0 !important;
    background-color: var(--fill-base) !important;
  }

  .upload-dialog-title {
    padding: 16px;

    span {
      font-size: 16px;
      color: #fff;
    }

    .upload-dialog-close {
      width: 20px;
      height: 20px;

      &:hover {
        .svg-icon {
          use {
            fill: #fff;
          }
        }
      }
    }
  }

  .save-param-content {
    padding: 16px !important;
    margin-top: 12px;
    background-color: var(--fill-base) !important;
  }

  .p-select {
    border-radius: 12px;
  }

  .p-select-clear-icon {
    top: 63%;
    right: 2rem;
    width: 10px !important;
    height: 10px !important;
  }

  .p-inputtext {
    width: 160px;
    height: 28px;
    font-size: var(--text-12);
    border-radius: 12px;
  }

  .save-content {
    .save-content-item {
      padding: 2px 4px;
      margin-right: 24px;
      cursor: pointer !important;
      user-select: none;
      border: 1px solid #565656;
      border-radius: 4px;

      --p-radiobutton-width: 12px;
      --p-radiobutton-height: 12px;
      --p-radiobutton-checked-border-color: #a9dfd8;
      --p-radiobutton-checked-hover-border-color: #a9dfd8;
      --p-radiobutton-checked-hover-background: #a9dfd8;
      --p-radiobutton-icon-size: 6px;
      --p-radiobutton-checked-background: #a9dfd8;

      :deep(.p-radiobutton-icon) {
        transform: none !important;
      }
    }
  }

  .footer {
    padding: 12px 16px;
    margin-top: 12px;

    button:first-child {
      margin-right: 12px;
    }

    .export-btn {
      .cancel {
        font-size: var(--text-10);
        font-style: normal;
        font-weight: 700;
        color: #8e8e8e;
        background-color: transparent;
        border: 0;

        &:hover {
          color: #fff;
        }
      }

      .export {
        width: 44px;
        height: 24px;
        font-size: var(--text-10);
        font-weight: 700;
        background-color: #a9dfd8;
        border: 0;
        border-radius: 4px;

        &:hover {
          background-color: #79d3c4;
        }
      }
    }
  }
}
</style>
