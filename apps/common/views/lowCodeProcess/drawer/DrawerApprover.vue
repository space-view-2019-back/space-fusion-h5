<template>
  <div class="drawer-content">
    <Form
      :model="form"
      label-width="160px"
      label-position="left"
      v-auto-animate
    >
      <FormItem label="名称">
        <Input
          v-model="form.name"
          :disabled="lowCode.processDefinition?.published"
        />
      </FormItem>

      <FormItem
        label="审批类型"
        label-position="left"
        class="drawer-content-item"
      >
        <div>
          <div>
            <RadioGroup
              v-model="form.approvalType"
              :disabled="lowCode.processDefinition?.published"
            >
              <Radio label="人工" :value="ApprovalTypeEnum.MANUAL" />
              <Radio
                label="自动通过"
                :disabled="true"
                :value="ApprovalTypeEnum.AUTO_AGREE"
              />
              <Radio
                label="自动拒绝"
                :disabled="true"
                :value="ApprovalTypeEnum.AUTO_REFUSE"
              />
            </RadioGroup>
          </div>
        </div>
      </FormItem>

      <FormItem
        label="请选择该节点的审批人"
        v-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.approvalSettingType === ApprovalSettingTypeEnum.MANUAL
        "
        class="drawer-content-item"
        label-position="left"
      >
        <RadioGroup
          v-model="form.commonApprover"
          :disabled="lowCode.processDefinition?.published"
        >
          <Radio label="指定成员" value="specifiedMember" />
          <Radio label="发起人自己" value="self" />
          <Radio label="角色" value="role" />
        </RadioGroup>
      </FormItem>

      <CustomFormItem
        v-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'specifiedMember' &&
          form.approvalSettingType === ApprovalSettingTypeEnum.MANUAL
        "
        v-model="form.userList"
        showType="dialog"
        form-type="userSelect"
        class="drawer-content-item"
        label="指定成员"
        placeholder="请选择人"
        :input-full-width="true"
        :options="lowCode.userSelect"
        :userNicknameMap="lowCode.userNicknameMap"
        :disabled="lowCode.processDefinition?.published"
      />

      <FormItem v-else-if="form.commonApprover === 'self'" label="发起人自己">
        <span style="color: var(--text-placeholder)">
          发起人自己将作为审批人处理审批单
        </span>
      </FormItem>

      <CustomFormItem
        v-else-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'role' &&
          form.approvalSettingType === ApprovalSettingTypeEnum.MANUAL
        "
        v-model="form.roleList"
        showType="dialog"
        form-type="userSelect"
        label="角色选择"
        class="drawer-content-item"
        placeholder="请选择角色"
        :options="lowCode.roleTreeList"
        :userNicknameMap="lowCode.roleNicknameMap"
        :input-full-width="true"
      />

      <FormItem
        label="审批类型"
        class="drawer-content-item drawer-content-item-radio"
        v-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'specifiedMember' &&
          form.userList.length > 1
        "
      >
        <RadioGroup
          v-model="form.actType"
          :disabled="lowCode.processDefinition?.published"
          class="approver-container-item-radio"
        >
          <Radio
            label="依次审批（按顺序同意或拒绝）"
            :value="ActTypeEnum.DEFAULT"
          />
          <Radio
            label="会签（需要所有审批人都同意才可通过）"
            :value="ActTypeEnum.AND"
          />
          <Radio
            label="或签（其中一名审批人同意或拒绝即可）"
            :value="ActTypeEnum.OR"
          />
        </RadioGroup>
      </FormItem>

      <!-- 当前节点控件权限 -->
      <div class="control-permission-container">
        <!-- 头部 -->

        <div class="control-permission-container-title">当前节点控件权限</div>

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
  Input,
  Radio,
  RadioGroup,
} from '@monorepo/ui'

import {
  ActTypeEnum,
  ApprovalTypeEnum,
} from '../../../api/code-wave-process/process'
import { useLowCode } from '../../../store'
import { ApprovalSettingTypeEnum, FormOperationPermissionEnum } from '../config'
import { useAllControlConfigs } from '../hooks'

const { allControlConfigs, contrastData } = useAllControlConfigs()
const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  approvalType: ApprovalTypeEnum.MANUAL,
  commonApprover: 'specifiedMember',
  approvalSettingType: ApprovalSettingTypeEnum.MANUAL,
  userList: [],
  roleList: [],
  formEditPermPropertiesList: [],
  actType: ActTypeEnum.DEFAULT,
})

const allPermission = ref<any>(FormOperationPermissionEnum.EDITABLE)

watch(
  [() => allControlConfigs.value],
  () => {
    // 自动生成 表单操作权限
    form.value.formEditPermPropertiesList = contrastData(props.nodeDetails)
  },
  {
    deep: true,
    immediate: true,
  }
)

const setAllPermission = (value: any) => {
  allPermission.value = value
  form.value.formEditPermPropertiesList.forEach((item: any) => {
    item.type = value
  })
}

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value = {
    ...cloneDeep(form.value),
    ...(newValue.properties || {}),
    formEditPermPropertiesList: contrastData(newValue),
    name: newValue.name,
  }
}

watch(
  () => props.nodeDetails,
  (newValue) => {
    initForm(newValue)
  },
  { deep: true, immediate: true }
)

const saveNode = () => {
  props.nodeDetails.name = form.value.name

  props.nodeDetails.properties = {
    approvalType: form.value.approvalType,
  }
  if (form.value.approvalType === ApprovalTypeEnum.MANUAL) {
    props.nodeDetails.properties.commonApprover = form.value.commonApprover
    if (form.value.commonApprover === 'specifiedMember') {
      props.nodeDetails.properties.userList = form.value.userList
      if (form.value.userList.length > 1) {
        props.nodeDetails.properties.actType = form.value.actType
      }
    } else if (form.value.commonApprover === 'role') {
      props.nodeDetails.properties.roleList = form.value.roleList
    }
  }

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
  .approver-container {
    display: flex;
    gap: 12px;
    justify-content: space-around;
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    border: 1px solid var(--border-dark);
    .approver-container-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      .approver-container-item-title {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }
  .control-permission-container {
    height: 60vh;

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

    .control-permission-container-title {
      height: 40px;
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
  .approver-container-item-radio {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  :deep(.el-form) {
    .drawer-content-item {
      .el-form-item__content {
        justify-content: flex-end !important;
      }

      .user-select-container {
        width: 100% !important;
      }

      &.drawer-content-item-radio {
        .el-radio {
          width: 100%;
          margin-right: 0 !important;
        }
      }
    }
  }
}
</style>
