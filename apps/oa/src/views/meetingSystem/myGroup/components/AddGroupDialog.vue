<template>
  <Dialog
    v-model:visible="_visible"
    :title="form.id ? '编辑群组' : '添加群组'"
    :width="appStore.isMobile ? '90%' : '40%'"
    :fullscreen="appStore.isMobile"
    destroy-on-close
  >
    <Form
      :model="form"
      :rules="rules"
      label-width="100px"
      class="pb-[30px]"
      ref="innerFormRef"
      label-position="left"
      :autoItemWidth="true"
    >
      <CustomFormItem
        v-model="form.groupName"
        label="群组名称"
        showType="dialog"
        prop="groupName"
        label-position="top"
        form-type="input"
        :inputFullWidth="true"
        placeholder="请输入群组名称"
      />

      <CustomFormItem
        v-model="form.viewType"
        label="查看类型"
        showType="dialog"
        prop="viewType"
        label-position="top"
        form-type="select"
        :inputFullWidth="true"
        :options="viewTypeOptions"
        placeholder="请选择查看类型"
      />

      <CustomFormItem
        v-model="form.groupUserIdList"
        label="群组成员"
        showType="dialog"
        prop="groupUserIdList"
        label-position="top"
        form-type="userSelectSearch"
        :inputFullWidth="true"
        :is-mobile="appStore.isMobile"
        :options="meetingSystemStore.userSelect"
        :user-nickname-map="meetingSystemStore.userNicknameMap"
        placeholder="请选择群组成员"
      />
    </Form>

    <template #footer>
      <Button @click="_visible = false" size="small">取消</Button>
      <Button type="primary" @click="emit('submit')" size="small">确定</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ViewTypeEnum } from '@oa/api/space-cloud-office-platform/meetingRoom'
import { useAppStore, useMeetingSystemStore } from '@oa/store'

import { ref, watch } from 'vue'

import type { FormInstance } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
} from '@monorepo/ui'

const appStore = useAppStore()
const meetingSystemStore = useMeetingSystemStore()

const viewTypeOptions = [
  { label: '个人', value: ViewTypeEnum.PRIVATE },
  { label: '所有人', value: ViewTypeEnum.PUBLIC },
]

const props = defineProps<{
  visible: boolean
  form: {
    id: string
    groupName: string
    viewType: ViewTypeEnum
    groupUserIdList: string[]
  }
  rules: any
  formRef?: FormInstance
}>()

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'submit'): void
}>()

const _visible = ref(props.visible)

watch(
  () => props.visible,
  (val) => {
    _visible.value = val
  }
)

watch(
  () => _visible.value,
  (val) => {
    emit('update:visible', val)
  }
)

const innerFormRef = ref<FormInstance>()
</script>