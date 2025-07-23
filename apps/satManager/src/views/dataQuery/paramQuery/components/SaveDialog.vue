<template>
  <div>
    <Dialog
      v-model:visible="visible"
      modal
      :style="{ width: '590px' }"
      :showHeader="false"
      class="save-param-dialog"
      :class="{ 'vxe-loading': saveLoading }"
    >
      <div class="upload-dialog">
        <div
          class="upload-dialog-title flex cursor-pointer items-center justify-between"
        >
          <span>保存配置</span>
          <span class="upload-dialog-close" @click="visible = false">
            <svg-icon icon-class="cancel" size="20px" color="#8e8e8e" />
          </span>
        </div>
        <div class="save-param-content" v-auto-animate>
          <Form
            v-slot="$form"
            ref="FormRef"
            :resolver="resolver"
            :initialValues="fromData"
            :validateOnValueUpdate="false"
            @submit="submit"
            v-auto-animate
          >
            <FormItem
              label="分系统"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              formType="select"
              :options="majorOptions"
              formName="majorGroup"
              v-model="fromData.majorGroup"
              :form="$form"
            />

            <FormItem
              label="配置名称"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              formType="input"
              v-model="fromData.projectName"
              placeholder="请输入"
              formName="projectName"
              :form="$form"
            />

            <FormItem
              v-model="fromData.saveContent"
              label="保存内容"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              formType="RadioButton"
              formName="saveContent"
              :form="$form"
              :radioButton="[
                { label: '参数设置', value: '0' },
                { label: '查询条件', value: '1' },
              ]"
            />

            <FormItem
              v-model="fromData.saveType"
              label="配置保存"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              formType="RadioButton"
              formName="saveType"
              :form="$form"
              :radioButton="saveTypeList"
            />

            <FormItem
              label="可见范围"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              v-model="fromData.authRange"
              formType="RadioButton"
              formName="authRange"
              :form="$form"
              :radioButton="authRangeList"
            />

            <FormItem
              label="项目组"
              class="mb-[12px] pl-[4px]"
              offset="22"
              width="80px"
              :required="true"
              formName="paramGroup"
              formType="select"
              :form="$form"
              v-model="fromData.paramGroup"
              v-if="fromData.authRange === '2'"
              :options="paramGroup"
            />
          </Form>
        </div>
        <div class="footer flex w-full justify-end">
          <div class="export-btn">
            <Button class="cancel" @click="visible = false">取消</Button>
            <Button class="export" @click="submitCheck">确定</Button>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'

import FormItem from '@/components/CustomForm/FormItem.vue'

import { authRangeApi, AuthRequest } from '@/api/sat-basic/authRange'
import TeamAPI from '@/api/sat-basic/TeamModel'
import { MemberListModel } from '@/api/sat-basic/types/TeamModelTypes'
import { useParamQueryStore } from '@/store'
import { useAppStore, useUserStore } from '@/store/index'
import { formatByDefault } from '@/utils/dateUtils'
import Bus from '@/utils/eventbus'
import { reactive } from 'vue'

import { authRangeList } from '../config'

const props = defineProps({
  validate: {
    type: Function,
    default: () => true,
  },
})

const PQStore = useParamQueryStore()
const User = useUserStore()

const visible = ref(false)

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
      disable: PQStore.currentConfig.createAt != User.userInfo?.username,
    },
  ]
})

// 生命周期钩子，用于设置事件监听器
const searchParams = ref<any>()
onMounted(() => {
  // 接受查询参数
  Bus.$on('saveParam', (query: any) => {
    searchParams.value = query
    visible.value = true

    if (PQStore.currentConfig) {
      fromData.projectName = PQStore.currentConfig.authName
      fromData.authRange = String(PQStore.currentConfig.authRange)
      // @ts-ignore
      fromData.majorGroup = {
        label: PQStore.currentConfig.groupName,
        value: PQStore.currentConfig.groupName,
      }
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

watch([() => visible.value], () => {
  if (!visible.value) {
    fromData.authRange = '0'
    fromData.projectName = ''
    fromData.saveContent = '0'
    fromData.majorGroup = ''
    fromData.saveType = '0'
    fromData.paramGroup = ''
    fromData.appointUser = ''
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

const FormRef = ref()
const submitCheck = () => {
  FormRef.value.onSubmit()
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

    const paramTree = searchParams.value.paramTree
    const query: AuthRequest = {
      satelliteId: searchParams.value.satelliteId,
      authName: fromData.projectName,
      // @ts-ignore
      groupName: fromData.majorGroup?.value,
      // @ts-ignore
      authRange: fromData.authRange,
      refIds: searchParams.value.params.map((i: { v: string }) => i.v),
      authType: 1, // 默认
      // JSON串
      authDetail: JSON.stringify({
        paramGroup: selectedParam,
        paramTree,
        saveType: 1, // 保存对象为1 时 仅仅保存弹窗汇中的参数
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
      visible.value = false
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
const submit = async ({ valid }: { valid: boolean }) => {
  if (valid) {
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

      // 曲线表格数据
      const tableData = PQStore.tableData

      const query: AuthRequest = {
        satelliteId: searchParams.value.satelliteId,
        authName: fromData.projectName,
        // @ts-ignore
        groupName: fromData.majorGroup?.value,
        // @ts-ignore
        authRange: fromData.authRange,
        refIds: searchParams.value.params.map((i: { v: string }) => i.v),
        // JSON串
        authDetail: JSON.stringify({
          paramGroup: selectedParam,
          time: [
            formatByDefault(searchParams.value.time[0]),
            formatByDefault(searchParams.value.time[1]),
          ],
          paramTypes: searchParams.value.paramTypes,
          timeType: searchParams.value.timeType,
          showTypes: searchParams.value.showTypes,
          paramTree: searchParams.value.paramTree,
          tableData,
          saveType: 2, // 保存对象为2 时 则保存包括图表曲线颜色 | 分组
        }),
        authType: 1, // 默认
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
        visible.value = false
      } else {
        ElMessage.error('保存失败')
      }
    } catch (error) {
      console.log(error)
    } finally {
      saveLoading.value = false
    }
  } else {
    console.log('验证失败')
  }
  // console.log('🚀 ~ file: SaveDialog.vue:105 ~ submit ~ res:', res)
}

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
  const res = await TeamAPI.memberList(app.satellite?.id)
  if (res.info) {
    projectGroup.value = res.info.map((i: any) => {
      return {
        label: i.name,
        value: i.id,
      }
    })
  }
}

onBeforeUnmount(() => {
  // 移除事件监听器
  Bus.$off('saveParam')
})
</script>

<style scoped lang="scss">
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
