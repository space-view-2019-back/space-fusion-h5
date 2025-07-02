<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            10月份绩效评估
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <div class="flex flex-wrap items-center gap-[12px]">
            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">职位：</div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                考核期限：
              </div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                考核期限：
              </div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                考核期限：
              </div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                考核期限：
              </div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>

            <div class="flex w-[30%] items-center">
              <div class="text-sm font-bold text-(--text-primary)">
                考核期限：
              </div>
              <div class="text-sm text-(--text-primary)">10月份绩效评估</div>
            </div>
          </div>
        </div>

        <!-- 考核评估 -->
        <div class="mt-[12px]">
          <vxe-table :data="tableData" border="none" :max-height="height - 50">
            <vxe-column type="seq" width="70" />
            <vxe-column field="name" title="指标名称" />
            <vxe-column field="name" title="指标权重" />
            <vxe-column field="name" title="指标说明" />
            <vxe-column field="name" title="评分标准" />
            <vxe-column field="name" title="指标附件" />
            <vxe-column field="name" title="评分" />
            <vxe-column field="name" title="完成情况">
              <template #default>
                <div>1</div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>

        <!-- 总评语 -->
        <div class="mt-[20px]">
          <div class="flex">
            <div class="text-sm font-bold text-(--text-primary)">总评语：</div>
            <div class="flex-1 text-sm text-(--text-primary)">
              <Input
                v-model="form.totalComment"
                type="textarea"
                show-word-limit
                :autosize="{ minRows: 4, maxRows: 20 }"
              />
            </div>
          </div>
        </div>

        <!-- 附件 -->
        <div class="mt-[20px]">
          <div class="flex">
            <div class="text-sm font-bold text-(--text-primary)">附件：</div>
            <div class="flex-1 text-sm text-(--text-primary)">
              <UploadList
                v-model:file-list="form.fileList"
                tip="请上传docx/excel/pdf文件"
              />
            </div>
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
  InputNumber,
  UploadList,
} from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import { saveKpiIndApi } from '@/api/kpiInd'
import { useKpiIndStore } from '@/store/modules/kpiInd'
import eventbus from '@/utils/eventbus'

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

const KpiInd = useKpiIndStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (!props.visible) {
    resetForm()
  } else {
    getKpiCategory()
  }
})

const form = ref({
  id: '',
  totalComment: '',
  fileList: [],
})

const resetForm = () => {
  form.value = {
    id: '',
    totalComment: '',
    fileList: [],
  }
}

const tableData = ref([])

const formRef = ref<FormInstance>()

const loading = ref(false)
const handleSubmit = () => {
  if (loading.value) return
  loading.value = true
  try {
    formRef.value?.validate(async (valid) => {
      if (valid) {
        const query = {
          ...form.value,
          categoryId: '',
        }
        if (form.value.categoryId && Array.isArray(form.value.categoryId)) {
          query.categoryId =
            form.value.categoryId[form.value.categoryId.length - 1]
        }

        if (!query.id) {
          // @ts-ignore
          delete query.id
        }

        const res = await saveKpiIndApi(query)
        if (res.status) {
          ElMessage.success('新增指标成功')
          resetForm()
          _visible.value = false
          emit('refresh')
        }
      }
    })
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

// 获取KPI分类
const getKpiCategory = async () => {
  const res = await getLevelDictListApi(2)
  if (!res.info) {
    return
  }
  KpiInd.setKpiClassifyList(res.info)
}

onMounted(() => {
  eventbus.$on('editIndicator', (data: any) => {
    _visible.value = true
  })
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
    display: none;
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
</style>
