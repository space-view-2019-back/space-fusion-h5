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
        placeholder="请输入计划名称"
        className="h-full !w-full"
        required
      >
        <div class="h-full w-full">
          <vxe-table :data="tableData" border="none" :max-height="height - 50">
            <vxe-column type="seq" width="70" />
            <vxe-column field="name" title="考核范围">
              <template #default="{ row }">
                <div class="flex items-center">
                  <div class="text-sm font-bold text-(--text-primary)">
                    部门:
                  </div>
                  <div class="ml-[10px] text-sm text-(--text-primary)">
                    xxxxx 部门
                  </div>
                  <div class="ml-[10px] text-sm text-(--text-primary)">
                    <Button
                      size="small"
                      type="text"
                      @click="handleEditExamineRange(row)"
                    >
                      编辑
                    </Button>
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="sex" title="考核模板">
              <template #default="{ row }">
                <!-- 下拉框 -->
                <Select
                  v-model="row.templateId"
                  class="!w-[200px]"
                  size="small"
                  :options="[
                    { label: '模板1', value: '模板1' },
                    { label: '模板2', value: '模板2' },
                  ]"
                />
              </template>
            </vxe-column>
            <vxe-column field="age" title="操作">
              <template #default="{ row }">
                <div class="flex items-center">
                  <Button
                    size="small"
                    type="text"
                    @click="handleTemplateDetail(row)"
                  >
                    模板详情
                  </Button>
                  <Button size="small" type="danger" text>删除</Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>

          <div class="mt-[12px]">
            <Button>新增</Button>
          </div>
        </div>
      </CustomFormItem>
    </Form>

    <Dialog
      v-model:visible="examineRangeVisible"
      title="新增考核范围"
      width="500px"
      append-to-body
    >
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
          v-model="form.userList"
          form-type="userSelect"
          label="在职人员"
          placeholder="请选择"
          required
          showType="dialog"
          :isMobile="AppStore.isMobile"
          prop="viewerIdList"
          :options="[]"
          :userNicknameMap="{}"
        />

        <CustomFormItem
          v-model="form.department"
          form-type="select"
          label="部门"
          placeholder="请选择"
          required
          showType="dialog"
          :options="[
            { label: '部门1', value: '部门1' },
            { label: '部门2', value: '部门2' },
          ]"
        />
      </Form>
    </Dialog>

    <Dialog
      v-model:visible="templateDetailVisible"
      title="模板详情"
      width="1200px"
      append-to-body
    >
      <PerformanceTable
        :tableData="tableData"
        :height="800"
        type="templateInfo"
      />

      <template #footer>
        <span class="dialog-footer flex justify-end">
          <Button @click="templateDetailVisible = false" size="small">
            关 闭
          </Button>
        </span>
      </template>
    </Dialog>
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
  Dialog,
  Form,
  Input,
  Select,
} from '@monorepo/ui'

import { useAppStore } from '@/store'

import PerformanceTable from '../PerformanceTable.vue'

const AppStore = useAppStore()

const form = ref({
  name: '',
  userList: [],
  department: '',
})

const examineRangeVisible = ref(false)
const templateDetailVisible = ref(false)

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const rules = ref({
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
})

const tableData = ref<any[]>([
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

const handleEditExamineRange = (row: any) => {
  console.log(row)
  examineRangeVisible.value = true
}

const handleTemplateDetail = (row: any) => {
  console.log(row)
  templateDetailVisible.value = true
}
</script>

<style scoped lang="scss"></style>
