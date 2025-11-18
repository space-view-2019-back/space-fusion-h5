<template>
  <div class="drawer-content">
    <Form ref="formRef" :model="form" label-width="140px" label-position="left">
      <CustomFormItem
        v-if="!form.assignAll"
        form-type=""
        label="谁可以提交"
        prop="userList"
        showType="dialog"
        :input-full-width="true"
        :disabled="lowCode.processDefinition?.published"
        v-model="form.userList"
      >
        <div class="user-select-container">
          <div v-if="Array.isArray(form.userList)">
            <div v-if="form.userList?.length" class="user-tags-container">
              <Tag effect="dark" v-for="item in form.userList" :key="item">
                {{ lowCode.userNicknameMap[item] }}
              </Tag>
            </div>
            <div v-else>
              <Tag class="cursor-pointer" effect="plain">公司所有人</Tag>
            </div>
          </div>

          <UserSelect
            ref="userSelectRef"
            v-model:visible="userSelectVisible"
            v-model:model-value="form.userList"
            :options="lowCode.userSelect"
            :isMobile="false"
            :disabled="true"
          />
        </div>
      </CustomFormItem>

      <FormItem label="表单操作权限" />
      <div class="control-permission-container">
        <!-- 头部 -->
        <div class="control-permission-container-header">
          <div>表单字段</div>
          <div>
            <Radio
              label="可编辑"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.EDITABLE"
              @change="setAllPermission"
              :disabled="lowCode.processDefinition?.published"
            />
          </div>
          <div>
            <Radio
              label="只读"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.READONLY"
              @change="setAllPermission"
              :disabled="lowCode.processDefinition?.published"
            />
          </div>
          <div>
            <Radio
              label="隐藏"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.HIDDEN"
              @change="setAllPermission"
              :disabled="lowCode.processDefinition?.published"
            />
          </div>
        </div>

        <!-- 内容 -->
        <div class="control-permission-container-content">
          <div
            class="control-permission-container-content-item"
            v-for="item in form.formEditPermPropertiesList"
            :key="item.fieldName"
          >
            <div>{{ item.label }}</div>
            <div>
              <Radio
                label=" "
                v-model="item.type"
                :value="FormOperationPermissionEnum.EDITABLE"
                :disabled="lowCode.processDefinition?.published"
              />
            </div>
            <div>
              <Radio
                label=" "
                v-model="item.type"
                :value="FormOperationPermissionEnum.READONLY"
                :disabled="lowCode.processDefinition?.published"
              />
            </div>
            <div>
              <Radio
                label=" "
                v-model="item.type"
                :value="FormOperationPermissionEnum.HIDDEN"
                :disabled="lowCode.processDefinition?.published"
              />
            </div>
          </div>
        </div>
      </div>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { PropType, ref, watch } from 'vue'

import {
  CustomFormItem,
  Form,
  FormItem,
  Radio,
  Tag,
  UserSelect,
} from '@monorepo/ui'

import { useLowCode } from '../../../store'
import { FormOperationPermissionEnum } from '../config'
import { useAllControlConfigs } from '../hooks'

const lowCode = useLowCode()
const allPermission = ref<any>(FormOperationPermissionEnum.EDITABLE)
const { allControlConfigs, contrastData } = useAllControlConfigs()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  userList: [],
  formEditPermPropertiesList: [],
})

const userSelectVisible = ref(false)
const formRef = ref<any>()

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value.userList = cloneDeep(newValue.userList)
  form.value.formEditPermPropertiesList = contrastData(props.nodeDetails)

  console.log(
    'form.value.formEditPermPropertiesList',
    form.value.formEditPermPropertiesList
  )
}

const setAllPermission = (value: any) => {
  allPermission.value = value
  form.value.formEditPermPropertiesList.forEach((item: any) => {
    item.type = value
  })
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
  props.nodeDetails.formEditPermPropertiesList = cloneDeep(
    form.value.formEditPermPropertiesList
  )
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

  .control-permission-container {
    height: 60vh;
    width: 100%;
    border: 1px solid var(--border-dark);

    overflow-y: auto;
    overflow-x: hidden;

    scrollbar-width: thin;
    scrollbar-color: var(--fill-darker) var(--fill-light);

    &::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light) !important;
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--border-dark) 100%
      ) !important;
      border-radius: 4px;
      transition: background 0.3s ease;

      &:hover {
        background: linear-gradient(
          135deg,
          var(--text-regular) 0%,
          var(--fill-darker) 100%
        ) !important;
      }
    }

    .control-permission-container-header {
      display: flex;
      height: 40px;
      background-color: var(--fill-light);
      div {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
      }
    }

    .control-permission-container-content-item {
      display: flex;
      height: 40px;
      &:hover {
        background-color: var(--fill-light);
      }
      div {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
      }
    }
  }
}
.user-select-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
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
