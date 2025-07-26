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
          <div>
            <span class="label">规则类型</span>
            <span class="content">{{ getRuleType }}</span>
          </div>
          <div>
            <span class="label">指令分类</span>
            <span class="content">{{ getInsClass }}</span>
          </div>
          <div>
            <span class="label">规则名称</span>
            <span class="content">{{ getRuleTitle }}</span>
          </div>
          <div>
            <span class="label">规则描述</span>
            <span class="content">{{ getRuleDesc }}</span>
          </div>
          <div>
            <span class="label">配置人员</span>
            <span class="content">XXX</span>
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
          <div class="title">触发前判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getPreTimes }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ getPreFormula }}</span>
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
          <div v-if="getPreOpen">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ getPreMessage }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ getPrePersonList }}
              </span>
            </div>
          </div>
        </div>
      </TimerLineItem>
      <TimerLineItem
        @click="jump(4)"
        :class="{ 'active-item': currentStep === 4 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 4" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发后判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getPostTimes }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ getPostFormula }}</span>
          </div>
        </div>
      </TimerLineItem>
      <TimerLineItem
        @click="jump(5)"
        :class="{ 'active-item': currentStep === 5 }"
      >
        <template #dot>
          <img :src="operateUrl" alt="" v-if="currentStep < 5" />
          <img :src="operateActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">执行操作</div>
          <div v-if="getPostOpen">
            <div>
              <span class="label">处置方式</span>
              <span class="content">钉钉报警</span>
            </div>
            <div>
              <span class="label">消息内容</span>
              <span class="content">
                {{ getPostMessage }}
              </span>
            </div>
            <div>
              <span class="label">通知人员</span>
              <span class="content">
                {{ getPostPersonList }}
              </span>
            </div>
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
import { useFaultManagementStore } from '@/store/faultManagement'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'

const props = withDefaults(
  defineProps<{
    flowMainData: any
  }>(),
  {
    flowMainData: () => ({}),
  }
)
const appStore = useAppStore()
const userStore = useUserStore()
const FMStore = useFaultManagementStore()
const currentStep = computed(() => FMStore.currentStep)
const userIdNicknameMaps = computed(() => userStore.idNicknameMap) // @ts-ignore: 类型上不存在属性，但假设 store 已定义
const packageIdNameMaps = computed(() => appStore.packageIdNameMaps) // @ts-ignore: 类型上不存在属性，但假设 store 已定义

const getRuleType = computed(() => {
  const preType = Object.keys(props.flowMainData)[0]
  switch (preType) {
    case '51':
      return '私有'
    default:
      return '公有'
  }
})
const getInsClass = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  if (preJudge.type === 51 && preJudge.typeId) {
    let findInstruction: any = null
    Object.values(packageIdNameMaps.value).find((list: any) => {
      return list.find((e: any) => {
        if (e.id === preJudge.typeId) {
          findInstruction = e
          return true
        }
        return false
      })
    })
    if (findInstruction) {
      return `${findInstruction.code}_${findInstruction.name}`
    }
    return ''
  } else {
    switch (preJudge.type) {
      case 21:
        return '间接指令'
      case 31:
        return '程控指令块'
      case 41:
        return '程控数据块'
      default:
        return ''
    }
  }
})
const getRuleTitle = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.ruleTitle
})
const getRuleDesc = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.ruleDesc
})
const getVerifyList = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  let nicknameArr: string[] = []
  preJudge.verifyList?.forEach((userId: string) => {
    if (userIdNicknameMaps.value[userId]) {
      nicknameArr.push(userIdNicknameMaps.value[userId])
    }
  })
  return nicknameArr.join('，')
})
const getApplyList = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  let nicknameArr: string[] = []
  preJudge.applyList?.forEach((userId: string) => {
    if (userIdNicknameMaps.value[userId]) {
      nicknameArr.push(userIdNicknameMaps.value[userId])
    }
  })
  return nicknameArr.join('，')
})
const getPreTimes = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.validCount
})
const getPreFormula = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.formula
})
const getPreOpen = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.handleConfig.dingHandleConfig.open
})
const getPreMessage = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  return preJudge.handleConfig.dingHandleConfig.message
})
const getPrePersonList = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[0]
  const personList = preJudge.handleConfig.dingHandleConfig.personList
  return personList.reduce((pre: string, current: string, index: number) => {
    if (userIdNicknameMaps.value[current]) {
      const separator = index > 0 ? '，' : ''
      return pre + separator + userIdNicknameMaps.value[current]
    }
    return pre
  }, '')
})
const getPostTimes = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[1]
  return preJudge.validCount
})
const getPostFormula = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[1]
  return preJudge.formula
})
const getPostOpen = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[1]
  return preJudge.handleConfig.dingHandleConfig.open
})
const getPostMessage = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[1]
  return preJudge.handleConfig.dingHandleConfig.message
})
const getPostPersonList = computed(() => {
  const preJudge: any = Object.values(props.flowMainData)[1]
  const personList = preJudge.handleConfig.dingHandleConfig.personList
  return personList.reduce((pre: string, current: string, index: number) => {
    if (userIdNicknameMaps.value[current]) {
      const separator = index > 0 ? '，' : ''
      return pre + separator + userIdNicknameMaps.value[current]
    }
    return pre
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
    background-color: #f5f7fa;
  }
  .el-timeline-item__tail {
    top: 52px;
    left: 26px;
    height: calc(100% - 64px);
  }
  .title {
    margin: 8px 0;
  }
}
.active-item {
  background-color: #f5f7fa;
  border: 1px solid #409eff;
}
:deep(.el-timeline-item__wrapper) {
  padding-left: 42px;
}
.label {
  color: #898989;
  margin-right: 36px;
}
.content {
  color: #303133;
  word-break: break-all;
}
</style>
