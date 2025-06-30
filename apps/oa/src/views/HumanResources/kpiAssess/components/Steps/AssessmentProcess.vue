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
      />
      <CustomFormItem
        v-model="form.pushTime"
        showType="dialog"
        prop="pushTime"
        label="发布时间"
        form-type="datePicker"
        type="datetime"
        required
        range-separator="至"
        start-placeholder="评估开始时间"
        end-placeholder="评估结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        clearable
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
              <template #default="{ row }">
                <div class="flex items-center" v-auto-animate>
                  <div class="flex items-center">
                    <span>评价关系:</span>
                    <Select
                      v-model="row.nodeType"
                      class="ml-[10px] !w-[200px]"
                      size="small"
                      append-to="body"
                      :teleported="true"
                    >
                      <SelectOption
                        v-for="item in [
                          { label: '员工自评', value: '0' },
                          { label: '上级评价', value: '1' },
                          { label: '部门负责人', value: '2' },
                        ]"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </Select>
                  </div>

                  <div
                    class="ml-[20px] flex items-center"
                    v-if="row.nodeType === '2'"
                  >
                    <span>指定:</span>
                    <Select
                      v-model="row.nodeType"
                      class="ml-[10px] !w-[200px]"
                      size="small"
                      append-to="body"
                      :teleported="true"
                    >
                      <SelectOption
                        v-for="item in [
                          { label: '直接部门负责人', value: '2' },
                        ]"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </Select>
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="age" title="操作" width="100" align="center">
              <template #default="{ row }">
                <div class="flex items-center justify-center">
                  <Button
                    size="small"
                    type="danger"
                    text
                    @click="handleRemove(row)"
                  >
                    删除
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="mt-[10px] flex justify-between">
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
import { useElementSize } from '@vueuse/core'

import { defineEmits, defineExpose, defineProps, onMounted, ref } from 'vue'

import type { FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
  Radio,
  Select,
  SelectOption,
  TimePicker,
} from '@monorepo/ui'

import { examPlanProcessApi } from '@/api/kpiInd'
import { useAppStore } from '@/store'

import { useAssessmentProcessList } from '../../hooks/AssessmentProcess'

const props = defineProps<{
  baseId: string
}>()

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const AppStore = useAppStore()

const emit = defineEmits(['submit', 'loading'])

const form = ref({
  time: [],
  pushTime: '',
})

const rules = ref({
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  desc: [{ required: true, message: '请输入指标描述', trigger: 'blur' }],
  code: [{ required: true, message: '请输入指标编号', trigger: 'blur' }],
  category: [{ required: true, message: '请输入指标分类', trigger: 'blur' }],
})

const addProcess = () => {
  classifyList.value.push({
    _id: classifyList.value.length + 1,
    nodeType: '',
  })
  searchEvent()
}

const handleRemove = (row: any) => {
  classifyList.value = classifyList.value.filter((item) => item._id !== row._id)
  searchEvent()
}

const formRef = ref<FormInstance>()
const handleSubmit = () => {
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
              sort: index,
              nodeType: item.nodeType,
            }

            if (!_data.id || String(_data.id).includes('row')) {
              delete _data.id
            }

            if (_data.nodeType == '2') {
              // @ts-ignore
              _data.nodeCfg = '1'
            }

            return _data
          }),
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
  ]
  searchEvent()
  rowDrop()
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
