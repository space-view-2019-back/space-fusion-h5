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
            {{ form.id ? '编辑指标' : '新增指标' }}
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="150px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pl-[20px]"
          >
            <CustomFormItem
              v-model="form.name"
              showType="dialog"
              prop="name"
              form-type="input"
              label="指标名称"
              placeholder="请输入指标名称"
              required
            />

            <CustomFormItem
              v-model="form.code"
              showType="dialog"
              prop="code"
              form-type="input"
              label="指标编号"
              placeholder="请输入指标编号"
              required
            />

            <CustomFormItem
              v-model="form.categoryId"
              showType="dialog"
              prop="categoryId"
              form-type="cascader"
              label="指标分类"
              placeholder="请输入指标分类"
              required
              :options="KpiInd.kpiClassifyList"
              :show-all-levels="false"
              :props="{
                value: 'id',
                label: 'name',
                children: 'children',
              }"
            />

            <CustomFormItem
              v-model="form.type"
              showType="dialog"
              prop="type"
              form-type="radio"
              label="指标性质"
              placeholder="请输入指标性质"
              required
              :options="[
                { label: '定性', value: 0 },
                { label: '定量', value: 1 },
              ]"
            />

            <CustomFormItem
              v-model="form.scoreMin"
              showType="dialog"
              prop="scoreMax"
              form-type=""
              label="分值范围"
              placeholder="请输入分值范围"
              required
            >
              <div class="flex items-center">
                <InputNumber
                  v-model="form.scoreMin"
                  style="width: 70px"
                  :min="0"
                  :max="100"
                  :controls="false"
                />
                <span class="mx-[10px] text-(--text-placeholder)">-</span>
                <InputNumber
                  v-model="form.scoreMax"
                  style="width: 70px"
                  :min="0"
                  :max="100"
                  :controls="false"
                />
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.deptIdList"
              showType="dialog"
              prop="deptIdList"
              form-type="cascader"
              label="适用范围"
              multiple
              collapse-tags
              collapse-tags-tooltip
              :show-all-levels="false"
              :max-collapse-tags="999"
              placeholder="请输入适用范围"
              required
              :options="KpiInd.deptList"
              :props="{
                value: 'id',
                label: 'deptName',
                children: 'children',
                multiple: true,
                checkStrictly: true,
              }"
            />

            <CustomFormItem
              v-model="form.description"
              showType="dialog"
              form-type=""
              label="指标说明"
              className="w-full"
            >
              <div class="w-full">
                <Input
                  v-model="form.description"
                  type="textarea"
                  :maxlength="600"
                  :autosize="{ minRows: 6, maxRows: 12 }"
                  show-word-limit
                />
              </div>
            </CustomFormItem>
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
import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
  InputNumber,
} from '@monorepo/ui'

import { getLevelDictListApi } from '@oa/api/exam'
import { saveKpiIndApi } from '@oa/api/kpiInd'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import eventbus from '@oa/utils/eventbus'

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
  name: '', // 指标名称
  code: '', // 指标编号
  categoryId: '', // 指标分类ID
  type: 0, // 指标类型 定性1 或 定量0
  scoreMin: 0, // 分值范围最小值
  scoreMax: 100, // 分值范围最大值 默认100
  deptIdList: [], // 适用范围，部门ID整型数组
  description: '', // 指标说明，描述评分或评估细则
})

const resetForm = () => {
  form.value = {
    id: '',
    name: '', // 指标名称
    code: '', // 指标编号
    categoryId: '', // 指标分类ID
    type: 0, // 指标类型 定性1 或 定量0
    scoreMin: 0, // 分值范围最小值
    scoreMax: 100, // 分值范围最大值 默认100
    deptIdList: [], // 适用范围，部门ID整型数组
    description: '', // 指标说明，描述评分或评估细则
  }
}

const rules = ref({
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入指标编号', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请输入指标分类', trigger: 'blur' }],
  type: [{ required: true, message: '请输入指标性质', trigger: 'blur' }],
  deptIdList: [{ required: true, message: '请输入适用范围', trigger: 'blur' }],
  scoreMin: [
    { required: true, message: '请输入分值输入方式', trigger: 'blur' },
  ],
  scoreMax: [{ required: true, message: '请输入分值范围', trigger: 'blur' }],
})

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

        if (form.value.categoryId && typeof form.value.categoryId == 'string') {
          query.categoryId = form.value.categoryId
        }

        if (!query.id) {
          // @ts-ignore
          delete query.id
        }

        const deptIdList = query.deptIdList
          .map((i: any) => {
            return i[i.length - 1]
          })
          .flat()
        const res = await saveKpiIndApi({
          ...query,
          // @ts-ignore
          deptIdList,
        })
        if (res.status) {
          ElMessage.success(form.value.id ? '编辑指标成功' : '新增指标成功')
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
    let ids = []

    if (data.deptIds.includes('[')) {
      ids = JSON.parse(data.deptIds)
    }

    form.value = {
      ...data,
      deptIdList: ids,
    }
    _visible.value = true
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editIndicator')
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
