<template>
  <div class="document-manage relative h-full w-full">
    <Tabs v-model="activeTab" @tab-change="handleTabChange" class="h-full">
      <TabsPane name="0" label="首页" class="h-full">
        <Home @handle-click="handleTabClick" :activeTab="getActiveTab()" />
      </TabsPane>
      <TabsPane name="1" label="待办" class="h-full">
        <TreatList
          :activeTab="getActiveTab()"
          :treatType="treatType"
          @set-treat-type="handleSetTreatType"
          @transfer-read="handleTransferRead"
        />
      </TabsPane>
      <TabsPane name="2" label="发文查询" class="h-full">
        <SendList
          :activeTab="getActiveTab()"
          @transfer-read="handleTransferRead"
        />
      </TabsPane>
      <TabsPane name="3" label="传阅查询" class="h-full">
        <TransferList :activeTab="getActiveTab()" />
      </TabsPane>
    </Tabs>

    <!-- <div class="btns absolute right-[8px] top-[5px]">
      <Button @click="dialogVisible = true">发文/传阅</Button>
    </div> -->

    <!-- 发文/传阅申请 -->
    <CustomDialog
      v-model:visible="dialogVisible"
      modal
      title="发文/传阅"
      description=" "
      submit-text="提交"
      @change-tab="handleChangeTab"
      :default-tab-index="defaultTabIndex"
      :tabs="[
        {
          name: 'SendDocument',
          label: '发文申请',
          icon: 'file-circle',
        },
        {
          name: 'TransferRead',
          label: '传阅申请',
          icon: 'file-circle',
        },
      ]"
      @confirm="documentManageSubmit"
      :class="[loading ? 'use-vxe-loading' : '']"
    >
      <template #SendDocument>
        <div v-if="dialogVisible">
          <SendDocument
            ref="sendDocumentRef"
            :template-list="sendDocumentTemplate"
            @change-form-data="changeSendDocumentFormData"
          />
        </div>
      </template>
      <template #TransferRead>
        <div v-if="dialogVisible">
          <TransferRead
            ref="transferReadRef"
            :template-list="transferReadTemplate"
            :transfer-doc="transferDoc"
            @change-form-data="changeSendDocumentFormData"
          />
        </div>
      </template>
    </CustomDialog>

    <!-- 待办 -->
    <CustomDialog
      v-model:visible="dialogVisibleTreatHandle"
      modal
      title="待办"
      description=" "
      submit-text="提交"
      :tabs="[
        {
          name: 'TreatList',
          label: '待我处理',
          icon: 'file-circle',
        },
        {
          name: 'HistoryTreat',
          label: '已处理',
          icon: 'file-circle',
        },
      ]"
      @confirm="submitTreatHandle"
      :class="[loadingTreatHandle ? 'use-vxe-loading' : '']"
    >
      <template #TreatList>
        <div><TreatList /></div>
      </template>
      <template #HistoryTreat>
        <div><HistoryTreat /></div>
      </template>
    </CustomDialog>

    <!-- 提交流程确认 -->
    <Dialog
      v-model:visible="dialogVisibleConfirm"
      modal
      title="提交"
      description=" "
      submit-text="确认"
      :class="[loadingConfirm ? 'use-vxe-loading' : '']"
      width="30%"
    >
      <ExamineProcess
        :template-list="ExamineProcessTemplate"
        :visible="dialogVisibleConfirm"
        @confirm="submitConfirm"
        @cancel="handleConfirmClose"
        @change-notice="changeSendDing"
      />
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { getUserSelectList } from '@common/api/sat-basic/UserModel'

import { onMounted, onUnmounted, ref } from 'vue'

import type { TabPaneName } from 'element-plus'

import {
  BaseDialog as CustomDialog,
  Dialog,
  Tabs,
  TabPane as TabsPane,
} from '@monorepo/ui'

import { getTemplateConfigApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { useAppStore, useUserStore } from '@oa/store'
import { useDocumentManageStoreHook } from '@oa/store/modules/documentManage'
import Bus from '@oa/utils/eventbus'

import ExamineProcess from './components/ExamineProcess.vue'
import HistoryTreat from './components/HistoryTreat.vue'
import Home from './components/Home.vue'
import SendDocument from './components/SendDocument.vue'
import SendList from './components/SendList.vue'
import TransferList from './components/TransferList.vue'
import TransferRead from './components/TransferRead.vue'
import TreatList from './components/TreatList.vue'
import { useDocumentManage, useProcessConfirm, useTreatHandle } from './hooks'

const DMStore = useDocumentManageStoreHook()

const activeTab = ref<TabPaneName>('0')

const handleTabChange = (tab: TabPaneName) => {
  activeTab.value = tab
}

// 发文/传阅
const ExamineProcessTemplate = ref<any[]>([])
const { dialogVisible, loading, submit } = useDocumentManage()

const sendDocumentRef = ref<any>()
const transferReadRef = ref<any>()

const tabName = ref<'SendDocument' | 'TransferRead'>('SendDocument')
const documentManageSubmit = async (row: {
  tabName: string
  tabIndex: number
}) => {
  tabName.value = row.tabName as 'SendDocument' | 'TransferRead'
  if (row.tabName === 'SendDocument') {
    const valid = await sendDocumentRef.value.handleSubmit()
    if (valid) {
      ExamineProcessTemplate.value = sendDocumentTemplate.value
      dialogVisibleConfirm.value = true
    }
  }
  if (row.tabName === 'TransferRead') {
    const valid = await transferReadRef.value.handleSubmit()
    if (valid) {
      ExamineProcessTemplate.value = transferReadTemplate.value
      dialogVisibleConfirm.value = true
    }
  }
}

const changeSendDocumentFormData = (formData: any) => {
  formData.sendDing = formConfirm.value.sendDing
  formConfirm.value = formData
}

// 待办
const {
  dialogVisible: dialogVisibleTreatHandle,
  loading: loadingTreatHandle,
  submit: submitTreatHandle,
} = useTreatHandle()

// 提交流程确认
const {
  dialogVisible: dialogVisibleConfirm,
  loading: loadingConfirm,
  submit: __submitConfirm,
  form: formConfirm,
  changeSendDing,
  handleConfirmClose,
} = useProcessConfirm()

const submitConfirm = () => {
  __submitConfirm(ExamineProcessTemplate.value, tabName.value)
}

const user = useUserStore()
const app = useAppStore()

// 发文模板
const sendDocumentTemplate = ref<any[]>([])

// 传阅模板
const transferReadTemplate = ref<any[]>([])

// 获取模板配置
const getTemplateConfig = async () => {
  if (!user.userInfo?.userId) {
    return setTimeout(() => {
      getTemplateConfig()
    }, 300)
  }

  // 发文模板
  const res = await getTemplateConfigApi({
    templateType: 0,
    // @ts-ignore
    systemId: app.systemId || '',
    loginId: user.userInfo.userId || '',
  })
  if (res.status) {
    sendDocumentTemplate.value = res.info
  }

  // 传阅模板
  const res2 = await getTemplateConfigApi({
    templateType: 1,
    // @ts-ignore
    systemId: app.systemId || '',
    loginId: user.userInfo.userId || '',
  })
  if (res2.status) {
    transferReadTemplate.value = res2.info
  }
}
// 传阅
const transferDoc = ref<any>()
const handleTransferRead = (row: any) => {
  dialogVisible.value = true
  defaultTabIndex.value = 1
  transferDoc.value = row
}

/**
 * 获取用户下拉列表
 */
const userSelectList = async () => {
  const res = await getUserSelectList()
  if (res.status) {
    DMStore.setUserSelect(res.info)
  }
}

const getActiveTab = () => {
  switch (activeTab.value) {
    case '0':
      return '首页'
    case '1':
      return '待我处理'
    case '2':
      return '发文查询'
    case '3':
      return '传阅查询'
  }
}

// 默认选中Tab
const defaultTabIndex = ref(0)
// 待办分类
const treatType = ref<'1' | '2' | '3'>('1') // 1:待我处理 2:我已处理 3:抄送我的
const handleSetTreatType = (type: any) => {
  treatType.value = type
}
const handleTabClick = (type: string) => {
  console.log(type)
  switch (type) {
    case '待我处理':
      activeTab.value = '1'
      treatType.value = '1'
      break
    case '我已处理':
      activeTab.value = '1'
      treatType.value = '2'
      break
    case '抄送我的':
      activeTab.value = '1'
      treatType.value = '3'
      break
    case '发文查询':
      activeTab.value = '2'
      break
    case '传阅查询':
      activeTab.value = '3'
      break
    case '发文申请':
      dialogVisible.value = true
      defaultTabIndex.value = 0
      break
    case '传阅申请':
      dialogVisible.value = true
      defaultTabIndex.value = 1
      break
  }
}

onMounted(() => {
  getTemplateConfig()
  userSelectList()
})

const handleChangeTab = () => {
  getTemplateConfig()
}

Bus.$on('submitSuccess', () => {
  getTemplateConfig()
})

onUnmounted(() => {
  Bus.$off('submitSuccess')
})
</script>

<style lang="scss" scoped>
.document-manage {
  background-color: var(--fill-dark);
  border-radius: 8px;
  border: 1px solid var(--border-dark);
  .btns {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
  }
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
}
</style>
