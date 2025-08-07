<template>
  <div>
    <TimeLine>
      <TimerLineItem
        @click="jump(1)"
        :class="{ 'active-item': currentStep === 1 }"
      >
        <template #dot>
          <img :src="infoActiveUrl" alt="" />
        </template>
        <div>
          <div class="title">基础信息</div>
          <div v-if="getParamTab">
            <div>
              <span class="label">规则参数</span>
              <span class="content">{{ getTypeIdLabel }}</span>
            </div>
            <div>
              <span class="label">规则名称</span>
              <span class="content">{{ preJudge.ruleTitle }}</span>
            </div>
            <div>
              <span class="label">规则描述</span>
              <span class="content">{{ preJudge.ruleDesc }}</span>
            </div>
          </div>
          <div v-else-if="getFaultTab">
            <div>
              <span class="label">故障编号</span>
              <span class="content">{{ preJudge.errorInfo.code }}</span>
            </div>
            <div>
              <span class="label">故障名称</span>
              <span class="content">{{ preJudge.errorInfo.name }}</span>
            </div>
            <div>
              <span class="label">故障描述</span>
              <span class="content">{{ preJudge.errorInfo.description }}</span>
            </div>
            <div>
              <span class="label">故障等级</span>
              <span class="content">{{ getPresetLevel }}</span>
            </div>
            <div>
              <span class="label">责任分系统</span>
              <span class="content">{{ preJudge.errorInfo.mainSystem }}</span>
            </div>
            <div>
              <span class="label">相关分系统</span>
              <span class="content">
                {{ preJudge.errorInfo.relatedSystem }}
              </span>
            </div>
            <div>
              <span class="label">关联部件</span>
              <span class="content">
                {{ preJudge.errorInfo?.assoComponent }}
              </span>
            </div>
            <div>
              <span class="label">配置人员</span>
              <span class="content">XXX</span>
            </div>
          </div>
          <div>
            <span class="label">校对人员</span>
            <span class="content">{{ getVerifyList }}</span>
          </div>
          <div>
            <span class="label">审批人员</span>
            <span class="content">{{ getApplyList }}</span>
          </div>
        </div>
      </TimerLineItem>
      <TimerLineItem
        @click="jump(2)"
        :class="{ 'active-item': currentStep === 2 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 2" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发条件</div>
          <div>
            <span class="label">触发时机</span>
            <span class="content">
              {{ preJudge.formulaResult ? '满足' : '不满足' }}
            </span>
          </div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ preJudge.validCount }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ preJudge.formula }}</span>
          </div>
        </div>
      </TimerLineItem>
      <TimerLineItem
        @click="jump(3)"
        :class="{ 'active-item': currentStep === 3 }"
      >
        <template #dot>
          <img :src="operateUrl" alt="" v-if="currentStep < 3" />
          <img :src="operateActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">执行操作</div>
          <div v-if="preJudge.handleConfig?.dingHandleConfig?.open">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <!-- <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ preJudge.handleConfig.dingHandleConfig.message }}
              </span>
            </div> -->
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ getPrePersonList }}
              </span>
            </div>
          </div>
          <div class="operate-item" v-if="preJudge.handleConfig?.autoHandle">
            <span class="label">暂停队列</span>
          </div>
          <div class="operate-item" v-if="preJudge.handleConfig?.autoHandle">
            <span class="label">自定处置</span>
            <span class="content">xxx</span>
          </div>
        </div>
      </TimerLineItem>
      <TimerLineItem>
        <template #dot>
          <img :src="endUrl" alt="" />
        </template>
        <div class="title">结束</div>
      </TimerLineItem>
    </TimeLine>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { TimeLine, TimerLineItem } from '@monorepo/ui'

import conditionUrl from '@/assets/images/condition.png'
import conditionActiveUrl from '@/assets/images/condition_active.png'
import endUrl from '@/assets/images/end.png'
import infoActiveUrl from '@/assets/images/info_active.png'
import operateUrl from '@/assets/images/operate.png'
import operateActiveUrl from '@/assets/images/operate_active.png'
import { useFaultManagementStore } from '@/store'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'

const props = withDefaults(
  defineProps<{
    preJudge: any
  }>(),
  {
    preJudge: () => ({}),
  }
)
const FMStore = useFaultManagementStore()
const appStore = useAppStore()
const userStore = useUserStore()
const currentStep = computed(() => FMStore.currentStep)
const userIdNicknameMaps = computed(() => userStore.idNicknameMap)
const packageIdNameMaps = computed(() => appStore.packageIdNameMaps)

const getParamTab = computed(() => [101].includes(props.preJudge.type))
const getFaultTab = computed(() => [201].includes(props.preJudge.type))
const getTypeIdLabel = computed(() => {
  const typeId = props.preJudge.typeId
  if (!typeId) return ''
  return packageIdNameMaps.value[typeId]
})
const getPresetLevel = computed(() => {
  let presetLevel = props.preJudge.errorInfo.presetLevel
  switch (presetLevel) {
    case 1:
      return '灾难性故障'
    case 2:
      return '关键性故障'
    case 3:
      return '非主要故障'
    case 4:
      return '轻度故障'
    default:
      return ''
  }
})
const getVerifyList = computed(() => {
  let nicknameArr: string[] = []
  props.preJudge.verifyList?.forEach((userId: string) => {
    if (userIdNicknameMaps.value[userId]) {
      nicknameArr.push(userIdNicknameMaps.value[userId])
    }
  })
  return nicknameArr.join('，')
})
const getApplyList = computed(() => {
  let nicknameArr: string[] = []
  props.preJudge.applyList?.forEach((userId: string) => {
    if (userIdNicknameMaps.value[userId]) {
      nicknameArr.push(userIdNicknameMaps.value[userId])
    }
  })
  return nicknameArr.join('，')
})
const getPrePersonList = computed(() => {
  const personList = props.preJudge.handleConfig?.dingHandleConfig?.personList
  if (!personList) return ''
  return personList.reduce((pre: string, current: string, index: number) => {
    if (userIdNicknameMaps.value[current]) {
      const separator = index > 0 ? '，' : ''
      return pre + separator + userIdNicknameMaps.value[current]
    }
    return ''
  }, '')
})
const jump = (step: number) => {
  FMStore.setCurrentStep(step)
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item) {
  cursor: pointer;
  padding: 10px;
  border: 1px solid transparent;
  &:hover {
    background-color: var(--primary-color-9);
  }
  .el-timeline-item__tail {
    top: 52px;
    left: 26px;
    height: calc(100% - 64px);
  }
  .el-timeline-item__timestamp {
    display: none;
  }
  .title {
    margin: 8px 0;
  }
}
.active-item {
  background-color: var(--primary-color-9);
  border: 1px solid var(--primary-color);
}
:deep(.el-timeline-item__wrapper) {
  padding-left: 42px;
}
.label {
  color: var(--text-primary);
  margin-right: 36px;
}
.content {
  color: var(--text-primary);
  word-break: break-all;
}
.operate-item {
  margin-top: 12px;
}
</style>
