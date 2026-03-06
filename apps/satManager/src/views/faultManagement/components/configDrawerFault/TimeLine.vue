<template>
  <div>
    <!-- group -->
    <TimeLine v-if="data.type === 'group'">
      <el-timeline-item class="active-item">
        <template #dot>
          <img :src="conditionActiveUrl" />
        </template>
        <div>
          <div class="title">触发条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('preTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.preFormula }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item>
        <template #dot>
          <img :src="endUrl" alt="" />
        </template>
        <div class="title">结束</div>
      </el-timeline-item>
    </TimeLine>
    <!-- card -->
    <TimeLine v-else>
      <el-timeline-item
        @click="jump(1)"
        :class="{ 'active-item': currentStep === 1 }"
      >
        <template #dot>
          <img :src="infoActiveUrl" alt="" />
        </template>
        <div>
          <div class="title">基础信息</div>
          <div>
            <span class="label">指令分类</span>
            <span class="content">{{ getInsType }}</span>
          </div>
          <div>
            <span class="label">关联指令</span>
            <span class="content">{{ getAssoIns }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click="jump(2)"
        :class="{ 'active-item': currentStep === 2 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 2" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发的前判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('preTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.preFormula }}</span>
          </div>
        </div>
      </el-timeline-item>
      <el-timeline-item
        @click="jump(3)"
        :class="{ 'active-item': currentStep === 3 }"
      >
        <template #dot>
          <img :src="conditionUrl" alt="" v-if="currentStep < 3" />
          <img :src="conditionActiveUrl" v-else alt="" />
        </template>
        <div>
          <div class="title">触发的后判条件</div>
          <div>
            <span class="label">持续次数</span>
            <span class="content">{{ getTimes('postTimes') }}</span>
          </div>
          <div>
            <span class="label">判读公式</span>
            <span class="content">{{ data.postFormula }}</span>
          </div>
        </div>
      </el-timeline-item>

      <el-timeline-item>
        <template #dot>
          <img :src="endUrl" alt="" />
        </template>
        <div class="title">结束</div>
      </el-timeline-item>
    </TimeLine>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { TimeLine } from '@monorepo/ui'

import conditionUrl from '@/assets/images/condition.png'
import conditionActiveUrl from '@/assets/images/condition_active.png'
import endUrl from '@/assets/images/end.png'
import infoActiveUrl from '@/assets/images/info_active.png'

const props = withDefaults(
  defineProps<{
    data: any
    currentStep: number
  }>(),
  {
    data: () => ({}),
    currentStep: 1,
  }
)

const emit = defineEmits(['jumpStep'])

const getInsType = computed(() => {
  if (props.data.instructionId) {
    return props.data.instructionId
  }
  return ''
})

const getAssoIns = computed(() => {
  if (props.data.assoIns) {
    return props.data.assoIns
  }
  return ''
})

const jump = (currentStep: number) => {
  emit('jumpStep', currentStep)
}

const getTimes = (field: string) => {
  return props.data[field]
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item) {
  cursor: pointer;
  padding: 10px;
  border: 1px solid transparent;
  // &:hover {
  //   background-color: #f5f7fa;
  // }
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
  background-color: var(--text-primary);
  border: 1px solid var(--primary-color);
}
:deep(.el-timeline-item__wrapper) {
  padding-left: 42px;
}
.label {
  color: var(--text-regular);
  margin-right: 36px;
}
.content {
  color: var(--text-regular);
}
</style>
