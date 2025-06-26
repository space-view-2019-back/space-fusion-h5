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
        v-model="form.name"
        showType="dialog"
        prop="time"
        form-type="datePicker"
        type="datetimerange"
        label="评估起止日期"
        required
        range-separator="至"
        start-placeholder="评估开始时间"
        end-placeholder="评估结束时间"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        date-format="YYYY-MM-DD"
        time-format="HH:mm"
        clearable
      />
      <CustomFormItem
        v-model="form.date"
        showType="dialog"
        prop="date"
        type="datetime"
        form-type="datePicker"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        date-format="YYYY-MM-DD"
        time-format="HH:mm"
        label="发布时间"
        required
      />

      <CustomFormItem
        v-model="form.date"
        showType="dialog"
        prop="date"
        form-type=""
        label="流程设定"
        required
        className="w-full"
      >
        <div>
          <vxe-table :data="tableData" :max-height="height - 200">
            <vxe-column type="seq" width="100" title="评价节点" />
            <vxe-column field="name" title="评价关系">
              <template #default="{ row }">
                <div class="flex items-center" v-auto-animate>
                  <div class="flex items-center">
                    <span>评价关系:</span>
                    <Select
                      v-model="row.relation"
                      class="ml-[10px] !w-[200px]"
                      size="small"
                      :options="[
                        { label: '员工自评', value: '员工自评' },
                        { label: '部门负责人', value: '部门负责人' },
                      ]"
                    />
                  </div>

                  <div
                    class="flex items-center"
                    v-if="row.relation === '部门负责人'"
                  >
                    <span>指定:</span>
                    <Select
                      v-model="row.name"
                      class="!w-[200px]"
                      size="small"
                      :options="[
                        { label: '员工自评', value: '员工自评' },
                        { label: '上级评价', value: '上级评价' },
                        { label: '部门负责人', value: '部门负责人' },
                      ]"
                    />
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="weight" title="权重(%)">
              <template #default="{ row }">
                <div class="flex items-center">
                  <Input v-model="row.weight" class="!w-[50px]" size="small" />
                </div>
              </template>
            </vxe-column>
            <vxe-column field="age" title="操作" width="100" align="center">
              <template #default>
                <div class="flex items-center justify-center">
                  <Button size="small" type="danger" text>删除</Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="mt-[10px] flex justify-between">
            <Button size="small" @click="addProcess">新增</Button>
            <div>
              总计权重:
              <span class="text-(--tag-border-success)">0.00</span>
              %
            </div>
          </div>
        </div>
      </CustomFormItem>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { ref } from 'vue'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
  Radio,
  Select,
} from '@monorepo/ui'

import { useAppStore } from '@/store'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const AppStore = useAppStore()

const form = ref({
  name: '',
  date: [],
  desc: '',
  code: '',
  category: '',
  nature: '',
  inputType: '',
  scoreRange: '',
  applicableScope: '',
  indicatorDescription: '',
  noLimit: false,
  planManager: '',
})

const rules = ref({
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  desc: [{ required: true, message: '请输入指标描述', trigger: 'blur' }],
  code: [{ required: true, message: '请输入指标编号', trigger: 'blur' }],
  category: [{ required: true, message: '请输入指标分类', trigger: 'blur' }],
})

interface RowVO {
  id: number
  name: string
  role: string
  sex: string
  age: number
  address: string
}

const tableData = ref<RowVO[]>([
  {
    id: 10001,
    name: 'Test1',
    role: 'Develop',
    sex: 'Man',
    age: 28,
    address: 'test abc',
  },
  {
    id: 10002,
    name: 'Test2',
    role: 'Test',
    sex: 'Women',
    age: 22,
    address: 'Guangzhou',
  },
  {
    id: 10003,
    name: 'Test3',
    role: 'PM',
    sex: 'Man',
    age: 32,
    address: 'Shanghai',
  },
  {
    id: 10004,
    name: 'Test4',
    role: 'Designer',
    sex: 'Women',
    age: 24,
    address: 'Shanghai',
  },
])

const addProcess = () => {
  tableData.value.push({
    id: 10004,
    name: 'Test4',
    role: 'Designer',
    sex: 'Women',
    age: 24,
    address: 'Shanghai',
  })
}
</script>

<style scoped lang="scss"></style>
