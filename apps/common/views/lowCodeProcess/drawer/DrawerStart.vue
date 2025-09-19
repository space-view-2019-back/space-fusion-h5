<template>
  <div class="drawer-content">
    <Form ref="formRef" :model="form" label-width="140px" label-position="left">
      <CustomFormItem
        v-if="!form.assignAll"
        form-type=""
        label="谁可以提交"
        prop="userList"
        showType="dialog"
        v-model="form.userList"
      >
        <div class="user-select-container">
          <div v-if="Array.isArray(form.userList)">
            <div
              v-if="form.userList?.length"
              @click="userSelectVisible = true"
              class="user-tags-container"
            >
              <Tag effect="dark" v-for="item in form.userList" :key="item">
                {{ lowCode.userNicknameMap[item] }}
              </Tag>
            </div>
            <div v-else>
              <Tag
                class="cursor-pointer"
                @click="userSelectVisible = true"
                effect="plain"
              >
                公司所有人
              </Tag>
            </div>
          </div>

          <UserSelect
            ref="userSelectRef"
            v-model:visible="userSelectVisible"
            v-model:model-value="form.userList"
            :options="lowCode.userSelect"
            :isMobile="false"
            :showDepartment="true"
          />
        </div>
      </CustomFormItem>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { PropType, ref, watch } from 'vue'

import {
  CustomFormItem,
  Form,
  Tag,
  UserSelect,
} from '../../../../../packages/ui'
import { useLowCode } from '../../../store'

const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  userList: [],
})

const userSelectVisible = ref(false)
const formRef = ref<any>()

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value.userList = cloneDeep(newValue.userList)
}

watch(
  () => props.nodeDetails,
  (newValue) => {
    initForm(newValue.properties)
  },
  { deep: true, immediate: true }
)

const saveNode = () => {
  props.nodeDetails.properties.userList = form.value.userList
}

defineExpose({
  saveNode,
})
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;
}
.user-select-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  .user-tags-container {
    display: flex;
    cursor: pointer;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }
}
</style>
