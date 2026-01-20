<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :submitText="submitText"
      :showCloseBtn="isShowUpStepBtn"
      closeBtnText="上一步"
      :closeBtn="handleUpStep"
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            <span v-if="type == 'add'">新增考核计划</span>
            <span v-else-if="type == 'edit'">编辑考核计划</span>
            <span v-else>查看考核计划</span>
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px] flex justify-center">
          <Steps :active="stepsActive" class="w-full" simple>
            <Step title="填写基本信息" description="" class="">
              <template #title>
                <div
                  class="flex cursor-pointer items-center select-none"
                  @click="handleStepClick(0)"
                >
                  <div class="text-sm text-(--text-primary)">填写基本信息</div>
                </div>
              </template>
            </Step>
            <Step title="确定考核范围及考核模板" description="">
              <template #title>
                <div
                  class="flex min-w-[250px] cursor-pointer items-center"
                  @click="handleStepClick(1)"
                >
                  <div class="text-sm text-(--text-primary) select-none">
                    确定考核范围及考核模板
                  </div>
                </div>
              </template>
            </Step>
            <Step title="设置评估流程" description="">
              <template #title>
                <div
                  class="flex cursor-pointer items-center select-none"
                  @click="handleStepClick(2)"
                >
                  <div class="text-sm text-(--text-primary)">设置评估流程</div>
                </div>
              </template>
            </Step>
          </Steps>
        </div>

        <div
          class="mt-[12px] flex h-[calc(100%-70px)] justify-center"
          v-auto-animate
        >
          <div v-show="stepsActive == 0" class="h-full w-full">
            <BaseForm
              ref="baseFormRef"
              @submit="handleSubmitInfo"
              @loading="handleLoading"
              :isPush="isPush"
            />
          </div>
          <div v-show="stepsActive == 1" class="h-full w-full">
            <CheckExamineTemplate
              :baseId="baseId"
              ref="checkExamineTemplateRef"
              @submit="handleSubmitInfo"
              @loading="handleLoading"
              :isPush="isPush"
            />
          </div>
          <div v-show="stepsActive == 2" class="h-full w-full">
            <AssessmentProcess
              :baseId="baseId"
              ref="assessmentProcessRef"
              @submit="handleSubmitInfo"
              @loading="handleLoading"
              :isPush="isPush"
            />
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import { ElLoading } from 'element-plus'

import { BaseDialog, Button, Input, Step, Steps } from '@monorepo/ui'

import AssessmentProcess from './Steps/AssessmentProcess.vue'
import BaseForm from './Steps/BaseForm.vue'
import CheckExamineTemplate from './Steps/CheckExamineTemplate.vue'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    type.value = 'add'
    syncData.value = {}
    stepsActive.value = 0
    emit('refresh')
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const stepsActive = ref(0)
const submitText = computed(() => {
  if (isPush.value && stepsActive.value == 2) {
    return '关闭'
  }

  if (stepsActive.value == 2) {
    return '提交'
  }
  return '下一步'
})

const handleSubmitInfo = (id?: string) => {
  if (id) {
    baseId.value = id
    baseData.value.id = id
  }

  stepsActive.value = stepsActive.value + 1

  if (stepsActive.value == 3) {
    _visible.value = false
    nextTick(() => {
      stepsActive.value = 0
    })
  }
}
watch([() => stepsActive.value], () => {
  if (syncData.value) {
    initForm(syncData.value)
  }
})

const loadingInstance = ref<InstanceType<any>>()
const handleLoading = (loading: boolean) => {
  if (loading) {
    loadingInstance.value = ElLoading.service({
      target: '.classify-dialog .el-dialog__body',
      lock: true,
      text: '上传中...',
      background: 'rgba(0, 0, 0, 0.7)',
    })
  } else {
    loadingInstance.value?.close()
  }
}

const baseId = ref('')

const baseData = ref<any>({})

const checkExamineTemplateData = ref<any>({})

const assessmentProcessData = ref<any>({})

// 下一步
const handleSubmit = () => {
  if (submitText.value == '关闭') {
    _visible.value = false
    nextTick(() => {
      stepsActive.value = 0
    })
    return
  }

  // 已发布节点直接下一步
  if (isPush.value) {
    stepsActive.value = stepsActive.value + 1
    return
  }

  if (stepsActive.value == 0) {
    if (type.value == 'add' || type.value == 'edit') {
      baseData.value = baseFormRef.value?.form
    }
    baseFormRef.value?.handleSubmit()
    return
  }

  if (stepsActive.value == 1) {
    if (type.value == 'add' || type.value == 'edit') {
      checkExamineTemplateData.value = checkExamineTemplateRef.value?.tableData
    }
    checkExamineTemplateRef.value?.handleSubmit()
    return
  }

  if (stepsActive.value == 2) {
    if (type.value == 'add' || type.value == 'edit') {
      assessmentProcessData.value = assessmentProcessRef.value?.form
    }
    handleAssessmentProcessSubmit()
    return
  }
}

// 上一步
const handleUpStep = () => {
  console.log(11111)

  if (stepsActive.value == 0) {
    stepsActive.value = 0
    return
  }
  if (stepsActive.value > 0) {
    stepsActive.value = stepsActive.value - 1
    if (
      stepsActive.value == 0 &&
      (type.value == 'add' || type.value == 'edit')
    ) {
      setTimeout(() => {
        console.log(baseData.value, '--baseData--')
        baseFormRef.value?.initForm(baseData.value)
      }, 100)
    }
    if (
      stepsActive.value == 1 &&
      (type.value == 'add' || type.value == 'edit')
    ) {
      setTimeout(() => {
        checkExamineTemplateRef.value?.initRangeList(
          checkExamineTemplateData.value
        )
      }, 100)
    }
    if (
      stepsActive.value == 2 &&
      (type.value == 'add' || type.value == 'edit')
    ) {
      setTimeout(() => {
        assessmentProcessRef.value?.initClassifyList(
          assessmentProcessData.value
        )
      }, 100)
    }
    return
  }
}

const isShowUpStepBtn = computed(() => {
  return stepsActive.value > 0
})

const handleStepClick = (index: number) => {
  if (index < stepsActive.value) {
    stepsActive.value = index
    return
  }
}

const baseFormRef = ref<InstanceType<typeof BaseForm>>()
const checkExamineTemplateRef = ref<InstanceType<typeof CheckExamineTemplate>>()

const handleCheckExamineTemplateSubmit = () => {
  checkExamineTemplateRef.value?.handleSubmit()
}

const assessmentProcessRef = ref<InstanceType<typeof AssessmentProcess>>()
const handleAssessmentProcessSubmit = () => {
  assessmentProcessRef.value?.handleSubmit()
}

const syncData = ref()
const getCheckPeriod = (period: string) => {
  if (!period) {
    return ''
  }

  // 匹配字符串中的所有数字
  const numbers = period.match(/\d+/g)
  // 如果找到数字，返回它们（转换为数字类型），否则返回空数组
  return numbers ? numbers.map(Number)[1] : []
}

const initForm = (row: any) => {
  nextTick(() => {
    if (stepsActive.value == 0) {
      baseFormRef.value?.initForm({
        id: row.id, // 主键ID
        name: row.name, // 计划名称
        period: row.period, // 考核期
        examStartDate: row.examStartDate, // 考核开始时间
        examEndDate: row.examEndDate, // 考核结束时间
        ownerIds: row.ownerIds ? JSON.parse(row.ownerIds) : [], // 计划负责人
        time: [row.examStartDate, row.examEndDate], // 考核期时间
        year: row.period?.split('年')[0] || '', // 考核期年份 默认今年
        checkType: row.period?.includes('月') ? '1' : '2', // 考核类型
        checkPeriod: String(getCheckPeriod(row.period)) || '', // 考核期限
      })
    }

    if (stepsActive.value == 1) {
      checkExamineTemplateRef.value?.initRangeList(
        row.rangeList?.map((item: any) => {
          const assignInfo = JSON.parse(item.assignInfo)
          return {
            range: {
              ...item,
              assignInfo,
              deptId: assignInfo.find((item: any) => !item.user)?.dataIds,
            },
            templateId: item.indicatorTemplateId,
          }
        })
      )
    }

    if (stepsActive.value == 2) {
      assessmentProcessRef.value?.initClassifyList(
        row.processList?.map((item: any) => {
          return {
            ...item,
            nodeType: String(item.nodeType),
          }
        })
      )
      assessmentProcessRef.value?.initForm({
        time: [row.commentStartDate, row.commentEndDate],
        pushTime: row.pushTime,
      })
    }
  })
}

const isPush = computed(() => {
  return (
    syncData.value?.pushStatus == 1 ||
    syncData.value?.pushStatus == 5 ||
    syncData.value?.pushStatus == 4
  )
})

const type = ref<'add' | 'edit' | 'view'>('add')
onMounted(() => {
  eventbus.$on('editExaminePlan', (row: any) => {
    type.value = row.type
    syncData.value = row
    console.log(syncData.value, 'syncData')
    _visible.value = true
    baseId.value = syncData.value.id
    initForm(syncData.value)
    stepsActive.value = 0
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editExaminePlan')
})
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    .el-button {
      margin-right: 0 !important;
    }
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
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

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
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

:deep(.el-steps--simple) {
  background-color: var(--form-border) !important;
}
</style>
