<template>
  <div class="drawer-content">
    <Form :model="form" label-width="140px" label-position="top" v-auto-animate>
      <FormItem label="名称">
        <Input v-model="form.name" />
      </FormItem>

      <FormItem label="审批类型">
        <div>
          <div>
            <RadioGroup v-model="form.approvalType">
              <Radio label="人工" :value="ApprovalTypeEnum.MANUAL" />
              <Radio label="自动通过" :value="ApprovalTypeEnum.AUTO_AGREE" />
              <Radio label="自动拒绝" :value="ApprovalTypeEnum.AUTO_REFUSE" />
            </RadioGroup>
          </div>

          <div>
            <RadioGroup
              v-model="form.approvalSettingType"
              fill="#6cf"
              size="small"
            >
              <el-radio-button
                label="设置审批人"
                :value="ApprovalSettingTypeEnum.MANUAL"
                size="small"
              />
              <el-radio-button
                label="表单操作权限"
                :value="ApprovalSettingTypeEnum.FORM_OPERATION_PERMISSION"
                size="small"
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
          form.commonApprover === 'specifiedMember' &&
          form.approvalSettingType === ApprovalSettingTypeEnum.MANUAL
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
          form.commonApprover === 'role' &&
          form.approvalSettingType === ApprovalSettingTypeEnum.MANUAL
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

      <!-- 当前节点控件权限 -->
      <div
        class="control-permission-container"
        v-if="
          form.approvalSettingType ===
          ApprovalSettingTypeEnum.FORM_OPERATION_PERMISSION
        "
      >
        <!-- 头部 -->
        <div class="control-permission-container-header">
          <div>表单字段</div>
          <div>
            <Radio
              label="可编辑"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.EDIT"
              @change="setAllPermission"
            />
          </div>
          <div>
            <Radio
              label="只读"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.READ"
              @change="setAllPermission"
            />
          </div>
          <div>
            <Radio
              label="隐藏"
              v-model="allPermission"
              :value="FormOperationPermissionEnum.HIDDEN"
              @change="setAllPermission"
            />
          </div>
        </div>

        <!-- 内容 -->
        <div class="control-permission-container-content">
          <div
            class="control-permission-container-content-item"
            v-for="item in form.controlPermissionList"
            :key="item.fieldName"
          >
            <div>{{ item.label }}</div>
            <div>
              <Radio
                label=" "
                v-model="item[item.fieldName]"
                :value="FormOperationPermissionEnum.EDIT"
              />
            </div>
            <div>
              <Radio
                label=" "
                v-model="item[item.fieldName]"
                :value="FormOperationPermissionEnum.READ"
              />
            </div>
            <div>
              <Radio
                label=" "
                v-model="item[item.fieldName]"
                :value="FormOperationPermissionEnum.HIDDEN"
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

import { computed, PropType, ref, watch } from 'vue'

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
import { ApprovalSettingTypeEnum, FormOperationPermissionEnum } from '../config'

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
  controlPermissionList: [],
  actType: ActTypeEnum.DEFAULT,
})

const allPermission = ref<any>(FormOperationPermissionEnum.EDIT)

// 所有控件配置
const allControlConfigs = computed(() => {
  const { controlConfigs } = JSON.parse(
    (lowCode.formDesign?.formConfig as string) || '{}'
  )

  // 主表格控件
  const mainTableControlConfigs = controlConfigs.filter(
    (item: any) => item.controlType !== 'TABLE'
  )

  // 子表格控件
  const subTableControlConfigs = controlConfigs
    .filter((item: any) => item.controlType === 'TABLE')
    .map((item: any) => item.tableConfig.controls)
    .flat()

  console.log(subTableControlConfigs, 'subTableControlConfigs')

  return [...mainTableControlConfigs, ...subTableControlConfigs]
})

watch(
  [() => allControlConfigs.value],
  () => {
    form.value.controlPermissionList = allControlConfigs.value.map(
      (item: any) => {
        return {
          label: item.label,
          fieldName: item.fieldName,
          [item.fieldName]: FormOperationPermissionEnum.EDIT,
        }
      }
    )
  },
  {
    deep: true,
    immediate: true,
  }
)

const setAllPermission = (value: any) => {
  allPermission.value = value
  form.value.controlPermissionList.forEach((item: any) => {
    item[item.fieldName] = value
  })
}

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

const tableDataDialogVisible = ref(false)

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
}
</style>
