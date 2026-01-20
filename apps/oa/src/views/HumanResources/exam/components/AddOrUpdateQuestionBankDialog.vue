<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleSubmit"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑题库' : '新增题库' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-[10px]"></div>
        </div>

        <div class="mt-[12px] h-[calc(100%-40px)] pl-[10px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="200px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full"
          >
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              form-type="input"
              prop="name"
              label="题库名称"
              placeholder="请输入题库名称"
              required
            />

            <CustomFormItem
              v-model="form.difficultyLevel"
              prop="difficultyLevel"
              form-type="radio"
              showType="dialog"
              label="易难程度"
              placeholder="请选择易难程度"
              required
              :options="[
                {
                  label: '简单',
                  value: DifficultyLevel.Simple,
                },
                {
                  label: '一般',
                  value: DifficultyLevel.CommonlyEasy,
                },
                {
                  label: '较难',
                  value: DifficultyLevel.CommonlyHard,
                },
                {
                  label: '困难',
                  value: DifficultyLevel.Hard,
                },
              ]"
            />

            <CustomFormItem
              v-model="form.categoryId"
              prop="categoryId"
              form-type="cascader"
              label="所属分类"
              placeholder="请选择所属分类"
              showType="dialog"
              required
              :show-all-levels="false"
              :options="classifyList"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />
          </Form>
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

import { BaseDialog, Button, CustomFormItem, Form, Input } from '@monorepo/ui'

import { getLevelDictListApi } from '@oa/api/exam'
import { DifficultyLevel } from '@oa/api/exam/types'
import eventbus from '@oa/utils/eventbus'

import { useQuestionBank } from '../hooks/question'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const { form, rules, formRef, submit, saveLoading, resetForm } =
  useQuestionBank()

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
    resetForm()
  }
})

const classifyList = ref<any[]>([])
const loading = ref(false)
const getList = async () => {
  loading.value = true
  const res = await getLevelDictListApi(0)
  if (!res.info) {
    loading.value = false
    return
  }
  classifyList.value = res.info

  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleSubmit = () => {
  submit(() => {
    emit('refresh')
    _visible.value = false
  })
}

watch(
  [() => props.visible],
  () => {
    _visible.value = props.visible
    if (props.visible) {
      getList()
    }
  },
  {
    immediate: true,
  }
)

onMounted(() => {
  eventbus.$on('editQuestionBank', (row: any) => {
    if (row) {
      form.value = {
        ...row,
        difficultyLevel: String(row.difficultyLevel),
      }
    }
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editQuestionBank')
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
</style>
