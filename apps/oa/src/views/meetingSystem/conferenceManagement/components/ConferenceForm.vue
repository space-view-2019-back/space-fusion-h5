<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="200px"
    label-position="left"
    v-auto-animate
    :autoItemWidth="true"
    require-asterisk-position="left"
  >
    <FormItem label="会议主题" required prop="subject" showType="dialog">
      <Input
        type="textarea"
        v-model="form.subject"
        show-word-limit
        class="ml-auto max-w-1/2"
        placeholder="请输入"
        :disabled="type === 'update'"
        autosize
        :maxlength="30"
      />
    </FormItem>

    <FormItem label="会议议题" prop="topic" showType="dialog">
      <Input
        type="textarea"
        autosize
        :maxlength="500"
        v-model="form.topic"
        show-word-limit
        class="ml-auto max-w-1/2"
        placeholder="请输入"
        :disabled="type === 'update'"
        v-if="type != 'update'"
      />
      <div
        v-else
        class="ml-auto flex !w-1/2 flex-wrap gap-2 text-(--text-placeholder)"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        {{ form.topic || '无' }}
      </div>
    </FormItem>
    <FormItem
      v-if="showType === 'h5'"
      label="会议状态"
      required
      prop="meetingJoinUserIdsList"
      showType="dialog"
    >
      <div class="justify-left ml-auto flex !w-1/2 flex-wrap gap-1">
        <Tag effect="plain" :type="getStatusTagType(form).type as any">
          {{ getStatusTagType(form).lable }}
        </Tag>
      </div>
    </FormItem>

    <!-- 公司内部 -->
    <CustomFormItem
      v-model="form.hostUserId"
      form-type="userSelect"
      label="主持人（内部）"
      placeholder="请选择"
      showType="dialog"
      :isSlot="Boolean(!form.hostUserId && type == 'update')"
      :isMobile="appStore.isMobile"
      :disabled="type == 'update' || showType == 'h5'"
      :options="MSStore.userSelect"
      :userNicknameMap="MSStore.userNicknameMap"
      @change="handleChangeJoinUser"
    />

    <!-- 外部主体 -->
    <FormItem
      label="主持人（外部）"
      prop="externalHostUserName"
      showType="dialog"
    >
      <Input
        v-if="type != 'update'"
        class="ml-auto !w-1/2"
        v-model="form.externalHostUserName"
      />

      <div
        v-else-if="type == 'update'"
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag class="mr-2" type="warning" v-if="form.externalHostUserName">
          {{ form.externalHostUserName }}
        </Tag>
        <span v-if="!form.externalHostUserName">无</span>
      </div>
    </FormItem>

    <!-- 群组选择 -->
    <CustomFormItem
      v-if="type != 'update'"
      v-model="groupId"
      form-type="select"
      label="群组选择"
      placeholder="请选择"
      filterable
      :options="myGroupOptions"
      showType="dialog"
      @change="handleChangeMeetingJoinUserIdsList"
    ></CustomFormItem>

    <!-- 内部参会人员 -->
    <CustomFormItem
      v-model="form.meetingJoinUserIdsList"
      form-type="userSelect"
      label="参会人员（内部）"
      placeholder="请选择"
      required
      defaultUserType="single"
      showType="dialog"
      :isMobile="appStore.isMobile"
      :disabled="type == 'update' || showType == 'h5'"
      prop="meetingJoinUserIdsList"
      :options="MSStore.userSelect"
      :defaultUser="defaultMeetingJoinIdList"
      :userNicknameMap="MSStore.userNicknameMap"
      @change="handleChangeJoinUser"
    />

    <!-- <FormItem
      label="参会人员（内部）"
      required
      prop="meetingJoinUserIdsList"
      showType="dialog"
    >
      <TreeSelect
        v-model="form.meetingJoinUserIdsList"
        v-if="appStore.isMobile && type != 'update'"
        :data="MSStore.userSelect"
        filterable
        :show-all-levels="false"
        show-checkbox
        collapse-tags
        tag-type="primary"
        multiple
        clearable
        :max-collapse-tags="999"
        @check-change="mobileHandleChangeJoinUser"
      />
      <Cascader
        v-model="form.meetingJoinUserIdsList"
        filterable
        placeholder="请选择内部参会人员"
        class="ml-auto !w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        v-if="type != 'update' && !appStore.isMobile"
        tag-type="primary"
        :props="{
          multiple: true,
        }"
        :max-collapse-tags="999"
        :showAllLevels="false"
        :collapseTags="true"
        @change="handleChangeJoinUser"
      />
      <div
        v-else-if="type == 'update'"
        class="ml-auto flex !w-4/5 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag
          v-for="item in form.meetingJoinUserIdsList"
          :key="item"
          class="mr-2"
        >
          {{ MSStore.userNicknameMap[item] }}
        </Tag>
      </div>
    </FormItem> -->

    <!-- 外部参会人员 -->
    <FormItem
      label="参会人员（外部）"
      prop="externalMeetingJoinUserNameList"
      showType="dialog"
    >
      <Select
        v-model="form.externalMeetingJoinUserNameList"
        multiple
        v-if="type != 'update'"
        filterable
        allow-create
        default-first-option
        tag-type="primary"
        :reserve-keyword="false"
        class="ml-auto !w-1/2"
        placeholder="请选择外部参会人员"
      >
        <SelectOption
          v-for="item in externalMeetingJoinUserNameListOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </Select>
      <div
        v-else-if="type == 'update'"
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag
          v-for="item in form.externalMeetingJoinUserNameList"
          :key="item"
          class="mr-2"
          type="warning"
        >
          {{ item }}
        </Tag>
        <span v-if="!form.externalMeetingJoinUserNameList?.length">无</span>
      </div>
    </FormItem>

    <!-- 协作人员 -->
    <CustomFormItem
      v-model="form.collaboratorUserIds"
      form-type="userSelect"
      label="协作人员"
      placeholder="请选择"
      showType="dialog"
      :isMobile="appStore.isMobile"
      :disabled="type == 'update' || showType == 'h5'"
      prop="collaboratorUserIds"
      :options="MSStore.userSelect"
      :userNicknameMap="MSStore.userNicknameMap"
    />

    <!-- <FormItem label="协作人员" prop="collaboratorUserIds" showType="dialog">
      <TreeSelect
        v-model="form.collaboratorUserIds"
        v-if="appStore.isMobile && type != 'update'"
        :data="MSStore.userSelect"
        filterable
        :show-all-levels="false"
        show-checkbox
        collapse-tags
        tag-type="primary"
        multiple
        clearable
        :max-collapse-tags="999"
      />
      <Cascader
        v-if="type != 'update' && !appStore.isMobile"
        v-model="form.collaboratorUserIds"
        filterable
        placeholder="请选择协作人员"
        class="ml-auto !w-1/2"
        :clearable="true"
        :options="MSStore.userSelect"
        :disabled="type === 'update'"
        tag-type="primary"
        :props="{
          multiple: true,
        }"
        :max-collapse-tags="999"
        :showAllLevels="false"
        :collapseTags="true"
      />

      <div
        v-else-if="type == 'update'"
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag v-for="item in form.collaboratorUserIds" :key="item" class="mr-2">
          {{ MSStore.userNicknameMap[item] }}
        </Tag>
        <span v-if="!form.collaboratorUserIds?.length">无</span>
      </div>
    </FormItem> -->

    <FormItem label="承办部门" required prop="chargeDeptId" showType="dialog">
      <Select
        v-if="type != 'update'"
        v-model="form.chargeDeptId"
        placeholder="请选择或输入"
        class="ml-auto !w-1/2"
        :disabled="type === 'update'"
      >
        <SelectOption
          v-for="item in departmentOptions"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>

      <div
        v-else
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag class="mr-2">
          {{
            MSStore.departmentList.find(
              (item: any) => item.value == form.chargeDeptId
            )?.label
          }}
        </Tag>
      </div>
    </FormItem>

    <CustomFormItem
      v-model="form.applyCopyUserIds"
      form-type="userSelect"
      label="抄送人员"
      placeholder="请选择"
      showType="dialog"
      :isMobile="appStore.isMobile"
      :disabled="type == 'update' || showType == 'h5'"
      prop="applyCopyUserIds"
      :options="MSStore.userSelect"
      :userNicknameMap="MSStore.userNicknameMap"
    />
    <!-- <FormItem
      label="抄送人员"
      prop="applyCopyUserIds"
      showType="dialog"
      class="use-required use-label"
    >
      <template #label>
        <div>
          <div class="label">抄送人员</div>
          <div
            class="form-label-info text-xs leading-[15px] whitespace-nowrap text-(--text-placeholder)"
            :class="{ '!whitespace-normal': appStore.isMobile }"
          >
            填写非参会的相关人员，用于信息同步。参会人将自动收到通知，请勿重复添加
          </div>
        </div>
      </template>

      <TreeSelect
        v-model="form.applyCopyUserIds"
        v-if="appStore.isMobile && type != 'update'"
        :data="MSStore.userSelect"
        filterable
        :show-all-levels="false"
        show-checkbox
        collapse-tags
        tag-type="primary"
        multiple
        clearable
        :max-collapse-tags="999"
      />
      <Cascader
        v-model="form.applyCopyUserIds"
        filterable
        class="ml-auto !w-1/2"
        v-if="type != 'update' && !appStore.isMobile"
        tag-type="primary"
        :clearable="true"
        :options="MSStore.userSelect"
        :disabled="type === 'update'"
        :props="{
          multiple: true,
        }"
        :max-collapse-tags="999"
        :showAllLevels="false"
        :collapseTags="true"
      />

      <div
        v-else-if="type == 'update'"
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        <Tag v-for="item in form.applyCopyUserIds" :key="item" class="mr-2">
          {{ MSStore.userNicknameMap[item] }}
        </Tag>
        <span v-if="!form.applyCopyUserIds?.length">无</span>
      </div>
    </FormItem> -->

    <template v-for="(item, index) in meetingTemplate" :key="item.id">
      <FormItem
        :label="item.nodeName"
        :prop="item.required ? `templateList[${index}].leader` : ''"
        show-type="dialog"
        :rules="
          item.required
            ? [
                {
                  required: true,
                  message: '请选择',
                  validator: getValidator(item),
                },
              ]
            : []
        "
        v-if="
          item.nodeType == NodeType.APPROVER_SINGLE ||
          item.nodeType == NodeType.APPROVER_MULTIPLE
        "
      >
        <Cascader
          v-model="item.leader"
          filterable
          class="w-full"
          :clearable="true"
          :options="MSStore.userSelect"
          :multiple="true"
          :showAllLevels="false"
          :collapseTags="true"
          tag-type="primary"
          :max-collapse-tags="6"
          :disabled="type === 'update'"
          :props="{
            multiple: item.nodeType == NodeType.APPROVER_MULTIPLE,
          }"
          @change="handleChange($event, item)"
        />
      </FormItem>
    </template>

    <FormItem label="通知方式" required prop="notifyWay" showType="dialog">
      <Select
        v-model="form.notifyWay"
        placeholder="请选择"
        tag-type="primary"
        class="ml-auto max-w-1/2"
        :disabled="type === 'update'"
      >
        <SelectOption label="钉钉通知" :value="0" />
      </Select>
    </FormItem>

    <FormItem label="通知时机" required prop="warnWays" showType="dialog">
      <Select
        v-model="form.warnWays"
        placeholder="请选择"
        collapse-tags
        multiple
        tag-type="primary"
        class="ml-auto max-w-1/2"
        :disabled="type === 'update'"
      >
        <SelectOption
          label="提前15分钟"
          :value="String(WarnWaysEnum.BEFORE_FIFTEEN_MIN)"
        />
        <SelectOption
          label="提前30分钟"
          :value="String(WarnWaysEnum.BEFORE_THIRTY_MIN)"
        />
        <SelectOption
          label="提前1小时"
          :value="String(WarnWaysEnum.BEFORE_ONE_HOUR)"
        />
        <SelectOption
          label="提前1天"
          :value="String(WarnWaysEnum.BEFORE_ONE_DAY)"
        />
        <SelectOption
          label="提前2天"
          :value="String(WarnWaysEnum.BEFORE_TWO_DAY)"
        />
      </Select>
    </FormItem>

    <FormItem
      label="涉密会议"
      required
      prop="whetherInSecret"
      showType="dialog"
    >
      <RadioGroup
        v-model="form.whetherInSecret"
        class="ml-auto max-w-1/2 gap-4"
        :disabled="type === 'update'"
      >
        <Radio
          label="否"
          class="!mr-0"
          :value="false"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="是"
          class="!mr-0"
          :value="true"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="是否报批"
      prop="whetherReportApply"
      showType="dialog"
      v-if="form.whetherInSecret"
    >
      <RadioGroup
        v-model="form.whetherReportApply"
        class="ml-auto max-w-1/2 gap-4"
        :disabled="type === 'update'"
      >
        <Radio
          label="否"
          class="!mr-0"
          :value="false"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="是"
          class="!mr-0"
          :value="true"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>

    <FormItem label="内网视频会议" prop="whetherVideo" showType="dialog">
      <RadioGroup
        v-model="form.whetherVideo"
        class="ml-auto max-w-1/2 gap-4"
        :disabled="type === 'update'"
      >
        <Radio
          label="否"
          class="!mr-0"
          :value="false"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="是"
          class="!mr-0"
          :value="true"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>

    <FormItem
      label="视频双流联调类型"
      required
      prop="doubleStreamType"
      showType="dialog"
      v-if="form.whetherVideo"
    >
      <RadioGroup
        v-model="form.doubleStreamType"
        class="justify-left ml-auto flex max-w-[65%] gap-4"
        :disabled="type === 'update'"
        @change="handleDoubleStreamTypeChange"
      >
        <Radio
          label="接收双流"
          class="!mr-0"
          :value="DoubleStreamType.ReceiveDoubleStream"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="发送双流"
          class="!mr-0"
          :value="DoubleStreamType.SendDoubleStream"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="收发双流"
          class="!mr-0"
          :value="DoubleStreamType.ReceiveSendDoubleStream"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>

    <!-- <FormItem
      label="视频双流联调时间"
      v-if="form.whetherVideo"
      prop="unionDebugTime"
      showType="dialog"
    >
      <DatePicker
        class="ml-auto !w-1/2"
        v-model="form.unionDebugTime"
        type="datetime"
        :disabled="type === 'update'"
        placeholder="请选择"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem> -->

    <!--  联调记录 -->
    <FormItem
      label="联调记录"
      v-if="form.whetherVideo"
      required
      prop="unionDebugType"
      showType="dialog"
      class="use-required"
    >
      <template #label>
        <div>
          <div class="label">联调记录</div>
          <div
            class="form-label-info w-[300px] text-xs text-(--text-placeholder)"
          >
            主动与外单位联调时填报此项
          </div>
        </div>
      </template>

      <RadioGroup
        v-model="form.unionDebugType"
        class="justify-left ml-auto flex gap-4"
        :disabled="type === 'update'"
      >
        <Radio
          label="无需记录"
          class="!mr-0"
          :value="UnionDebugType.NoRecord"
          border
          :disabled="type === 'update'"
        />
        <Radio
          class="!mr-0"
          label="院信息中心对接联调"
          :value="UnionDebugType.AcademyInfoCenterDockingDebugging"
          border
          :disabled="type === 'update'"
        />
        <Radio
          class="!mr-0"
          label="深研院对接联调"
          :value="UnionDebugType.ShenzhenAcademyDockingDebugging"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>
    <!-- 联调 -->
    <UniteForm :form="form" :type="type" v-if="form.whetherVideo" />

    <FormItem
      label="会议室"
      prop="meetingRoomId"
      required
      v-if="!type || type == 'add'"
      showType="dialog"
    >
      <Button
        type="primary"
        class="ml-auto"
        @click="openConferenceRoomItemList"
      >
        {{ form.meetingRoomId ? '点击重选' : '请选择' }}
      </Button>
    </FormItem>
    <FormItem label-width="0" showType="dialog">
      <ConferenceRoomItem
        v-if="roomDetails"
        :isInitiateConference="true"
        :room-details="roomDetails"
        :time-range="form.timeRange"
        :userMaps="MSStore.userNicknameMap"
        :userSelectList="userSelectList"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        :conferenceRoomItemType="conferenceRoomItemType"
        :isReselect="true"
      />
    </FormItem>

    <FormItem
      label="上级领导来访"
      required
      prop="whetherSuperiorLeadersVisit"
      showType="dialog"
      class="use-required"
    >
      <template #label>
        <div>
          <div class="label">上级领导来访</div>
          <div
            class="form-label-info text-xs whitespace-nowrap text-(--text-placeholder)"
            :class="{ '!whitespace-normal': appStore.isMobile }"
          >
            中央和国家机关、地方政府、企事业单位司局级以上、军队师级以上领导出席公司组织的会议和活动的填报此项
          </div>
        </div>
      </template>

      <RadioGroup
        v-model="form.whetherSuperiorLeadersVisit"
        class="justify-left ml-auto flex h-full items-center gap-4"
        :disabled="type === 'update'"
      >
        <Radio
          label="否"
          class="!mr-0"
          :value="false"
          border
          :disabled="type === 'update'"
        />
        <Radio
          label="是"
          class="!mr-0"
          :value="true"
          border
          :disabled="type === 'update'"
        />
      </RadioGroup>
    </FormItem>

    <div v-if="form.whetherSuperiorLeadersVisit">
      <ReceptionForm :form="form" :type="type" />
    </div>

    <FormItem label="备注" prop="remark" showType="dialog">
      <Input
        type="textarea"
        class="ml-auto max-w-1/2"
        v-model="form.remark"
        show-word-limit
        autosize
        :disabled="type === 'update'"
        placeholder="请输入备注信息"
        v-if="type != 'update'"
        :maxlength="300"
      />
      <div
        v-else
        class="ml-auto flex !w-1/2 flex-wrap gap-2 text-(--text-placeholder)"
        :class="{ 'justify-end': !appStore.isMobile }"
      >
        {{ form.remark || '无' }}
      </div>
    </FormItem>

    <el-alert
      v-if="conflictTxt"
      class="lfet-0 !fixed top-[20px] !w-[90%]"
      type="warning"
    >
      <div v-html="conflictTxt"></div>
    </el-alert>
  </Form>
</template>

<script setup lang="ts">
import { selectUserListRES } from '@common/api/sat-basic/types/UserModelTypes'
import { joinUserConflictApi } from '@oa/api/space-cloud-office-platform/managementMeetings/index'
import {
  DoubleStreamType,
  SaveMeetingData,
  UnionDebugType,
} from '@oa/api/space-cloud-office-platform/managementMeetings/types'
import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@oa/api/space-cloud-office-platform/meetingCommom'
import type { GetTemplateConfigRES } from '@oa/api/space-cloud-office-platform/types/documentManageModel'
import { MeetingRoomItemTransform } from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import {
  DoubleStreamTypeEnum,
  UnionDebugTypeEnum,
  WarnWaysEnum,
} from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore } from '@oa/store'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'
import eventbus from '@oa/utils/eventbus'
import ConferenceRoomItem from '@oa/views/meetingSystem/conferenceRoomManagement/components/ConferenceRoomItem.vue'
import { uniqBy } from 'lodash-es'

import { computed, onBeforeUnmount, ref, shallowRef, toRaw, watch } from 'vue'

import { CascaderValue, ElMessage, ElNotification } from 'element-plus'

import {
  Button,
  Cascader,
  CustomFormItem,
  DatePicker,
  Form,
  FormItem,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Tag,
  TreeSelect,
} from '@monorepo/ui'
import { findCascadePaths } from '@monorepo/utils'

import { NodeType, WarnWaysMap } from '../enum/index'
import { getStatusTagType } from '../hooks'
import { useMyGroup } from '../hooks/myGroup'
import ReceptionForm from './ReceptionForm.vue'
import UniteForm from './UniteForm.vue'

const props = defineProps<{
  form: SaveMeetingData
  meetingTemplate: GetTemplateConfigRES[] | []
  roomdata?: any
  conferenceRoomItemType?: 'Details' | 'Form' | ''
  type?: 'add' | 'update' | any
  showType?: string
}>()

const MSStore = useMeetingSystemStore()
const appStore = useAppStore()
const { myGroupOptions, getMyGroupOptions } = useMyGroup(props)
const formRef = ref<any>(null)
const emit = defineEmits<{
  (e: 'changeRoomDetails', data: MeetingRoomItemTransform): void
}>()

const rules: any = {
  meetingRoomId: [{ required: true, message: '请选择会议室' }],
  subject: [{ required: true, message: '请输入会议主题' }],
  // topic: [{ required: true, message: '请输入会议指引' }],
  hostUserId: [{ required: true, message: '请选择主持人' }],
  meetingJoinUserIdsList: [{ required: true, message: '请选择参会人员' }],
  chargeDeptId: [{ required: true, message: '请选择承办部门' }],
  // applyCopyUserIds: [{ required: true, message: '请选择抄送人员' }],
  notifyWay: [{ required: true, message: '请选择通知方式' }],
  warnWays: [{ required: true, message: '请选择提醒时间' }],
  whetherInSecret: [{ required: true, message: '请选择是否为涉密会议' }],
  whetherReportApply: [{ required: true, message: '请选择是否报批' }],
  whetherVideo: [{ required: true, message: '请选择是否为视频会议' }],

  whetherDoubleStream: [
    { required: true, message: '请选择是否视频双流联调类型' },
  ],
  roomDetails: [{ required: true, message: '请选择会议室' }],
  unionDebugType: [{ required: true, message: '请选择联调记录' }],
  unionDebugMeetingRecordDTO: {
    // timeRange: [{ required: true, message: '请选择开会时间' }],
    subject: [{ required: true, message: '请输入会议名称' }],
    secretLevel: [{ required: true, message: '请选择会议密级' }],
    doubleStreamType: [{ required: true, message: '请选择双流情况' }],
    roomCount: [{ required: true, message: '请输入会议室数量' }],
    szRoomInfo: [{ required: true, message: '请输入深圳会议室地点及名称' }],
    counterpartRoomInfo: [{ required: false, message: '' }],
    deviceConnection: [{ required: true, message: '请选择是否连参会人员设备' }],
    participantNumber: [{ required: true, message: '请输入参会人数' }],
    needDeskSign: [{ required: true, message: '请选择是否需要桌签' }],
    szDongfanghongContactAndPhone: [
      { required: true, message: '请输入深圳东方红联系人及电话' },
    ],
  },
  meetingReceptionDTO: {
    hostUnit: [{ required: true, message: '请输入接待单位' }],
    receptionPerson: [{ required: true, message: '请输入接待人员' }],
    visitReason: [{ required: true, message: '请输入来访事由' }],
    visitorUnit: [{ required: true, message: '请输入来访单位' }],
    visitorName: [{ required: true, message: '请输入来访人员' }],
    visitTime: [{ required: true, message: '请输入来访时间' }],
    receptionLocation: [{ required: true, message: '请输入接待地点' }],
  },
  whetherSuperiorLeadersVisit: [
    { required: true, message: '请选择是否上级领导来访' },
  ],
}

const changeHostUserId = (val: any) => {
  props.form.hostUserId = val
  props.form.meetingJoinUserIdsList = val

  if (Array.isArray(val) && val.length) {
    const defaultChargeDeptId = MSStore.departmentList?.find(
      (item: any) => item.value == val[0]
    )?.value
    props.form.chargeDeptId = defaultChargeDeptId
  }
}

const handleDoubleStreamTypeChange = (val: DoubleStreamTypeEnum) => {
  if (props.form?.unionDebugMeetingRecordDTO?.doubleStreamType) {
    props.form.unionDebugMeetingRecordDTO.doubleStreamType = val
  }
}

/**
 * 主持人一定是参会人员，不允许删除
 */
const changeMeetingJoinUserIds = (val: CascaderValue | CascaderValue[]) => {
  let defaultHostUserId = []
  if (Array.isArray(props.form.hostUserId)) {
    defaultHostUserId = props.form.hostUserId
  } else {
    defaultHostUserId = findCascadePaths(MSStore.userSelect, [
      props.form.hostUserId as string,
    ])
  }

  const newMeetingJoinUserIds = [
    ...defaultHostUserId,
    ...(val as CascaderValue[]),
  ] as ArrayLike<CascaderValue[]>
  const uniqueMeetingJoinUserIds = uniqBy(
    newMeetingJoinUserIds,
    (item: CascaderValue[]) => item[item.length - 1]
  )
  // @ts-ignore
  props.form.meetingJoinUserIdsList = uniqueMeetingJoinUserIds.map((e) =>
    toRaw(e)
  )
}

const defaultMeetingJoinIdList = ref<any[]>([])
watch(
  [() => props.form.hostUserId],
  () => {
    if (props.form.hostUserId && Array.isArray(props.form.hostUserId)) {
      defaultMeetingJoinIdList.value = [
        props.form.hostUserId[props.form.hostUserId.length - 1],
      ]
    } else if (props.form.hostUserId) {
      defaultMeetingJoinIdList.value = [props.form.hostUserId]
    } else {
      defaultMeetingJoinIdList.value = []
    }
  },
  {
    immediate: true,
  }
)

const externalMeetingJoinUserNameListOptions = ref()
watch(
  [() => props.form?.id],
  () => {
    if (Array.isArray(props.form.externalMeetingJoinUserNameList)) {
      externalMeetingJoinUserNameListOptions.value =
        props.form.externalMeetingJoinUserNameList.map((item: string) => ({
          label: item,
          value: item,
        }))
    }
  },
  {
    immediate: true,
  }
)

// 部门选项（模拟数据）
const departmentOptions = computed(() => {
  return MSStore.departmentList
})

const openConferenceRoomItemList = () => {
  if (props.showType == 'h5') {
    ElMessage.warning('流程页面中暂不支持更改')
    return
  }

  eventbus.$emit('openConferenceRoomItemList')
  setTimeout(() => {
    eventbus.$emit('setTimeRange')
  }, 100)
}

// 在 script 部分
const getValidator = (item: GetTemplateConfigRES) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    // @ts-ignore
    if (Array.isArray(item.leader) && item.leader?.length) {
      callback()
    } else {
      callback(new Error('请选择'))
    }
  }
}

function findUser(data: any, path: any) {
  let currentLevel = data
  let targetNode = null
  for (const value of path) {
    targetNode = currentLevel.find((node: any) => node.value === value)
    if (!targetNode) {
      return null
    }
    if (targetNode.children) {
      currentLevel = targetNode.children
    } else {
      // 检查是否还有后续路径需要处理
      if (value !== path[path.length - 1]) {
        return null
      }
    }
  }
  return targetNode ? targetNode : null
}
const handleChange = (val: any, item: any) => {
  if (item.nodeType == NodeType.APPROVER_SINGLE) {
    if (val.length) {
      const user = findUser(MSStore.userSelect, val)
      item.handleInfos = [user]
    } else {
      item.handleInfos = []
    }
  }
  if (item.nodeType == NodeType.APPROVER_MULTIPLE) {
    if (val.length && Array.isArray(val[0])) {
      item.handleInfos = val.map((item: any) =>
        findUser(MSStore.userSelect, item)
      )
    } else {
      item.handleInfos = []
    }
  }
}

/**
 * 参会人冲突检测
 *
 */
const conflictTxt = ref()
let timer: any
const mobileHandleChangeJoinUser = async (data: any) => {
  if (!data) {
    return
  }
  if (!data.length) {
    return
  }
  conflictTxt.value = ''
  clearTimeout(timer)
  timer = setTimeout(async () => {
    const query = {
      endTime: props.form.endTime,
      startTime: props.form.startTime,
      meetingJoinUserIdList: data,
    }

    if (props.form.id) {
      // @ts-ignore
      query['meetingId'] = props.form.id
    }

    const res = await joinUserConflictApi(query)

    if (res.status) {
      if (res.info?.length) {
        const html = res.info.map((item, index) => {
          let meetingInfo = item.meetingJoinUserConflictDetailVoList
            .map((meeting) => {
              return `${item.meetingJoinUserName} 《${meeting.subject}》 <br> ${meeting.startTime} - ${meeting.endTime} <br> 发起人: ${MSStore.userNicknameMap[meeting.createUserId]}  <br>  <br>`
            })
            .join('')

          if (index == 0) {
            return `${meetingInfo}`
          }

          return `${meetingInfo}`
        })
        conflictTxt.value = html.join('')
      }
    }
  }, 200)
}

const notification = ref()
const handleChangeJoinUser = async () => {
  if (appStore.isMobile) {
    mobileHandleChangeJoinUser(props.form.meetingJoinUserIdsList)
    return
  }
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (
      props.form.startTime &&
      props.form.endTime &&
      props.form.meetingJoinUserIdsList.length
    ) {
      const query = {
        endTime: props.form.endTime,
        startTime: props.form.startTime,
        meetingJoinUserIdList: props.form.meetingJoinUserIdsList.map((i) =>
          Array.isArray(i) ? i[i.length - 1] : i
        ),
      }

      if (props.form.id) {
        // @ts-ignore
        query['meetingId'] = props.form.id
      }
      const res = await joinUserConflictApi(query)
      if (notification.value) {
        notification.value?.close()
      }
      if (res.status) {
        if (!res.info) return
        let html = ''
        res.info.forEach((item) => {
          html += `<div class="conflict-user">
          <div class="user-name">
            <span class="user-name-label">参会人:</span>
            <span>${item.meetingJoinUserName}</span>
          </div>
          <div class="conflict-meetings ${appStore.isMobile ? 'mobile' : ''}">`
          // 遍历该参会人的冲突会议
          item.meetingJoinUserConflictDetailVoList.forEach((meeting) => {
            html += `<div class="conflict-meeting">
            <div class="meeting-subject">
              <span class="meeting-label meeting-name">会议名称:</span>
              <span class="meeting-value">${meeting.subject}</span>
            </div>
            <div class="meeting-time">
              <div class="meeting-label">会议时间:</div>
              <div class="meeting-value">
                <div>${meeting.startTime} - </div>
                <div>${meeting.endTime}</div>
              </div>
            </div>
            <div class="meeting-subject">
              <span class="meeting-label meeting-name">会议创建人:</span>
              <span class="meeting-value">${MSStore.userNicknameMap[meeting.createUserId]}</span>
            </div>
          </div>`
          })
          html += `</div></div>`
        })
        notification.value = ElNotification({
          title: `${res.info.length}位参会人会议冲突`,
          dangerouslyUseHTMLString: true,
          duration: 0,
          type: 'warning',
          customClass: appStore.isMobile ? 'w-[90%]' : '!w-[370px]',
          message: `
          <div class="use-conflict-container">
            <div class="conflict-content" id="conflictContent">
              ${html}
            </div>
          </div>
          `,
        })
      }
    } else {
      if (notification.value) {
        notification.value?.close()
      }
    }
  }, 200)
}

watch(
  [() => props.form.startTime, () => props.form.endTime],
  () => {
    // @ts-ignore
    handleChangeJoinUser(props.form.meetingJoinUserIdsList)
  },
  {
    immediate: true,
    deep: true,
  }
)
onBeforeUnmount(() => {
  if (notification.value) {
    notification.value?.close()
  }
})

/**
 * 所有用户级联列表
 */
const userSelectList = shallowRef<selectUserListRES>([])
/**
 * 会议设备配置列表
 */
const meetingDeviceConfigList = ref<MeetingDeviceConfig[]>([])
const getMeetingDeviceConfig = async () => {
  if (MSStore.meetingDeviceConfigList.length) {
    meetingDeviceConfigList.value = MSStore.meetingDeviceConfigList
    return
  }

  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    meetingDeviceConfigList.value = info
  }
}
getMeetingDeviceConfig()

const roomDetails = ref<MeetingRoomItemTransform>()

// 标记会议室携带的抄送人员
// const roomDetailsApplyCopyUserIds = ref<string[]>([])

const reselectConferenceRoom = (data: {
  roomDetails: MeetingRoomItemTransform
  timeRange: string
}) => {
  if (data.timeRange) {
    roomDetails.value = data.roomDetails
    props.form.startTime = data.timeRange.split(' - ')[0] || ''
    props.form.endTime = data.timeRange.split(' - ')[1] || ''
    props.form.meetingRoomId = data.roomDetails.id || ''
    if (props.form.startTime && props.form.endTime) {
      props.form.timeRange = [props.form.startTime, props.form.endTime]
      roomDetails.value.timeRange = props.form.timeRange
      props.form.roomDetails = {
        ...data.roomDetails,
        timeRange: [props.form.startTime, props.form.endTime],
      }
      props.form.startTime = data.timeRange.split(' - ')[0] || ''
      props.form.endTime = data.timeRange.split(' - ')[1] || ''
      // changeApplyCopyUserIds([])
      // @ts-ignore
      // props.form.applyCopyUserIds = roomDetails.value.applyCopyUserIds
      if (props.form.unionDebugMeetingRecordDTO) {
        props.form.unionDebugMeetingRecordDTO.szRoomInfo = data.roomDetails.name
      }
    }
  }
}

eventbus.$on(
  'reselectConferenceRoom',
  (data: { roomDetails: MeetingRoomItemTransform; timeRange: string }) => {
    reselectConferenceRoom(data)
  }
)

watch(
  [() => props.roomdata],
  (newVal) => {
    roomDetails.value = props.roomdata
  },
  {
    deep: true,
    immediate: true,
  }
)

const groupId = ref()
const handleChangeMeetingJoinUserIdsList = (val: any) => {
  const options = myGroupOptions.value.find(
    (item) => item.value == val
  )?.options
  if (options) {
    props.form.meetingJoinUserIdsList = [
      // 先用 Set 去重，再转回数组
      ...new Set([...options, props.form.hostUserId as string]),
    ]
  }
}

defineExpose({
  validate: (callback: (valid: boolean) => void) => {
    formRef.value.validate(callback)
  },
  clearValidate: () => {
    formRef.value?.clearValidate()
  },
  notification,
})
</script>

<style lang="scss" scoped>
:deep(.el-form) {
  max-height: calc(80vh - 160px);
  overflow-y: auto;
}
</style>

<style lang="scss">
.use-conflict-container {
  font-family:
    'PingFang SC', 'Source Han Sans SC', 'Noto Sans CJK SC', sans-serif;
  max-width: 450px;
  border-radius: 8px;
  background-color: var(--el-bg-color-overlay);
  overflow: hidden;
  color: #333;

  .conflict-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background-color: #f9f9f9;
    border-bottom: 1px solid #eaeaea;
  }

  .conflict-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 500;
  }

  .close-icon {
    cursor: pointer;
    font-size: 18px;
    color: #999;
  }

  .conflict-content {
    max-height: 40vh;
    overflow-y: scroll;
  }

  .conflict-user {
    margin-bottom: 10px;
  }

  .conflict-user:last-child {
    margin-bottom: 0;
  }

  .meeting-name {
  }

  .user-name {
    margin-bottom: 8px;
    font-weight: 500;
    font-size: 14px;
    background-color: var(--el-bg-color-overlay);
    color: var(--icon-primary);
    display: flex;
    align-items: center;
  }

  .user-name-label {
    color: var(--icon-primary);
    margin-right: 8px;
  }

  .conflict-meetings {
    padding-left: 20px;
    &.mobile {
      padding-left: 0;
    }
  }

  .conflict-meeting {
    background-color: var(--border-dark);
    border-radius: 6px;
    padding: 12px;
    margin-bottom: 10px;
    border-left: 3px solid #ff5752;
  }

  .meeting-subject,
  .meeting-time {
    margin-bottom: 6px;
    display: flex;
    align-items: flex-start;
  }

  .meeting-subject:last-child,
  .meeting-time:last-child {
    margin-bottom: 0;
  }

  .meeting-label {
    width: 80px;
    color: var(--icon-primary);
    font-size: 13px;
    font-weight: 500;
    flex-shrink: 0;
  }

  .meeting-value {
    font-size: 13px;
    color: var(--icon-primary);
    flex-grow: 1;
  }
}
</style>
