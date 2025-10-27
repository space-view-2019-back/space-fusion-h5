<template>
  <div class="approval-item-container">
    <CustomFormItem
      v-if="nodeData.type != 'start'"
      showType="dialog"
      form-type=""
      prop="value"
      v-bind="$attrs"
      :label="nodeData.name"
      required
      :rules="[
        {
          required: true,
          message: `请选择${nodeData.name}`,
          trigger: ['blur', 'change'],
          validator: (_rule: any, value: any, callback: any) => {
            if (!nodeData.value) {
              callback(new Error(`请选择${nodeData.name}`))
            } else {
              callback() // 校验通过，不传参数表示成功
            }
          },
        },
      ]"
    >
      <UserSelectSearch
        v-bind="$attrs"
        :model-value="nodeData.value"
        :options="userSelectList"
        :inputFull="true"
        :disabled="disabled"
        :class="!disabled ? '!bg-(--user-select-bg)' : ''"
        :userDialogTitle="nodeData.name"
        :Base="{ userNicknameMap: userNicknameMap }"
        @update:model-value="handleUpdateModelValue"
      />
    </CustomFormItem>
  </div>

  <ApprovalItem
    v-if="nodeData && nodeData.childNode && nodeData.childNode.type"
    v-bind="$attrs"
    :nodeData="nodeData.childNode"
    :options="options"
    :disabled="disabled"
    :userMap="userMap"
    :userNicknameMap="userNicknameMap"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

import UserSelectSearch from '../UserSelect/UserSelectSearch.vue'
import ApprovalItem from './ApprovalItem.vue'
import CustomFormItem from './CustomFormItem.vue'

export interface Property {
  commonApprover: string
  userList: string[]
  actType: string
}

export interface ChildNode {
  type: string
  name: string
  nodeId: string
  prevId: string
  isDefaultName?: any
  isdefault?: any
  properties: Property
  childNode: any
  conditionNodes?: any
  value: string | string[]
  userItem: any
}

export interface ApprovalItemType {
  type: string
  name: string
  nodeId: string
  prevId?: any
  isDefaultName?: any
  isdefault?: any
  properties: Property
  childNode: ChildNode
  conditionNodes?: any
  value: string | string[]
  userItem: any
}

const props = defineProps<{
  nodeData: ApprovalItemType
  options: any[]
  disabled: boolean
  userNicknameMap: any
  userMap: { [key: string]: any }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', modelValue: any): void
  // 发送用户对象的事件
  (e: 'update:selected-users', users: any[]): void
  // 发送change事件
  (e: 'change', value: any): void
}>()

const userSelectList = computed(() => {
  return props.options

  // 判断是否是无限制发起
  // if (!props.nodeData.properties.userList.length) {
  //   return props.options
  // }

  // // 限制发起人
  // const options = props.nodeData.properties.userList.map((item: string) => {
  //   return props.userMap[item]
  // })

  // return options
})

const handleUpdateModelValue = (modelValue: any) => {
  props.nodeData.value = modelValue
  if (Array.isArray(modelValue)) {
    props.nodeData.userItem = modelValue.map((item: string) => {
      return props.userMap[item]
    })
  } else {
    props.nodeData.userItem = [props.userMap[modelValue]]
  }

  emit('update:modelValue', modelValue)
}
</script>

<style scoped lang="scss">
.approval-item-container {
  width: 100%;
  height: 100%;
}
</style>
