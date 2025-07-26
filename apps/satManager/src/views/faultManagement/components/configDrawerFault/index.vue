<template>
  <div>
    <Drawer
      ref="drawer"
      v-model="drawerVisible"
      :show-close="false"
      destroy-on-close
      :modal="false"
      :before-close="closeDrawer"
    >
      <template #header>
        <div class="title">
          <div class="title-left">
            <Button
              icon="el-icon-back"
              type="text"
              size="small"
              @click="closeDrawer"
            />
            <span class="title-text">编辑</span>
          </div>
          <div class="title-right">
            <Button
              type="primary"
              size="small"
              :loading="loading"
              @click="saveConfig"
            >
              保存
            </Button>
          </div>
        </div>
      </template>
      <div class="drawer-body">
        <div class="drawer-body-left">
          <TimeLine
            @jump-step="jumpStep"
            :currentStep="currentStep"
            :data="data"
          />
        </div>
        <div class="drawer-body-right">
          <BasicInfo :data="data" v-show="isShowBasicInfo" />
          <ConditionSetting
            :conditionData="data"
            label="pre"
            :key="2"
            v-show="isShowPreCondition"
          />
          <ConditionSetting
            :conditionData="data"
            label="post"
            :key="3"
            v-show="currentStep === 3"
          />
        </div>
      </div>
      <div class="drawer-footer">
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
    </Drawer>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessageBox } from 'element-plus'

import { Button, Drawer } from '@monorepo/ui'
import { sleep } from '@monorepo/utils'

import eventbus from '@/utils/eventbus'

import BasicInfo from './BasicInfo.vue'
import ConditionSetting from './ConditionSetting.vue'
import TimeLine from './TimeLine.vue'

const data = ref<any>({})
const drawerVisible = ref(false)
const currentStep = ref(1)
const stepCount = ref(3)
const dataBackup = ref(null)
const loading = ref(false)

const isShowBasicInfo = computed(() => {
  if (data.value.type === 'instruction' && currentStep.value === 1) {
    return true
  }
  return false
})

const isShowPreCondition = computed(() => {
  if (data.value.type === 'instruction' && currentStep.value === 2) {
    return true
  } else if (data.value.type === 'group') {
    return true
  } else {
    return false
  }
})

onMounted(() => {
  eventbus.$on('showApplicationFault', (data: any) => {
    currentStep.value = 1
    if (data.type === 'group') {
      stepCount.value = 1
    }
    data.value = data
    // 确认保存时，用data的数据，不保存时，还原数据为dataBackup
    dataBackup.value = cloneDeep(data)

    drawerVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('showApplicationFault')
})

const sonEvent = (event: string) => {
  try {
    // @ts-ignore
    sonEvent[event]()
  } catch (error) {
    console.error('不存在事件')
  }
}

const cancelForm = () => {
  drawerVisible.value = false
}

const drawer = ref<any>(null)
const handleConfirm = () => {
  // drawer.value.closeDrawer()
  drawerVisible.value = false
}

const jumpStep = (val: number) => {
  currentStep.value = val
}
const backStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}
const nextStep = () => {
  if (currentStep.value < stepCount.value) {
    currentStep.value++
  }
}
const closeDrawer = () => {
  ElMessageBox.confirm('确认关闭？').then(() => {
    Object.assign(data.value, cloneDeep(dataBackup.value))
    drawerVisible.value = false
  })
}
const saveConfig = async () => {
  loading.value = true
  await sleep(500)

  setFormula()
  loading.value = false
  dataBackup.value = cloneDeep(data.value)
  drawerVisible.value = false
}

const setFormula = () => {
  if (data.value.type === 'instruction') {
    data.value.preFormula = Math.random()
    data.value.postFormula = Math.random()
  } else if (data.value.type === 'group') {
    data.value.preFormula = Math.random()
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
::v-deep .el-drawer {
  width: 1100px !important;
}
::v-deep .el-drawer__header {
  font-size: 14px;
  font-weight: 700;
  color: #626262;
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid #e4e7ed;
    .title-left {
      display: flex;
      align-items: center;
      .el-button {
        width: 24px;
        height: 24px;
        margin-bottom: 2px;
        border-radius: 50%;
        box-shadow: 0px 1px 1px #999;
        .el-icon-back {
          position: relative;
          top: -3px;
        }
      }
      .title-text {
        margin-left: 12px;
        height: 24px;
      }
    }
    .title-right .el-button {
      width: 62px;
    }
  }
}
::v-deep .el-drawer__body {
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
      overflow: auto;
    }
    .drawer-body-right {
      height: calc(100% - 60px);
      padding-bottom: 50px;
      width: 568px;
      overflow: auto;
    }
  }
  .drawer-footer {
    position: absolute;
    right: 30px;
    bottom: 20px;
  }
}
</style>
