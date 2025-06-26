<template>
  <div class="h-full w-full">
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
        label="计划名称"
        placeholder="请输入计划名称"
        required
      />
      <CustomFormItem
        v-model="form.date"
        showType="dialog"
        prop="date"
        form-type="datePicker"
        label="考核期"
        required
      />

      <CustomFormItem
        v-model="form.date"
        showType="dialog"
        prop="date"
        form-type="radio"
        label="精确位数"
        required
        :options="[
          { label: '0', value: '0' },
          { label: '0.1', value: '0.1' },
          { label: '0.01', value: '0.01' },
          { label: '0.001', value: '0.001' },
        ]"
      />

      <CustomFormItem
        v-model="form.applicableScope"
        showType="dialog"
        prop="applicableScope"
        form-type="select"
        label="进位规则"
        placeholder="请输入进位规则"
        required
        :options="[
          { label: '四舍五入', value: '四舍五入' },
          { label: '向上取整', value: '向上取整' },
          { label: '向下取整', value: '向下取整' },
        ]"
      />

      <CustomFormItem
        v-model="form.planManager"
        form-type="userSelect"
        label="计划负责人"
        placeholder="请选择"
        required
        showType="dialog"
        :isMobile="AppStore.isMobile"
        prop="viewerIdList"
        :options="[]"
        :userNicknameMap="{}"
      />
    </Form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import {
  BaseDialog,
  Button,
  Checkbox,
  CustomFormItem,
  Form,
  Input,
} from '@monorepo/ui'

import { useAppStore } from '@/store'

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
</script>

<style scoped lang="scss"></style>
