<template>
  <div>
    <Drawer
      ref="drawer"
      :before-close="handleClose"
      v-model="drawerVisible"
      :destroy-on-close="true"
      :modal="false"
      :show-close="false"
    >
      <template #header>
        <div class="title">
          <div class="title-left">
            <Button :icon="ArrowLeft" link @click="drawerBefore" />
            <span class="title-text">{{ title }}</span>
          </div>
          <div class="title-right">
            <Button
              type="primary"
              v-if="!readonly"
              size="small"
              @click="saveConfig"
              :loading="loading"
              v-auth="['新增或编辑规则', route, satelliteId, 'paramConfig']"
            >
              保存
            </Button>
          </div>
        </div>
      </template>
      <div class="drawer-body">
        <!-- 左侧时间线 -->
        <div class="drawer-body-left">
          <TimeLineInstruction :flowMainData="flowMainData" v-if="getInsTab" />
          <TimeLine v-else :preJudge="getPreCondition" />
        </div>
        <!-- 右侧基本信息 -->
        <div class="drawer-body-right">
          <BasicInfoParam
            :preJudge="getPreCondition"
            v-if="currentStep === 1 && getParamTab"
          />
          <BasicInfoFault
            :preJudge="getPreCondition"
            v-if="currentStep === 1 && getFaultTab"
          />
          <BasicInfoInstruction
            :preJudge="getPreCondition"
            v-if="currentStep === 1 && getInsTab"
          />
          <ConditionSetting
            :judge="getPreCondition"
            label="pre"
            :key="2"
            v-if="currentStep === 2"
          />
          <HandleOperate
            :judge="getPreCondition"
            label="pre"
            :key="3"
            v-if="currentStep === 3"
          />
          <ConditionSetting
            :judge="getPostCondition"
            label="post"
            :key="4"
            v-if="currentStep === 4"
          />
          <HandleOperate
            :judge="getPostCondition"
            label="post"
            :key="5"
            v-if="currentStep === 5"
          />
        </div>
      </div>
      <div class="drawer-footer">
        <VerifyApplyForm
          v-if="showVerifyApplyForm"
          :queryType="queryType"
          class="verify-apply-form"
        />
        <div v-else class="flex items-center justify-end">
          <Button size="small" :disabled="currentStep === 1" @click="backStep">
            上一步
          </Button>
          <Button
            type="primary"
            size="small"
            :disabled="currentStep === stepCount"
            @click="nextStep"
          >
            下一步
          </Button>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<script lang="ts" setup>
import {
  getRuleTypeList,
  saveOrUpdateList,
} from '@common/api/sat-basic/WatchRuleModel'
import { ArrowLeft } from '@element-plus/icons-vue'

import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Drawer } from '@monorepo/ui'

import { useAppStore, useFaultManagementStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { watchRuleApi } from '@/utils/generatedRequest'

import BasicInfoFault from './BasicInfoFault.vue'
import BasicInfoInstruction from './BasicInfoInstruction.vue'
import BasicInfoParam from './BasicInfoParam.vue'
import ConditionSetting from './ConditionSetting.vue'
import HandleOperate from './HandleOperate.vue'
import TimeLine from './TimeLine.vue'
import TimeLineInstruction from './TimeLineInstruction.vue'
import VerifyApplyForm from './VerifyApplyForm.vue'

const FMStore = useFaultManagementStore()
const route = useRoute()
const satelliteId = computed(() => appStore.satellite?.id)
const appStore = useAppStore()
const drawerVisible = computed({
  get: () => FMStore.drawerVisible,
  set: (value: boolean) => {
    FMStore.setDrawerVisible(value)
  },
})
const loading = ref(false)
const flowMainDataBackup = shallowRef<string | null>(null)
const activeTab = computed(() => FMStore.activeTab)
const currentStep = computed(() => FMStore.currentStep)
const flowMainData = computed(() => FMStore.flowMainData)
const readonly = computed(() => FMStore.readonly)
const title = computed(() => {
  if (activeTab.value === '参数规则') {
    return '参数配置规则'
  } else if (activeTab.value === '故障判读') {
    return '故障判读配置规则'
  } else if (activeTab.value === '指令规则') {
    return '指令规则配置规则'
  }
  return '规则配置'
})
const queryType = computed(() => {
  const item = Object.values(flowMainData.value)[0] as any
  return item?.queryType
})

const showVerifyApplyForm = computed(() => {
  const item = Object.values(flowMainData.value)[0] as any
  const { applyStatus = 0, queryType = 0 } = item || {}
  console.log(applyStatus, queryType)
  // 处于校对中和审核中，且tab属于待处理和我发起的，显示form
  return [1, 3].includes(applyStatus) && ['1', '3'].includes(queryType)
})

const stepCount = computed(() => {
  return Object.values(flowMainData.value).length === 2 ? 5 : 3
})

const getPreCondition = computed<any>(
  () => Object.values(flowMainData.value)[0]
)
const getPostCondition = computed<any>(
  () => Object.values(flowMainData.value)[1]
)

const getInsTab = computed(() =>
  ['21', '31', '41', '51'].includes(Object.keys(flowMainData.value)[0])
)
const getParamTab = computed(() =>
  ['101'].includes(Object.keys(flowMainData.value)[0])
)
const getFaultTab = computed(() =>
  ['201'].includes(Object.keys(flowMainData.value)[0])
)

onMounted(() => {
  eventbus.$on('showApplication', async (value: boolean) => {
    if (value) {
      // 获取规则列表
      await getRuleTypeListAction()
      flowMainDataBackup.value = JSON.stringify(flowMainData.value)
    }
    FMStore.setDrawerVisible(value)
  })
})
onBeforeUnmount(() => {
  eventbus.$off('showApplication')
})

const backStep = () => {
  if (currentStep.value > 1) {
    FMStore.setCurrentStep(currentStep.value - 1)
  }
}

const nextStep = () => {
  if (currentStep.value < stepCount.value) {
    FMStore.setCurrentStep(currentStep.value + 1)
  }
}

const handleClose = (done: () => void) => {
  if (
    readonly.value ||
    JSON.stringify(flowMainData.value) === flowMainDataBackup.value
  ) {
    FMStore.setDrawerVisible(false)
    flowMainDataBackup.value = null
    return
  }
  ElMessageBox.confirm('确定关闭？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    flowMainDataBackup.value = null
    FMStore.setDrawerVisible(false)
  })
}

const drawerBefore = () => {
  if (
    readonly.value ||
    JSON.stringify(flowMainData.value) === flowMainDataBackup.value
  ) {
    FMStore.setDrawerVisible(false)
    flowMainDataBackup.value = null
    return
  }
  ElMessageBox.confirm('确定关闭？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    FMStore.setDrawerVisible(false)
    flowMainDataBackup.value = null
  })
}

const saveConfig = async () => {
  if (activeTab.value !== '参数规则') {
    ElMessage.warning('功能测试中，暂不支持保存！')
    return
  }
  const flow: any[] = Object.values(flowMainData.value)
  if (flow[0].verifyList?.length === 0) {
    ElMessage.warning('请先选择校对人员！')
    return
  }
  if (flow[0].applyList?.length === 0) {
    ElMessage.warning('请先选择审批人员！')
    return
  }
  loading.value = true
  const promise = await watchRuleApi.watchRuleControllerSaveOrUpdateList({
    satelliteId: satelliteId.value,
    watchRuleConfigs: flow,
  } as any)
  if (promise?.data?.status) {
    FMStore.setDrawerVisible(false)
    flowMainDataBackup.value = null
    ElMessage.success('提交成功')
    eventbus.$emit('updateRuleList')
  }
  loading.value = false
}

const getRuleTypeListAction = async () => {
  const { status, info }: any = await getRuleTypeList()
  if (status) {
    FMStore.setRuleTypeList(Object.freeze(info))

    const categoryOptions: Array<{
      label: string
      value: string
      children: Array<{ value: string; label: string }>
    }> = []
    Object.keys(info).forEach((e: any) => {
      const item = {
        label: e,
        value: e,
        children: [],
      }
      item.children = info[e].map(
        (subItem: { code: string; desc: string }) => ({
          value: subItem.code,
          label: subItem.desc,
        })
      )
      categoryOptions.push(item)
    })
    FMStore.setCategoryOptions(Object.freeze(categoryOptions))

    const codeParamSizeMaps: { [key: string]: number } = {}
    Object.values(info).forEach((e: any) => {
      e.forEach((item: { code: string; components?: any[] }) => {
        codeParamSizeMaps[item.code] = item.components?.length || 0
      })
    })
    FMStore.setCodeParamSizeMaps(Object.freeze(codeParamSizeMaps))
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
:deep(.el-drawer) {
  width: 1100px !important;
}
:deep(.el-drawer__header) {
  font-size: 14px;
  font-weight: 700;
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-dark);
    .title-left {
      display: flex;
      align-items: center;
      .title-text {
        margin-left: 12px;
        color: var(--text-primary);
      }
    }
    .title-right .Button {
      width: 62px;
    }
  }
}
:deep(.el-drawer__body) {
  position: relative;
  overflow: hidden;
  .drawer-body {
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    height: 100%;
    .drawer-body-left {
      height: calc(100% - 10px);
      width: 460px;
      overflow-x: hidden;
      overflow-y: auto;
    }
    .drawer-body-right {
      height: calc(100% - 68px);
      padding-bottom: 56px;
      margin-left: 24px;
      width: 568px;
      overflow: auto;
    }
  }
  .drawer-footer {
    position: absolute;
    width: calc(100% - 32px);
    height: 64px;
    bottom: 16px;

    .verify-apply-form {
      height: 100%;
      display: flex;
      align-items: center;
      background-color: var(--fill-light);
      border-radius: 4px;
    }
  }
}
</style>
