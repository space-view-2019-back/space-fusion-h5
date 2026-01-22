<template>
  <div class="h-full w-full" ref="container">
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
        v-model="form.time"
        showType="dialog"
        prop="time"
        form-type="datePicker"
        type="datetimerange"
        label="评估起止日期"
        required
        range-separator="至"
        start-placeholder="评估开始时间"
        end-placeholder="评估结束时间"
        value-format="YYYY-MM-DD"
        format="YYYY-MM-DD"
        date-format="YYYY-MM-DD"
        time-format="HH:mm"
        clearable
        :shortcuts="evaluateShortcuts"
        :disabled="isPush"
      />
      <CustomFormItem
        v-model="form.pushTime"
        showType="dialog"
        prop="pushTime"
        label="发布时间"
        form-type="datePicker"
        type="datetime"
        required
        :shortcuts="shortcuts"
        range-separator="至"
        start-placeholder="评估开始时间"
        end-placeholder="评估结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        clearable
        :disabled="isPush"
      />

      <CustomFormItem
        v-model="form.date"
        showType="dialog"
        form-type=""
        label="流程设定"
        required
        className="w-full"
      >
        <div>
          <vxe-table
            :data="list"
            :max-height="height - 200"
            ref="xTableRef"
            border="none"
            align="center"
            :tree-config="{
              children: 'children',
            }"
            :row-config="{ keyField: 'id', isCurrent: true, isHover: true }"
            :edit-config="{ trigger: 'click', mode: 'row' }"
            :scroll-y="{ enabled: true }"
          >
            <vxe-column type="seq" width="100" title="评价节点" tree-node />
            <vxe-column field="name" title="评价关系" align="left">
              <template #default="{ row, rowIndex }">
                <div class="flex items-center" v-auto-animate>
                  <div class="flex items-center">
                    <span>评价关系:</span>
                    <Select
                      v-model="row.nodeType"
                      class="ml-[10px] !w-[200px]"
                      size="small"
                      append-to="body"
                      :teleported="true"
                      :disabled="!rowIndex || isPush"
                    >
                      <SelectOption
                        v-for="item in assessmentProcessEnum"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                        :disabled="item.disabled"
                      />
                    </Select>
                  </div>

                  <div
                    class="ml-[20px] flex items-center"
                    v-if="row.nodeType === '3'"
                  >
                    <Button
                      size="small"
                      type="primary"
                      class="!p-[5px]"
                      @click="showLeaderSelectDialog(row)"
                      :disabled="isPush"
                    >
                      {{
                        row.assessUserId
                          ? KpiStore.userNicknameMap[row.assessUserId]
                          : '选择负责人'
                      }}
                    </Button>

                    <UserSelect
                      v-model:visible="showLeaderSelect"
                      :height="height - 40"
                      class="w-[250px]"
                      :options="KpiStore.userSelect"
                      :is-mobile="false"
                      :model-value="row.assessUserId"
                      @update:model-value="handleLeaderSelect(row, $event)"
                    />
                  </div>
                </div>
              </template>
            </vxe-column>

            <vxe-column field="weight" title="权重" align="center">
              <template #default="{ row }">
                <div class="flex items-center justify-center">
                  <InputNumber
                    v-model="row.weight"
                    size="small"
                    style="width: 100px"
                    :min="0"
                    :max="100"
                    :controls="false"
                    :disabled="isPush"
                  />
                </div>
              </template>
            </vxe-column>

            <vxe-column field="age" title="操作" width="100" align="center">
              <template #default="{ row, rowIndex }">
                <div class="flex items-center justify-center">
                  <Button
                    size="small"
                    type="danger"
                    text
                    @click="handleRemove(row)"
                    v-if="rowIndex != 0 && !isPush"
                  >
                    删除
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="mt-[10px] flex justify-between" v-if="!isPush">
            <Button size="small" @click="addProcess">新增</Button>
            <!-- <div>
              总计权重:
              <span class="text-(--tag-border-success)">0.00</span>
              %
            </div> -->
          </div>
        </div>
      </CustomFormItem>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { examPlanProcessApi } from '@oa/api/kpiInd'
import { useAppStore } from '@oa/store'
import { useKpiIndStore } from '@oa/store/modules/kpiInd'
import { useElementSize } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Form,
  InputNumber,
  Select,
  SelectOption,
  UserSelect,
} from '@monorepo/ui'

import { useAssessmentProcessList } from '../../hooks/AssessmentProcess'
import { assessmentProcessEnum } from '../../hooks/enum'

const props = defineProps<{
  baseId: string
  isPush: boolean
}>()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const AppStore = useAppStore()
const KpiStore = useKpiIndStore()

const emit = defineEmits(['submit', 'loading'])

const form = ref({
  time: [],
  pushTime: '',
})

const rules = ref({
  time: [{ required: true, message: '请选择评估起止日期', trigger: 'blur' }],
  pushTime: [{ required: true, message: '请选择发布时间', trigger: 'blur' }],
})

const addProcess = () => {
  classifyList.value.push({
    _id: classifyList.value.length + 1,
    nodeType: '',
  })
  searchEvent()
}

const currentRow = ref({
  assessUserId: '',
})
const showLeaderSelectDialog = (row: any) => {
  showLeaderSelect.value = true
  currentRow.value = row
}

const showLeaderSelect = ref(false)
const handleLeaderSelect = (row: any, value: string) => {
  currentRow.value = row
  // @ts-ignore
  currentRow.value['assessUserId'] = value
  showLeaderSelect.value = false
}

const shortcuts = [
  {
    text: '五分钟后',
    value: () => {
      const date = new Date()
      date.setMinutes(date.getMinutes() + 5)
      return date
    },
  },
  {
    text: '一小时后',
    value: () => {
      const date = new Date()
      date.setMinutes(date.getMinutes() + 60)
      return date
    },
  },

  {
    text: '一天后',
    value: () => {
      const date = new Date()
      date.setDate(date.getDate() + 1)
      return date
    },
  },
]

const evaluateShortcuts = [
  {
    text: '三天',
    value: () => {
      const date = new Date()
      const date2 = new Date()
      date2.setDate(date.getDate() + 3)
      return [date, date2]
    },
  },
  {
    text: '一周',
    value: () => {
      const date = new Date()
      const date2 = new Date()
      date2.setDate(date.getDate() + 7)
      return [date, date2]
    },
  },

  {
    text: '两周',
    value: () => {
      const date = new Date()
      const date2 = new Date()
      date2.setDate(date.getDate() + 14)
      return [date, date2]
    },
  },
]

const handleRemove = (row: any) => {
  if (row._id) {
    classifyList.value = classifyList.value.filter(
      (item) => item._id !== row._id
    )
  } else {
    classifyList.value = classifyList.value.filter((item) => item.id !== row.id)
  }
  searchEvent()
}

const formRef = ref<FormInstance>()
const handleSubmit = () => {
  if (classifyList.value.length == 1) {
    ElMessage.warning('请先添加流程')
    return
  }

  formRef.value?.validate(async (valid) => {
    if (valid) {
      emit('loading', true)
      try {
        const data = {
          examPlanId: props.baseId,
          commentStartDate: form.value.time[0],
          commentEndDate: form.value.time[1],
          pushTime: form.value.pushTime,
          examPlanDetails: classifyList.value.map((item, index) => {
            const _data = {
              id: item.id,
              sort: index + 1,
              nodeType: item.nodeType,
              weight: item.weight || 0,
            }

            if (!_data.id || String(_data.id).includes('row')) {
              delete _data.id
            }

            // if (_data.nodeType == '2') {
            //   // @ts-ignore
            //   _data.nodeCfg = '1'
            // }

            if (_data.nodeType == '3') {
              // @ts-ignore
              _data.assessUserId = item.assessUserId
            }

            return _data
          }),
        }

        // 权重任意一个不能为空 且 不为负数
        const weight = data.examPlanDetails.some((item) => {
          // 检查是否为空
          if (
            item.weight === null ||
            item.weight === undefined ||
            item.weight === ''
          ) {
            return true // 存在空值
          }

          // 检查是否为负数
          const weightNum = Number(item.weight)
          // 注意：NaN也会被视为无效，0是有效的
          if (isNaN(weightNum) || weightNum < 0) {
            return true
          }

          return false
        })

        if (weight) {
          ElMessage.warning('权重配置异常')
          return
        }
        // @ts-ignore
        if (!data.id) {
          // @ts-ignore
          delete data.id
        }
        // @ts-ignore
        const res = await examPlanProcessApi(data)
        if (res.status) {
          emit('submit', res.info)
        }
      } catch (error) {
        emit('loading', false)
      } finally {
        emit('loading', false)
      }
    }
  })
}

onMounted(() => {
  classifyList.value = [
    {
      _id: 1,
      nodeType: '0',
    },
    {
      _id: 2,
      nodeType: '1',
    },
  ]
  searchEvent()
})

const {
  classifyList,
  searchText,
  treeConfig,
  rowConfig,
  cloneEdit,
  saveAddData,
  list,
  xTableRef,
  addEvent,
  getList,
  rowDrop,
  searchEvent,
  autoFocusRef,
} = useAssessmentProcessList()

const initForm = (data: any) => {
  form.value = {
    ...data,
  }
}
const initClassifyList = (data: any) => {
  if (!data?.length) {
    return
  }
  classifyList.value = data
  searchEvent()
}

defineExpose({
  form,
  handleSubmit,
  initForm,
  initClassifyList,
})
</script>

<style scoped lang="scss"></style>
