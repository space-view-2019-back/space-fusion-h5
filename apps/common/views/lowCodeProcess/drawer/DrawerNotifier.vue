<template>
  <div class="drawer-content">
    <Form :model="form" label-width="140px" label-position="top">
      <FormItem label="名称">
        <Input v-model="form.name" />
      </FormItem>

      <FormItem label="">
        <div class="approver-container-label">抄送人</div>
        <div class="approver-container">
          <!-- 常用审批人 -->
          <div class="approver-container-item">
            <div class="approver-container-item-title">
              <svg-icon icon-class="common-user" />
              <span>常用抄送人</span>
            </div>
            <el-checkbox-group
              class="approver-container-item-checkbox"
              v-model="form.commonNotifier"
            >
              <el-checkbox label="指定成员" value="specifiedMember" />
              <el-checkbox label="角色" value="role" />
              <!--<el-checkbox
                label="主管理员"
                value="sys_manage"
                @change="changeSubRole($event, 'sys_manage')"
              />
              <el-checkbox
                label="负责人"
                value="leader"
                @change="changeSubRole($event, 'leader')"
              /> -->
            </el-checkbox-group>
          </div>
          <!-- 主管 -->
          <!-- <div class="approver-container-item">
            <div class="approver-container-item-title">
              <svg-icon icon-class="common-admin" />
              <span>主管</span>
            </div>
            <el-checkbox-group
              class="approver-container-item-checkbox"
              v-model="form.supervisor"
            >
              <el-checkbox label="直属主管" value="directSupervisor" />
              <el-checkbox label="部门主管" value="departmentSupervisor" />
            </el-checkbox-group>
          </div> -->
        </div>
      </FormItem>
      <CustomFormItem
        v-if="form.commonNotifier.includes('specifiedMember')"
        v-model="form.userList"
        showType="dialog"
        form-type="userSelect"
        label="人员选择"
        placeholder="请选择人"
        required
        :options="lowCode.userSelect"
        :userNicknameMap="lowCode.userNicknameMap"
      />
      <CustomFormItem
        v-if="form.commonNotifier.includes('role')"
        v-model="form.roleList"
        showType="dialog"
        form-type="userSelect"
        label="角色选择"
        placeholder="请选择角色"
        :options="lowCode.roleTreeList"
        :userNicknameMap="lowCode.roleNicknameMap"
      />
      <!-- <FormItem v-if="form.commonNotifier.includes('role')" label="添加角色">
        <div>角色列表...</div>
        <div v-if="form.commonNotifier.includes('sys_manage')">主管理员</div>
        <div v-if="form.commonNotifier.includes('leader')">负责人</div>
      </FormItem>
      <FormItem
        v-if="form.supervisor.includes('directSupervisor')"
        label="添加直属主管"
      >
        直属主管选择框
      </FormItem>
      <FormItem
        v-if="form.supervisor.includes('departmentSupervisor')"
        label="添加部门主管"
      >
        部门主管选择框
      </FormItem> -->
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
} from '../../../../../packages/ui'
import { useLowCode } from '../../../store'

const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  commonNotifier: [],
  userList: [],
  roleList: [],
})

const changeRole = (value: boolean) => {
  if (value) {
    form.value.commonNotifier = [
      ...new Set([
        ...form.value.commonNotifier,
        'role',
        'sys_manage',
        'leader',
      ]),
    ]
  } else {
    form.value.commonNotifier = form.value.commonNotifier.filter(
      (item: string) =>
        item !== 'role' && item !== 'sys_manage' && item !== 'leader'
    )
  }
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
    commonNotifier: form.value.commonNotifier,
  }
  if (form.value.commonNotifier.includes('specifiedMember')) {
    props.nodeDetails.properties.userList = form.value.userList
  }
  if (form.value.commonNotifier.includes('role')) {
    props.nodeDetails.properties.roleList = form.value.roleList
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
  .approver-container-label {
    width: 100%;
    padding: 4px 12px;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
    border: 1px solid var(--border-dark);
    background-color: var(--border-dark);
  }
  .approver-container {
    display: flex;
    gap: 12px;
    justify-content: space-around;
    width: 100%;
    padding: 12px;
    border-bottom-left-radius: 8px;
    border-bottom-right-radius: 8px;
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
      .approver-container-item-checkbox {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
      }
    }
  }
}
</style>
