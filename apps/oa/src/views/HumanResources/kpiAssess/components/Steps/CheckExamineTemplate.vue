<template>
  <div class="h-full w-full" ref="container">
    <Form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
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
        form-type=""
        label="考核范围"
        className="h-full !w-full"
        required
      >
        <div class="h-full w-full">
          <vxe-table
            :data="tableData"
            border="none"
            :max-height="height - 50"
            :row-config="{ keyField: '_id' }"
          >
            <vxe-column type="seq" width="70" />
            <vxe-column field="name" title="考核范围">
              <template #default="{ row }">
                <div class="flex items-center">
                  <div class="flex items-center">
                    <div
                      class="w-[50px] text-sm font-bold whitespace-nowrap text-(--text-primary)"
                    >
                      部门:
                    </div>
                    <div
                      class="ml-[10px] flex flex-wrap gap-[5px] text-sm text-(--text-primary)"
                      v-if="
                        row.range && row.range.deptId && row.range.deptId.length
                      "
                    >
                      <Tag
                        type="primary"
                        size="small"
                        class="cursor-pointer"
                        @click="handleAddExamineRange(row)"
                        v-for="(item, index) in getDeptList(row.range.deptId)"
                        :key="index"
                      >
                        {{
                          KpiIndStore.deptListMap[item[item.length - 1]]
                            ?.deptName
                        }}
                      </Tag>
                    </div>

                    <div v-else-if="!isPush">
                      <Button
                        size="small"
                        type="primary"
                        text
                        @click="handleAddExamineRange(row)"
                      >
                        新增部门
                      </Button>
                    </div>
                    <div v-else class="ml-[10px]">
                      <Button size="small" type="info" text>-</Button>
                    </div>
                  </div>

                  <div class="flex items-center">
                    <div
                      class="ml-[10px] text-sm font-bold whitespace-nowrap text-(--text-primary)"
                    >
                      成员:
                    </div>
                    <div
                      class="ml-[10px] text-sm text-(--text-primary)"
                      v-if="getUserList(row)?.length"
                    >
                      <div class="flex flex-wrap gap-[5px]">
                        <span
                          v-for="(item, index) in getUserList(row)"
                          :key="item + index"
                        >
                          <Tag
                            :key="item"
                            size="small"
                            class="mr-[5px] cursor-pointer"
                            :type="getTagUserList([item])[0]?.type"
                            @click="handleAddExamineRange(row)"
                          >
                            {{ getTagUserList([item])[0]?.name }}
                          </Tag>
                        </span>
                        <!-- <Tag
                          type="primary"
                          size="small"
                          class="mr-[5px] cursor-pointer"
                          v-if="getUserList(row).length > 2"
                          @click="handleAddExamineRange(row)"
                        >
                          +{{ getUserList(row).length - 2 }}
                        </Tag> -->
                      </div>
                    </div>
                    <div v-else-if="!isPush">
                      <Button
                        size="small"
                        type="primary"
                        text
                        @click="handleAddExamineRange(row)"
                      >
                        添加成员
                      </Button>
                    </div>
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="sex" title="考核模板" width="400">
              <template #default="{ row }">
                <!-- 下拉框 -->
                <Button
                  size="small"
                  text
                  type="primary"
                  v-if="!row.templateId"
                  @click="handleTemplateDetail(row)"
                >
                  选择模板
                </Button>
                <div v-else>
                  <Tag
                    type="primary"
                    size="small"
                    class="cursor-pointer"
                    @click="handleTemplateDetail(row)"
                  >
                    {{
                      kpiTemplateListAll.find(
                        (item) => item.id == row.templateId
                      )?.name
                    }}
                  </Tag>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="age" title="操作" width="200">
              <template #default="{ row }">
                <div class="flex items-center">
                  <Button
                    size="small"
                    type="primary"
                    text
                    v-if="row.templateId"
                    @click="showTemplateDetail(row)"
                  >
                    模板详情
                  </Button>
                  <Button
                    size="small"
                    type="danger"
                    text
                    @click="handleDelete(row)"
                    v-if="!isPush"
                  >
                    删除
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="mt-[12px]" v-if="!isPush">
            <Button size="small" @click="handleAddRowData">新增</Button>
          </div>
        </div>
      </CustomFormItem>
    </Form>

    <!-- 新增考核范围 -->
    <Dialog
      v-model:visible="examineRangeVisible"
      title="新增考核范围"
      width="50%"
      append-to-body
    >
      <Form
        ref="rangeFormRef"
        :model="rangeForm"
        :rules="rangeRules"
        label-width="100px"
        label-position="left"
        v-auto-animate
        :autoItemWidth="true"
        require-asterisk-position="left"
        class="max-h-[70vh] min-h-[30vh] overflow-y-auto pb-[50px] pl-[20px]"
      >
        <CustomFormItem
          v-model="rangeForm.department"
          form-type="cascader"
          label="部门"
          placeholder="选择部门"
          showType="dialog"
          clearable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :show-all-levels="false"
          :max-collapse-tags="999"
          :options="KpiIndStore.deptList"
          :props="{
            value: 'id',
            label: 'deptName',
            children: 'children',
            multiple: true,
            checkStrictly: true,
          }"
        />
        <CustomFormItem
          v-model="rangeForm.userList"
          form-type="userSelect"
          label="在职人员"
          placeholder="选择在职人员"
          showType="dialog"
          :isMobile="AppStore.isMobile"
          prop="userList"
          :options="KpiIndStore.userSelect"
          :userNicknameMap="KpiIndStore.userNicknameMap"
        />
      </Form>

      <template #footer>
        <span class="dialog-footer flex justify-end">
          <Button @click="examineRangeVisible = false" size="small">
            关 闭
          </Button>
          <Button @click.stop="handleSubmitRange" size="small" v-if="!isPush">
            确定
          </Button>
        </span>
      </template>
    </Dialog>

    <!-- 选择模板 -->
    <Dialog
      v-model:visible="showSelectTemplateDialog"
      title="选择模板"
      width="1200px"
      append-to-body
    >
      <div class="mt-[12px]">
        <vxe-table
          class="question-bank-container-table"
          :data="kpiTemplateList"
          height="500px"
          :scroll-y="{ enabled: true, gt: 100 }"
          align="center"
          :row-config="{ isHover: true }"
          show-overflow
          :loading="loading"
          border="none"
        >
          <vxe-column type="seq" width="80" title="序号" />
          <vxe-column field="name" title="模板名称" min-width="300" />
          <vxe-column field="createUserId" title="指标计分方式" width="300">
            <template #default="{ row }">
              <div>
                <Tag type="primary" size="small">
                  {{ getScoringMethod(row) }}
                </Tag>
              </div>
            </template>
          </vxe-column>
          <vxe-column field="categoryWeight" title="指标分类权重" width="120">
            <template #default="{ row }">
              <div>
                <Tag size="small">
                  {{ row.categoryWeight ? '是' : '否' }}
                </Tag>
              </div>
            </template>
          </vxe-column>
          <vxe-column field="conversionFactor" title="换算系数" width="120">
            <template #default="{ row }">
              <div>
                {{ row.conversionFactor || '-' }}
              </div>
            </template>
          </vxe-column>
          <vxe-column
            field="totalIndicatorWeight"
            title="总计指标权重"
            width="120"
          >
            <template #default="{ row }">
              <div>
                {{ row.totalIndicatorWeight || '-' }}
              </div>
            </template>
          </vxe-column>
          <vxe-column title="操作" width="100" fixed="right">
            <template #default="{ row }">
              <div class="btns">
                <Button
                  size="small"
                  type="primary"
                  text
                  class="!p-[5px]"
                  @click="handleSelectTemplate(row)"
                  v-if="currentRow.templateId != row.id"
                >
                  选择
                </Button>
                <Button
                  size="small"
                  type="success"
                  text
                  class="!p-[5px]"
                  v-if="currentRow.templateId == row.id"
                >
                  已选择
                </Button>
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <template #footer>
        <span class="dialog-footer flex justify-end">
          <Button @click="showSelectTemplateDialog = false" size="small">
            关 闭
          </Button>
        </span>
      </template>
    </Dialog>

    <!-- 模板详情 -->
    <Dialog
      v-model:visible="templateDetailDialogVisible"
      title="模板详情"
      width="70%"
      append-to-body
    >
      <vxe-table
        ref="xTableRef"
        show-overflow
        :height="height - 200"
        :data="classifyList"
        border="none"
        align="center"
        :tree-config="{
          children: 'children',
          showLine: true,
        }"
        :row-config="{ keyField: 'id', isCurrent: true, isHover: true }"
        :edit-config="{ trigger: 'click', mode: 'row' }"
        :scroll-y="{ enabled: true }"
        :row-style="rowStyle"
      >
        <vxe-column
          field="name"
          title="指标名称"
          align="left"
          tree-node
          width="300"
        >
          <template #default="{ row }">
            <div
              class="flex items-center text-(--text-primary)"
              v-if="row.level < 2"
            >
              <div class="font-bold" v-if="row.name">{{ row.name }}</div>
            </div>

            <div v-else>
              <div>{{ row.name }}</div>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="desc" title="指标性质" align="left" min-width="100">
          <template #default="{ row }">
            <div v-if="row.level > 1">
              <Tag type="primary" size="small">
                {{ row.type == 0 ? '定性' : '定量' }}
              </Tag>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="desc" title="分值范围" align="left" min-width="100">
          <template #default="{ row }">
            <div v-if="row.level > 1">
              {{ row.scoreMin }} - {{ row.scoreMax }}
            </div>
          </template>
        </vxe-column>

        <vxe-column
          field="description"
          title="指标说明"
          align="left"
          min-width="200"
        />

        <vxe-column
          field="weight"
          title="指标权重%"
          align="left"
          min-width="150"
        >
          <template #default="{ row }">
            <div v-if="row.level > 1">
              <InputNumber
                v-model="row.weight"
                size="small"
                style="width: 100px"
                :min="0"
                :max="100"
                :controls="false"
                :disabled="true"
              />
            </div>
          </template>
        </vxe-column>

        <vxe-column title="操作" width="400" align="left" fixed="right">
          <template #default="{ row }">
            <div class="flex items-center justify-end">
              <div class="flex items-center" v-if="row.level < 2">
                分类权重
                <InputNumber
                  v-model="row.weight"
                  size="small"
                  style="width: 70px"
                  :min="0"
                  :controls="false"
                  class="ml-[10px] text-right"
                  :disabled="true"
                />
              </div>

              <div class="ml-[20px] flex items-center" v-if="row.level < 2">
                包含的指标权重

                <Tag
                  type="primary"
                  size="small"
                  effect="plain"
                  class="ml-[10px]"
                >
                  {{ getWeight(row) }} %
                </Tag>
              </div>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { examPlanRangeApi } from '@oa/api/kpiInd'
import {
  getTemplateDetailApi,
  listIndicatorTemplatePageApi,
} from '@oa/api/kpiInd'
import { useAppStore } from '@oa/store'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import { useElementSize } from '@vueuse/core'
import type { VxeTablePropTypes } from 'vxe-table'

import {
  defineEmits,
  defineExpose,
  defineProps,
  nextTick,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Dialog,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
} from '@monorepo/ui'

import { getTagUserList } from '../../hooks'
import { scoringMethodEnum } from '../../hooks/enum'
import PerformanceTable from '../PerformanceTable.vue'

const emit = defineEmits(['submit', 'loading'])

const AppStore = useAppStore()
const KpiIndStore = useKpiIndStore()

const props = defineProps<{
  baseId: string
  isPush: boolean
}>()

const form = ref({
  name: '',
  examPlanId: 0,
  examPlanDetails: [],
})

const rangeForm = ref({
  userList: [],
  department: [],
})

const examineRangeVisible = ref(false)
const templateDetailVisible = ref(false)
const showSelectTemplateDialog = ref(false)

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const rules = ref({
  userList: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
})

const rangeRules = ref({})

const tableData = ref<any[]>([
  {
    id: 1,
    name: 'Test1',
    templateId: '',
    range: {},
  },
])

const getUserList = (row: any) => {
  if (!row.range?.assignInfo) {
    return []
  }

  return row.range.assignInfo.find((i: any) => i.user)?.dataIds || []
}

const handleTemplateDetail = (row: any) => {
  if (props.isPush) {
    return
  }

  currentRow.value = row
  showSelectTemplateDialog.value = true
  nextTick(() => {
    getKpiTemplateList('detail')
  })
}

watch([() => examineRangeVisible.value], () => {
  if (!examineRangeVisible.value) {
    rangeFormRef.value?.resetFields()
  } else {
    getKpiTemplateList()
  }
})

const handleCloseRange = () => {
  rangeFormRef.value?.resetFields()
}

const rowStyle: VxeTablePropTypes.RowStyle<any> = ({ row }) => {
  if (!row.level || row.level < 2) {
    return {
      backgroundColor: 'var(--fill-darker)',
      color: 'var(--text-primary)',
    }
  }
}

const templateDetailDialogVisible = ref(false)
const classifyList = ref<any[]>([])
const xTableRef = ref<any>()

const showTemplateDetail = async (data: any) => {
  console.log(data)
  templateDetailDialogVisible.value = true
  const res = await getTemplateDetailApi(data.templateId, true)

  if (res.status) {
    nextTick(() => {
      const _classifyList =
        res.info.records[0].indicatorTemplatesWeightVoList?.map((item: any) => {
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
        })
      classifyList.value = _classifyList

      setTimeout(() => {
        xTableRef.value?.setAllTreeExpand(true)
      }, 200)
    })
  }
}

const handleDelete = (row: any) => {
  tableData.value = tableData.value.filter((item) => item._id !== row._id)
}

const handleAddRowData = () => {
  tableData.value.push({
    _id: generateRandomId(),
    name: 'Test1',
    templateId: '',
    range: {},
  })
}

const getDeptList = (deptId: string | string[]) => {
  if (Array.isArray(deptId)) {
    if (Array.isArray(deptId[0])) {
      return deptId
    }

    return deptId.map((item) => [item])
  }

  return [[deptId]]
}

const currentRow = ref<any>({
  templateId: '',
})
const handleAddExamineRange = (row: any) => {
  console.log(row, '----1-----')

  if (row.range.assignInfo) {
    rangeForm.value.userList =
      row.range.assignInfo.find((i: any) => i.user)?.dataIds || []
    rangeForm.value.department =
      row.range.assignInfo.find((i: any) => !i.user)?.dataIds || ''
  }

  currentRow.value = row
  examineRangeVisible.value = true
}

const getWeight = (row: any) => {
  if (!row || !row.children) {
    return 0
  }

  return Number(
    row.children.reduce((acc: number, curr: any) => acc + curr.weight, 0)
  )
}

const rangeFormRef = ref<InstanceType<typeof Form>>()
const handleSubmitRange = () => {
  rangeFormRef.value?.validate((valid) => {
    if (valid) {
      // @ts-ignore
      form.value.examPlanId = props.baseId
      currentRow.value.range = {
        deptId: rangeForm.value.department,
        assignInfo: [],
      }

      if (rangeForm.value.userList.length) {
        currentRow.value.range.assignInfo.push({
          dataIds: rangeForm.value.userList,
          user: true,
        })
      }

      if (rangeForm.value.department.length) {
        currentRow.value.range.assignInfo.push({
          dataIds: rangeForm.value.department,
          user: false,
        })
      }

      if (!currentRow.value.range.assignInfo.length) {
        currentRow.value.range.assignInfo = []
        ElMessage.warning('请选择考核范围')
        return
      }
      examineRangeVisible.value = false
    }
  })
}

const kpiTemplateList = ref<any[]>([])
const kpiTemplateListAll = ref<any[]>([])

const loading = ref(false)
const getKpiTemplateList = async (type?: string) => {
  loading.value = true
  try {
    const res = await getTemplateDetailApi('', type ? false : true)
    if (res.status) {
      if (type) {
        kpiTemplateList.value = res.info.records
      }
      kpiTemplateListAll.value = res.info.records
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const getScoringMethod = (row: any) => {
  return (
    scoringMethodEnum.find((item) => item.value == row.scoringMethod)?.label ||
    '-'
  )
}

const handleSelectTemplate = (row: any) => {
  currentRow.value.templateId = row.id
  showSelectTemplateDialog.value = false
}

const handleSubmit = async () => {
  const error = tableData.value.find((item) => !item.range)
  if (error) {
    ElMessage.warning('请选择考核范围')
    return
  }

  const error2 = tableData.value.find((item) => !item.templateId)
  if (error2) {
    ElMessage.warning('请选择考核模板')
    return
  }

  emit('loading', true)
  try {
    const data = {
      examPlanId: props.baseId,
      examPlanDetails: tableData.value.map((item, index) => {
        return {
          id: item.range.id,
          assignInfo: item.range.assignInfo.map((i: any) => {
            if (i.user) {
              return i
            }

            if (i.dataIds.length) {
              const _ids = getDeptList(i.dataIds)
              return {
                ...i,
                // @ts-ignore
                dataIds: _ids.map((item: string[]) => item[item.length - 1]),
              }
            }

            return i
          }),
          indicatorTemplateId: item.templateId,
          sort: index + 1,
        }
      }),
    }

    const res = await examPlanRangeApi(data)
    if (res.status) {
      emit('submit')
    } else {
      emit('loading', false)
    }
  } catch (error) {
    console.log(error)
  } finally {
    emit('loading', false)
  }
}

const initForm = (data: any) => {
  form.value = {
    ...data,
  }
}

// 生成随机Id
const generateRandomId = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  )
}

const initRangeList = (data: any) => {
  if (!data?.length) {
    return
  }
  getKpiTemplateList()
  // 后端返回数据无直接Id, 使用随机Id
  tableData.value = data.map((item: any) => {
    return {
      ...item,
      _id: generateRandomId(),
    }
  })
}

defineExpose({
  handleSubmit,
  initForm,
  initRangeList,
  tableData,
  form,
})
</script>

<style scoped lang="scss"></style>
