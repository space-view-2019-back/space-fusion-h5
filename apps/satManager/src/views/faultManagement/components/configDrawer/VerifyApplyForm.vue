<template>
  <div>
    <div class="verify-apply-left" v-auth="['校对审批', route, satelliteId]">
      <div
        class="item transfer"
        v-if="queryType == '1'"
        @click="dialogVisible = true"
      >
        <el-icon><UserFilled /></el-icon>
        <span>转交</span>
      </div>
      <Popconfirm v-else title="是否确认撤销" @confirm="confirm">
        <template #reference>
          <div class="item cancel" v-loading="loadings.cancel">
            <svg class="icon">
              <use :xlink:href="'#iconshuaxin_2'" />
            </svg>
            <span>撤销</span>
          </div>
        </template>
      </Popconfirm>
    </div>

    <div
      class="verify-apply-right"
      v-if="queryType == '1'"
      v-auth="['校对审批', route, satelliteId, 'verifyApply']"
    >
      <Input
        v-model="description"
        placeholder="请输入描述"
        size="small"
        clearable
      />
      <Button
        size="small"
        @click="operateRuleAction(false)"
        :loading="loadings.refuse"
      >
        拒绝
      </Button>
      <Button
        type="primary"
        size="small"
        @click="operateRuleAction(true)"
        :loading="loadings.agree"
      >
        同意
      </Button>
    </div>

    <BaseDialog
      append-to-body
      :modal-append-to-body="false"
      v-model:visible="dialogVisible"
      customClass="verify-apply-dialog"
      :loading="loadings.applyTransfer"
      @confirm="submit"
    >
      <template #right-header>
        <div class="w-full text-base">转交</div>
      </template>
      <Form
        :model="form"
        ref="formRef"
        :rules="rules"
        size="small"
        label-width="100px"
        label-position="left"
      >
        <FormItem label="转交人" prop="transmitUserId">
          <Cascader
            v-model="verifyListArray"
            placeholder="请选择校对人员"
            filterable
            style="width: 440px"
            :show-all-levels="false"
            :options="userStore.userList"
          />
        </FormItem>
        <FormItem label="备注" prop="remarks">
          <Input
            style="width: 440px"
            type="textarea"
            :rows="3"
            v-model="form.remarks"
            placeholder="请输入评论"
          />
        </FormItem>
      </Form>
    </BaseDialog>
  </div>
</template>

<script lang="ts" setup>
import {
  applyTransfer,
  cancelApply,
  operateRule,
} from '@common/api/sat-basic/WatchRuleModel'
import { UserFilled } from '@element-plus/icons-vue'

import { computed, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, FormInstance } from 'element-plus'

import {
  BaseDialog,
  Button,
  Cascader,
  Form,
  FormItem,
  Input,
  Popconfirm,
} from '@monorepo/ui'

import { useAppStore, useFaultManagementStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

const route = useRoute()
const appStore = useAppStore()
const satelliteId = computed(() => appStore.satellite?.id)
// 假设使用自定义 UI 组件

const props = withDefaults(
  defineProps<{
    queryType: string
  }>(),
  {
    queryType: '1',
  }
)
const userStore = useUserStore()

const FMStore = useFaultManagementStore()

const verifyListArray = computed({
  get() {
    return form.value.transmitUserId || []
  },
  set(value: any[]) {
    form.value.transmitUserId = value[value.length - 1]
  },
})

const loadings = ref({
  agree: false,
  refuse: false,
  applyTransfer: false,
  cancel: false,
})
const description = ref('')
const form = ref({
  transmitUserId: '',
  remarks: '',
})
const dialogVisible = ref(false)
const rules = {
  transmitUserId: [
    { required: true, message: '请选择转交人', trigger: 'change' },
  ],
}
const formRef = ref<FormInstance | null>(null)

async function operateRuleAction(success: boolean) {
  const loadingKey = success ? 'agree' : 'refuse'
  loadings.value[loadingKey] = true
  const flowMainData = FMStore.flowMainData
  // @ts-ignore
  const versionIdList = Object.values(flowMainData)[0].versionId
  const { status } = await operateRule({
    satelliteId: satelliteId.value,
    versionIdList: [versionIdList],
    success,
    description: description.value,
  })
  loadings.value[loadingKey] = false
  if (status) {
    ElMessage.success('操作成功')
    eventbus.$emit('updateRuleList')
    eventbus.$emit('showApplication', false)
  }
}

function submit() {
  formRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      loadings.value.applyTransfer = true
      const flowMainData = FMStore.flowMainData
      // @ts-ignore
      const versionId = Object.values(flowMainData)[0].versionId
      const { transmitUserId, remarks } = form.value
      const { status } = await applyTransfer(versionId, transmitUserId, remarks)
      loadings.value.applyTransfer = false
      if (status) {
        form.value = {
          transmitUserId: '',
          remarks: '',
        }
        ElMessage.success('操作成功')
        dialogVisible.value = false
        eventbus.$emit('updateRuleList')
        eventbus.$emit('showApplication', false)
      }
    }
  })
}

async function confirm() {
  loadings.value.cancel = true
  const flowMainData = FMStore.flowMainData
  // @ts-ignore
  const versionId = Object.values(flowMainData)[0].versionId
  const { status } = await cancelApply(versionId)
  loadings.value.cancel = false
  if (status) {
    ElMessage.success('撤销成功')
    eventbus.$emit('updateRuleList')
    eventbus.$emit('showApplication', false)
  }
}
</script>

<style lang="scss" scoped>
.verify-apply-left {
  height: 100%;
  display: flex;
  margin-left: 16px;
  align-items: center;
  .item {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }
  .transfer {
    color: #409eff;
    &:hover {
      cursor: pointer;
      color: #66b8ff;
    }
  }
  .cancel {
    color: #0b0b0b;
    .icon {
      margin-left: 12px;
    }
    &:hover {
      cursor: pointer;
      color: #3f3f3f;
    }
  }
}
.verify-apply-right {
  width: 50%;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  .el-input {
    margin-right: 12px;
  }
}
</style>
<style lang="scss">
.verify-apply-dialog {
  .el-dialog {
    .el-dialog__body {
      height: 420px;
    }
    .right-footer {
      button {
        margin-right: 0 !important;
      }
    }
    .right-container {
      padding: 31px 64px;
      width: 100%;
      overflow: hidden;
      border-radius: 0 !important;
      background-color: var(--fill-dark) !important;
    }
    .left-container {
      display: none !important;
    }
  }
}
</style>
