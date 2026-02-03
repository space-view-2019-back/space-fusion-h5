<template>
  <div>
    <div class="title">执行操作</div>
    <div class="title-desc">
      操作为规则被触发时，想要执行的动作，例如修改事项的状态等等。
    </div>
    <Form
      :model="ruleForm"
      :rules="rules"
      ref="ruleFormRef"
      label-width="114px"
      label-position="left"
      size="small"
    >
      <!-- 钉钉报警 -->
      <div class="card-item">
        <FormItem label-width="4px">
          <div class="title-form-item">
            <span class="title">钉钉报警</span>
            <Switch
              v-model="ruleForm.dingHandleConfig.open"
              :disabled="readonly"
            />
          </div>
        </FormItem>
        <FormItem label="通知人员" prop="dingHandleConfig.personList">
          <!-- <SelectV2
            v-model="ruleForm.dingHandleConfig.personList"
            placeholder="请选择通知人员"
            :disabled="readonly"
            multiple
            filterable
            clearable
            :options="userOptions"
          /> -->
          <Cascader
            v-model="personList"
            placeholder="请选择校对人员"
            :props="cascaderProps"
            filterable
            :disabled="readonly"
            style="width: 100%"
            :show-all-levels="false"
            :options="userStore.userList"
          />
        </FormItem>
      </div>
      <!-- 暂停队列, 只有故障预案才显示 -->
      <div class="card-item" v-if="activeTab === '故障判读'">
        <div class="title-form-item">
          <span class="title">暂停队列</span>
          <Switch v-model="ruleForm.isPauseQueue" />
        </div>
      </div>
      <!-- 暂停队列, 只有故障预案才显示 -->
      <div class="card-item" v-if="activeTab === '故障判读'">
        <div class="title-form-item">
          <span class="title">自动处置</span>
          <Switch v-model="ruleForm.config.open" />
        </div>
        <div class="config-item">
          <div class="config-item-label">处置指令配置</div>
          <Button type="primary" size="small" @click="innerDrawer = true">
            配置
          </Button>
          <!-- 配置嵌套的drawer -->
          <Drawer
            :append-to-body="true"
            v-model="innerDrawer"
            :wrapperClosable="false"
            :close-on-press-escape="false"
            :destroy-on-close="true"
            :show-close="false"
            class="instruction-config-inner-drawer"
          >
            <template #header>
              <div class="title-container">
                <div class="title-left">
                  <Button
                    :icon="ArrowLeft"
                    link
                    size="small"
                    @click="cancelConfig"
                  />
                  <span class="title-text">参数配置规则</span>
                </div>
                <div class="title-right">
                  <Button type="primary" size="small" @click="confirmConfig">
                    保存
                  </Button>
                </div>
              </div>
            </template>
            <div class="instruction-config-content">
              <flowMainFault :faultInsConfig="faultInsConfig" />
            </div>
          </Drawer>
        </div>
      </div>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { ArrowLeft } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, ref } from 'vue'

import { Button, Cascader, Drawer, Form, FormItem, Switch } from '@monorepo/ui'

import { useFaultManagementStore, useUserStore } from '@/store'

import flowMainFault from '../flowMainFault/index.vue'

const props = withDefaults(
  defineProps<{
    judge: any
    label: string
  }>(),
  {
    judge: () => ({}),
    label: '',
  }
)
const cascaderProps = { multiple: true }

const FMStore = useFaultManagementStore()
const userStore = useUserStore()

const personList = computed({
  get() {
    return props.judge.handleConfig.dingHandleConfig.personList || []
  },
  set(value: any[]) {
    const list = value.map((e: any) => e[e.length - 1])
    props.judge.handleConfig.dingHandleConfig.personList = list
    ruleForm.value.dingHandleConfig.personList = list
  },
})

const ruleForm = ref<any>({
  dingHandleConfig: {
    open: true,
    personList: [],
  },
  isPauseQueue: false,
  config: {
    open: false,
    content: [],
  },
})

const rules = {
  'dingHandleConfig.personList': [
    { required: true, message: '请选择通知人员', trigger: 'change' },
  ],
}

const ruleFormRef = ref<any>(null)

const innerDrawer = ref(false)
const faultInsConfig = ref<any[]>([])
const faultInsConfigBackup = ref<any[]>([])

const activeTab = computed(() => FMStore.activeTab)
const readonly = computed(() => FMStore.readonly)

onMounted(() => {
  if (activeTab.value === '故障判读') {
    ruleForm.value = cloneDeep(props.judge.handleConfig)
    faultInsConfig.value = props.judge.handleConfig.config?.content || []
    faultInsConfigBackup.value = cloneDeep(faultInsConfig.value)
  } else {
    ruleForm.value = cloneDeep(props.judge.handleConfig)
  }
})

const updateVuexData = (config: any) => {
  props.judge.handleConfig.config.content = config
  faultInsConfig.value = config
}

const cancelConfig = () => {
  updateVuexData(cloneDeep(faultInsConfigBackup.value))
  innerDrawer.value = false
}

const confirmConfig = () => {
  faultInsConfigBackup.value = cloneDeep(faultInsConfig.value)
  innerDrawer.value = false
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color);
}
.title-desc {
  color: #898989;
  font-size: 14px;
  margin-bottom: 24px;
}
.card-item {
  padding: 12px;
  margin-bottom: 10px;
  border-radius: 11px;
  background-color: var(--fill-light);
  .title-form-item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .title {
      font-size: 14px;
      font-weight: 700;
      font-family:
        'Source Han Sans SC', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei',
        sans-serif;
    }
  }
  .el-select {
    width: 100%;
  }
  .config-item {
    display: flex;
    align-items: center;
    .config-item-label {
      width: 114px;
      &::after {
        position: relative;
        left: 2px;
        top: 2px;
        content: '*';
        color: #f56c6c;
      }
    }
    .el-button {
      padding: {
        left: 24px;
        right: 24px;
      }
    }
  }
}
</style>

<style lang="scss">
.instruction-config-inner-drawer {
  width: calc(100% - 210px) !important;
  .el-drawer__header {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 12px;
    color: var(--text-regular);
    .title-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-dark);
      .title-left {
        display: flex;
        align-items: center;
        .el-button {
          width: 24px;
          height: 24px;
          margin-bottom: 2px;
          border-radius: 50%;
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
  .instruction-config-content {
    height: calc(100% - 12px);
    width: calc(100% - 40px);
    margin-left: 20px;
    background-color: var(--fill-light);
    overflow: scroll;
    position: relative;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: var(--fill-light);
      display: unset !important;
    }
    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 4px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      cursor: pointer;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.1);
    }
  }
}
</style>
