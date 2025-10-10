<template>
  <div class="drawer-content">
    <Form :model="form" label-width="140px" label-position="top">
      <FormItem label="名称">
        <Input v-model="form.name" />
      </FormItem>
      <FormItem label="审批类型">
        <RadioGroup v-model="form.approvalType">
          <Radio label="人工" :value="ApprovalTypeEnum.MANUAL" />
          <Radio label="自动通过" :value="ApprovalTypeEnum.AUTO_AGREE" />
          <Radio label="自动拒绝" :value="ApprovalTypeEnum.AUTO_REFUSE" />
        </RadioGroup>
      </FormItem>
      <FormItem
        label="请选择该节点的审批人"
        v-if="form.approvalType === ApprovalTypeEnum.MANUAL"
      >
        <div class="approver-container">
          <!-- 常用审批人 -->
          <div class="approver-container-item">
            <div class="approver-container-item-title">
              <svg-icon icon-class="common-user" />
              <span>常用审批人</span>
            </div>
            <RadioGroup
              class="approver-container-item-radio"
              v-model="form.commonApprover"
            >
              <Radio label="指定成员" value="specifiedMember" />
              <Radio label="发起人自己" value="self" />
              <!-- <Radio label="发起人自选" value="selectedMember" /> -->
              <Radio label="角色" value="role" />
            </RadioGroup>
          </div>
        </div>
      </FormItem>
      <CustomFormItem
        v-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'specifiedMember'
        "
        v-model="form.userList"
        showType="dialog"
        form-type="userSelect"
        label="人员选择"
        placeholder="请选择人"
        :options="lowCode.userSelect"
        :userNicknameMap="lowCode.userNicknameMap"
      />
      <FormItem v-else-if="form.commonApprover === 'self'" label="发起人自己">
        <span style="color: var(--text-placeholder)">
          发起人自己将作为审批人处理审批单
        </span>
      </FormItem>
      <CustomFormItem
        v-else-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'role'
        "
        v-model="form.roleList"
        showType="dialog"
        form-type="userSelect"
        label="角色选择"
        placeholder="请选择角色"
        :options="lowCode.roleTreeList"
        :userNicknameMap="lowCode.roleNicknameMap"
      />
      <FormItem
        label="审批类型"
        v-if="
          form.approvalType === ApprovalTypeEnum.MANUAL &&
          form.commonApprover === 'specifiedMember' &&
          form.userList.length > 1
        "
      >
        <RadioGroup
          v-model="form.actType"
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
} from '../../../../../packages/ui'
import {
  ActTypeEnum,
  ApprovalTypeEnum,
} from '../../../api/code-wave-process/process'
import { useLowCode } from '../../../store'

const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  approvalType: ApprovalTypeEnum.MANUAL,
  commonApprover: 'specifiedMember',
  userList: [],
  roleList: [],
  actType: ActTypeEnum.DEFAULT,
})

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value = {
    ...cloneDeep(form.value),
    ...(newValue.properties || {}),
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
  .approver-container-item-radio {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
