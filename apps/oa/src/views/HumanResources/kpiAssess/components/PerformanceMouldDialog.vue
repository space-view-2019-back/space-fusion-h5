<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :close-on-press-escape="false"
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ form.id ? '编辑绩效模版' : '新增绩效模版' }}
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
              label="模版名称"
              placeholder="请输入模版名称"
              required
            />

            <CustomFormItem
              v-model="form.indicatorWeightMustBe100"
              showType="dialog"
              prop="indicatorWeightMustBe100"
              form-type=""
              label="指标权重设置"
              placeholder="请输入指标编号"
              required
            >
              <div class="flex items-center" v-auto-animate>
                <Switch v-model="form.indicatorWeight" />
                <Checkbox
                  v-if="form.indicatorWeight"
                  v-model="form.indicatorWeightMustBe100"
                  label="指标权重之和为100%"
                  class="ml-[10px]"
                />
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.categoryWeightMustBe100"
              showType="dialog"
              prop="categoryWeightMustBe100"
              form-type=""
              label="指标分类权重设置"
              required
            >
              <div class="flex items-center" v-auto-animate>
                <Switch v-model="form.categoryWeight" />
                <Checkbox
                  v-if="form.categoryWeight"
                  v-model="form.categoryWeightMustBe100"
                  label="所有分类权重之和为100%"
                  class="ml-[10px]"
                />
                <Checkbox
                  v-if="form.categoryWeight"
                  v-model="form.perCategoryWeightMustBe100"
                  label="每个分类下的指标权重之和为100%"
                  class="ml-[10px]"
                />
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.conversionFactor"
              showType="dialog"
              prop="conversionFactor"
              form-type=""
              :isMobile="App.isMobile"
              label="使用换算系数"
              required
            >
              <div class="flex items-center" v-auto-animate>
                <Switch v-model="form._conversionFactor" />
                <Input
                  v-if="form._conversionFactor"
                  v-model="form.conversionFactor"
                  class="ml-[10px] w-[100px]"
                  placeholder="0 -  100"
                />
              </div>
            </CustomFormItem>

            <CustomFormItem
              v-model="form.scoringMethod"
              showType="dialog"
              prop="scoringMethod"
              form-type="select"
              :isMobile="App.isMobile"
              label="计分方式"
              required
              :options="scoringMethodOptions"
            />
          </Form>
        </div>

        <div class="mt-[12px]">
          <PerformanceTable
            :height="height"
            :form="form"
            ref="performanceTableRef"
          />
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { VxeTable, VxeTableInstance } from 'vxe-table'
import type { VxeTablePropTypes } from 'vxe-table'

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

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
  Switch,
} from '@monorepo/ui'

import { getLevelDictListApi } from '@/api/exam'
import { saveTemplateApi } from '@/api/kpiInd'
import { listIndicatorTemplatePageApi } from '@/api/kpiInd'
import { useAppStore } from '@/store/modules/app'
import { useKpiIndStore } from '@/store/modules/kpiInd'
import eventbus from '@/utils/eventbus'

import PerformanceTable from './PerformanceTable.vue'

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

const App = useAppStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
  if (!props.visible) {
    resetForm()
  }
})

const form = ref({
  id: '',
  name: '',
  indicatorWeight: false, // 是否显示指标权重设置
  indicatorWeightMustBe100: false,
  categoryWeight: false, // 是否显示指标分类权重设置
  categoryWeightMustBe100: false, // 是否显示所有分类权重之和为100%
  perCategoryWeightMustBe100: false, // 是否显示每个分类下的指标权重之和为100%
  conversionFactor: '', // 换算系数
  _conversionFactor: false,
  scoringMethod: '0',
  weightList: [],
})

const scoringMethodOptions = computed(() => {
  if (!form.value.indicatorWeight && !form.value.categoryWeight) {
    return [
      {
        label: '0: Sum(指标分数)，默认方式，不显示权重设置',
        value: '0',
      },
    ]
  }

  if (form.value.indicatorWeight && !form.value.categoryWeight) {
    return [
      {
        label: '0: Sum(指标分数)，默认方式，不显示权重设置',
        value: '0',
      },
      {
        label: 'Sum(指标分数 * 指标权重)，显示指标权重设置',
        value: '1',
      },
    ]
  }

  if (!form.value.indicatorWeight && form.value.categoryWeight) {
    return [
      {
        label: '0: Sum(指标分数)，默认方式，不显示权重设置',
        value: '0',
      },
      {
        label: 'Sum(指标分数 * 指标所在分类权重)，显示分类权重设置',
        value: '2',
      },
    ]
  }

  if (form.value.indicatorWeight && form.value.categoryWeight) {
    return [
      {
        label: '0: Sum(指标分数)，默认方式，不显示权重设置',
        value: '0',
      },
      {
        label: 'Sum(指标分数 * 指标权重)，显示指标权重设置',
        value: '1',
      },
      {
        label: 'Sum(指标分数 * 指标所在分类权重)，显示分类权重设置',
        value: '2',
      },
      {
        label: 'Sum(指标分数 * 指标权重 * 指标所在分类权重)，显示分类权重设置',
        value: '3',
      },
    ]
  }

  return [
    {
      label: '0: Sum(指标分数)，默认方式，不显示权重设置',
      value: '0',
    },
  ]
})

const rules = ref({
  name: [{ required: true, message: '请输入模版名称', trigger: 'blur' }],
  indicatorWeight: [
    { required: true, message: '请选择指标权重设置', trigger: 'blur' },
  ],
  categoryWeight: [
    { required: true, message: '请选择指标分类权重设置', trigger: 'blur' },
  ],
  conversionFactor: [
    { required: true, message: '请选择使用换算系数', trigger: 'blur' },
  ],
  scoringMethod: [
    { required: true, message: '请选择计分方式', trigger: 'blur' },
  ],
  indicatorWeightMustBe100: [
    { required: true, message: '请选择指标权重之和为100%', trigger: 'blur' },
  ],
  categoryWeightMustBe100: [
    {
      required: true,
      message: '请选择所有分类权重之和为100%',
      trigger: 'blur',
    },
  ],
  perCategoryWeightMustBe100: [
    {
      required: true,
      message: '请选择每个分类下的指标权重之和为100%',
      trigger: 'blur',
    },
  ],
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const rowStyle: VxeTablePropTypes.RowStyle<any> = ({ rowIndex }) => {
  if ([0, 3, 5].includes(rowIndex)) {
    return {
      backgroundColor: 'var(--fill-darker)',
      color: 'var(--text-primary)',
    }
  }
}

const getWeight = (row: any) => {
  if (!row.children && Array.isArray(row)) {
    return Number(
      row.reduce((acc: number, curr: any) => {
        if (curr.delFlag == 1) {
          return 0
        }
        return acc + curr.weight
      }, 0)
    )
  }
  return Number(
    row.children.reduce((acc: number, curr: any) => {
      if (curr.delFlag == 1) {
        return 0
      }
      return acc + curr.weight
    }, 0)
  )
}
const performanceTableRef = ref<any>()
const handleConfirm = async () => {
  const errorList: string[] = []

  if (form.value.categoryWeightMustBe100) {
    const weight = getWeight(performanceTableRef.value.classifyList)
    if (weight !== 100) {
      errorList.push('所有分类权重之和不为100%')
    }
  }

  // 所有分类指标权重之和为100%
  if (form.value.indicatorWeightMustBe100) {
    let totalWeight = 0
    performanceTableRef.value.classifyList.forEach((item: any) => {
      totalWeight += getWeight(item)
    })
    if (totalWeight != 100) {
      errorList.push('指标权重之和不为100%')
    }
  }

  console.log(
    performanceTableRef.value.classifyList,
    'performanceTableRef.value.classifyList'
  )

  // 单个分类指标权重之和为100%
  const weightList = performanceTableRef.value.classifyList.map((item: any) => {
    const weight = getWeight(item)
    if (form.value.perCategoryWeightMustBe100) {
      if (weight !== 100) {
        errorList.push(`【${item.name}】分类下的指标权重之和不为100%`)
      }
    }

    const _item = {
      id: item.id,
      refId: item.refId || item.id,
      weight: item.weight,
      delFlag: item.delFlag || 0,
      detailList: item.children.map((child: any) => {
        const _child = {
          id: child.id,
          refId: child.refId || child.id,
          weight: child.weight,
          delFlag: child.delFlag || 0,
        }

        if (!_child.id) {
          // @ts-ignore
          delete _child.id
        }

        return _child
      }),
    }

    if (!_item.id) {
      // @ts-ignore
      delete _item.id
    }

    return _item
  })

  if (errorList.length > 0) {
    ElMessage.warning(errorList[0])
    return
  }

  const data = {
    ...form.value,
    weightList,
    userId: 0,
  }

  if (!form.value.id) {
    // @ts-ignore
    delete data.id
  }

  const res = await saveTemplateApi(data)
  if (res.code === 200) {
    ElMessage.success('新增模版成功')
    resetForm()
    emit('refresh')
    _visible.value = false
  }
}

const resetForm = () => {
  form.value = {
    id: '',
    name: '',
    indicatorWeight: false, // 是否显示指标权重设置
    indicatorWeightMustBe100: false,
    categoryWeight: false, // 是否显示指标分类权重设置
    categoryWeightMustBe100: false, // 是否显示所有分类权重之和为100%
    perCategoryWeightMustBe100: false, // 是否显示每个分类下的指标权重之和为100%
    conversionFactor: '',
    _conversionFactor: false,
    scoringMethod: '0',
    weightList: [],
  }

  if (performanceTableRef.value) {
    performanceTableRef.value.setClassifyList([])
  }
}

const setSyncData = (data: any) => {
  const _data = {
    ...data,
    _conversionFactor: data.conversionFactor ? true : false,
    scoringMethod: String(data.scoringMethod),
  }
  form.value = _data

  _visible.value = true

  nextTick(() => {
    if (performanceTableRef.value) {
      const _classifyList = data.indicatorTemplatesWeightVoList?.map(
        (item: any) => {
          return {
            ...item,
            level: 1,
            weight: item.weightValue,
            children: item.indicatorTemplatesWeightVoList.map((child: any) => {
              return {
                ...child,
                level: 2,
                weight: child.weightValue,
              }
            }),
          }
        }
      )
      console.log(_classifyList, '_classifyList---')

      performanceTableRef.value.setClassifyList(_classifyList)
    }
  })
}

const __data = ref<any>({})
onMounted(() => {
  eventbus.$on('editPerformance', (data: any) => {
    setSyncData(data)
  })
})
onBeforeUnmount(() => {
  eventbus.$off('editPerformance')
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
    background-color: var(--icon-regular) !important;
    .vxe-cell--title {
      color: var(--fill-dark) !important;
    }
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
