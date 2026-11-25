<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      :submit-text="'保存'"
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            【{{ planData.planContent }}】工作进展
          </div>
        </div>
      </template>
      <div class="mt-[12px] flex h-[calc(100%-20px)] flex-wrap" ref="container">
        <div
          class="work-progress-scroll mt-[12px] h-[calc(100%-170px)] w-full overflow-y-auto rounded-lg border border-(--border-dark) bg-(--bg-page)"
        >
          <!-- 工作进展列表 -->
          <div class="flex h-full flex-col">
            <!-- 列表头部 -->
            <div
              class="border-b border-(--border-dark) bg-[var(--fill-light)] px-4 py-3"
            >
              <h3 class="text-sm font-medium text-[var(--text-primary)]">
                工作进展记录
              </h3>
            </div>

            <!-- 列表内容 -->
            <div class="flex-1 overflow-hidden">
              <div
                v-if="listLoading"
                class="flex h-full items-center justify-center"
              >
                <div
                  class="flex items-center space-x-2 text-[var(--text-regular)]"
                >
                  <div
                    class="h-4 w-4 animate-spin rounded-full border-2 border-(--border-dark) border-t-transparent"
                  ></div>
                  <span class="text-sm">加载中...</span>
                </div>
              </div>

              <div
                v-else-if="workProgressList.length === 0"
                class="flex h-full items-center justify-center"
              >
                <div class="text-center text-[var(--text-regular)]">
                  <div class="mb-2 text-4xl">📝</div>
                  <p class="text-sm">暂无工作进展记录</p>
                </div>
              </div>

              <div v-else class="h-full overflow-y-auto px-[4px] py-2">
                <div class="space-y-3">
                  <div
                    v-for="(item, index) in workProgressList"
                    :key="item.id"
                    class="work-progress-item group relative rounded-lg border border-(--border-dark) bg-[var(--fill-base)] p-4 shadow-sm transition-all duration-200 hover:shadow-md"
                  >
                    <!-- 时间线连接线 -->
                    <div
                      v-if="index < workProgressList.length - 1"
                      class="absolute top-[52px] left-[22px] h-[calc(100%+12px)] w-0.5 bg-[var(--border-lighter)]"
                    ></div>

                    <div class="flex items-start space-x-3">
                      <!-- 时间线圆点 -->
                      <div class="relative mt-1 flex-shrink-0">
                        <div
                          class="h-3 w-3 rounded-full border-2 border-(--border-dark) bg-[var(--fill-base)] transition-colors duration-200 group-hover:bg-[var(--primary-color)]"
                        ></div>
                      </div>

                      <div class="min-w-0 flex-1">
                        <!-- 头部信息 -->
                        <div class="flex items-center justify-between">
                          <div class="flex items-center space-x-2">
                            <span
                              class="text-xs font-medium text-(--text-regular)"
                            >
                              {{ item.createdAt || '未知时间' }}
                            </span>

                            <div>
                              <CustomTag
                                :padding="10"
                                :customType="
                                  CompletionFormatTag[
                                    item.planStatus as keyof CompletionFormat
                                  ].type
                                "
                              >
                                {{
                                  CompletionFormatTag[
                                    item.planStatus as keyof CompletionFormat
                                  ].text
                                }}
                              </CustomTag>
                            </div>
                          </div>

                          <div
                            v-if="item.planDate"
                            class="text-xs text-(--text-regular)"
                          >
                            预计完成时间: {{ item.planDate }}
                          </div>
                        </div>

                        <!-- 描述内容 -->
                        <div class="mt-2">
                          <p
                            class="text-sm leading-relaxed break-words whitespace-pre-wrap text-[var(--text-primary)]"
                          >
                            {{ item.planDesc || '无描述信息' }}
                          </p>
                        </div>

                        <!-- 创建人信息 -->
                        <div
                          class="mt-3 flex items-center justify-between text-xs text-(--text-regular)"
                        >
                          <span>
                            创建人:
                            {{
                              Base.userListAllMap[item.createdBy]?.nickname ||
                              '未知'
                            }}
                          </span>
                          <span
                            class="opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                          >
                            #{{ index + 1 }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-[12px] h-[150px] w-full">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            :scroll-to-error="true"
            require-asterisk-position="left"
            class="h-full w-full pb-[30px] pl-[20px]"
          >
            <CustomFormItem
              v-if="isOverdue"
              v-model="form.planDate"
              prop="planDate"
              formType="datePicker"
              label="预计完成时间"
              showType="dialog"
              :required="isOverdue"
              labelWidth="100px"
              placeholder="请选择预计完成时间"
            />

            <CustomFormItem
              v-model="form.planDesc"
              prop="planDesc"
              formType="input"
              type="textarea"
              :autosize="{ minRows: 3, maxRows: 12 }"
              :showWordLimit="true"
              :label="isOverdue ? '逾期原因' : '描述'"
              :inputFullWidth="true"
              showType="dialog"
              :required="isOverdue"
              labelWidth="100px"
              :placeholder="isOverdue ? '请输入逾期原因' : '请输入描述'"
            />
          </Form>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { workProgressApi, workProgressListApi } from '@planManage/api/contract'
import CustomTag from '@planManage/components/CustomTag.vue'
import { CompletionFormat, CompletionFormatTag } from '@planManage/enums'
import { PlanStatusEnum } from '@planManage/enums'
import { useAppStore, useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage, FormInstance } from 'element-plus'

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const Base = useBaseStore()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!_visible.value) {
    resetForm()
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const form = ref<any>({
  planId: '',
  planDate: '',
  planDesc: '',
})

const rules = computed(() => {
  if (isOverdue.value) {
    return {
      planDate: [{ required: true, message: '请选择预计完成时间' }],
      planDesc: [{ required: true, message: '请输入描述', trigger: 'blur' }],
    }
  }

  return {}
})

// 是否已逾期
const isOverdue = ref(false)
const planData = ref<any>({})
onMounted(() => {
  eventbus.$on('showWorkProgress', (row: any) => {
    form.value.planId = row.id
    planData.value = row
    getWorkProgressList()
    if (
      row.overdueMinute &&
      // 有逾期时间
      row.overdueMinute > 0 &&
      // 状态不是提前完成
      row.status != PlanStatusEnum.COMPLETE_IN_ADVANCE
    ) {
      isOverdue.value = true
      ElMessage.warning('已逾期')
    }
    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showWorkProgress')
})

const formRef = ref<FormInstance>()
const loading = ref(false)
const handleConfirm = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        if (form.value.planId && form.value.planDesc) {
          const res = await workProgressApi(form.value)
          if (res.status) {
            ElMessage.success('工作进展添加成功')
            getWorkProgressList()
            form.value.planDesc = ''
            form.value.planDate = ''
          }
        }
      } catch (error) {
        console.log(error)
      } finally {
        loading.value = false
      }
    }
  })
}

const getWorkProgressList = async () => {
  listLoading.value = true
  try {
    const res = await workProgressListApi(form.value.planId)
    if (res.status) {
      workProgressList.value = Array.isArray(res.info) ? res.info : []
    }
  } catch (error) {
    console.log(error)
  } finally {
    listLoading.value = false
  }
}

// 工作进展列表数据
const workProgressList = ref<any[]>([])
const listLoading = ref(false)

const resetForm = () => {
  form.value = {
    planDate: '',
    planDesc: '',
    planId: '',
  }
  workProgressList.value = []
  planData.value = {}
  isOverdue.value = false
}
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

// 工作进展列表样式
.work-progress-scroll {
  // 自定义滚动条样式
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: var(--bg-page);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 3px;
    transition: background 0.2s ease;

    &:hover {
      background: var(--primary-color);
    }
  }

  // 滚动条在悬停时显示
  scrollbar-width: thin;
  scrollbar-color: var(--border-dark) var(--bg-page);
}

.work-progress-item {
  // 悬停时的微妙动画效果
  &:hover {
    background: var(--fill-light);
  }

  // 状态标签的悬停效果
  .status-tag {
    transition: all 0.2s ease;
  }
}
</style>
