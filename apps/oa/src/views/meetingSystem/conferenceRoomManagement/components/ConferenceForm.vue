<template>
  <Form
    ref="formRef"
    :model="form"
    :rules="rules"
    label-width="200px"
    class="p-6"
    label-position="left"
  >
    <FormItem label="会议主题" prop="subject" showType="dialog">
      <Input
        :maxlength="30"
        show-word-limit
        v-model="form.subject"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem label="会议议题" prop="topic" showType="dialog">
      <Input
        type="textarea"
        :rows="2"
        :maxlength="500"
        show-word-limit
        v-model="form.topic"
        class="ml-auto max-w-1/2"
        placeholder="请输入"
      />
    </FormItem>
    <FormItem label="主持人" prop="hostUserId" showType="dialog">
      <Cascader
        :model-value="form.hostUserId"
        :options="userSelectList"
        :show-all-levels="false"
        @change="changeHostUserId"
        filterable
        class="ml-auto !w-1/2"
      />
    </FormItem>
    <FormItem
      label="参会人员"
      required
      prop="meetingJoinUserIds"
      showType="dialog"
    >
      <Cascader
        :model-value="form.meetingJoinUserIds"
        @change="changeMeetingJoinUserIds"
        :options="userSelectList"
        :props="cascaderProps"
        tag-type="primary"
        collapse-tags
        collapse-tags-tooltip
        :show-all-levels="false"
        :max-collapse-tags="6"
        filterable
        class="ml-auto !w-1/2"
      />
    </FormItem>
    <FormItem label="协作人员" prop="collaboratorUserIds" showType="dialog">
      <Cascader
        v-model="form.collaboratorUserIds"
        :options="userSelectList"
        :props="cascaderProps"
        tag-type="primary"
        collapse-tags
        collapse-tags-tooltip
        :show-all-levels="false"
        :max-collapse-tags="6"
        filterable
        class="ml-auto !w-1/2"
      />
    </FormItem>
    <FormItem label="承办部门" required prop="chargeDeptId" showType="dialog">
      <SelectV2
        v-model="form.chargeDeptId"
        :options="deptList"
        filterable
        class="ml-auto !w-1/2"
      />
    </FormItem>
    <FormItem label="抄送人员" prop="applyCopyUserIds" showType="dialog">
      <Cascader
        :model-value="form.applyCopyUserIds"
        @change="changeApplyCopyUserIds"
        :options="userSelectList"
        :props="cascaderProps"
        tag-type="primary"
        collapse-tags
        collapse-tags-tooltip
        :show-all-levels="false"
        :max-collapse-tags="6"
        filterable
        class="ml-auto !w-1/2"
      />
    </FormItem>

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
        class="ml-auto max-w-1/2"
      >
        <SelectOption label="钉钉通知" :value="0" />
      </Select>
    </FormItem>
    <FormItem label="通知时机" required prop="warnWays" showType="dialog">
      <Select
        v-model="form.warnWays"
        placeholder="请选择"
        tag-type="primary"
        multiple
        class="ml-auto max-w-1/2"
      >
        <SelectOption
          label="提前15分钟"
          :value="WarnWaysEnum.BEFORE_FIFTEEN_MIN"
        />
        <SelectOption
          label="提前30分钟"
          :value="WarnWaysEnum.BEFORE_THIRTY_MIN"
        />
        <SelectOption label="提前1小时" :value="WarnWaysEnum.BEFORE_ONE_HOUR" />
        <SelectOption label="提前2小时" :value="WarnWaysEnum.BEFORE_TWO_HOUR" />
        <SelectOption label="提前1天" :value="WarnWaysEnum.BEFORE_ONE_DAY" />
        <SelectOption label="提前2天" :value="WarnWaysEnum.BEFORE_TWO_DAY" />
      </Select>
    </FormItem>
    <!-- 涉密会议 start -->
    <FormItem
      label="涉密会议"
      required
      prop="whetherInSecret"
      showType="dialog"
    >
      <RadioGroup v-model="form.whetherInSecret" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>
    <FormItem
      label="是否报批"
      required
      prop="whetherReportApply"
      showType="dialog"
      v-if="form.whetherInSecret"
    >
      <RadioGroup v-model="form.whetherReportApply" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>
    <FormItem
      label="内网视频会议"
      required
      prop="whetherVideo"
      showType="dialog"
      v-if="form.whetherInSecret"
    >
      <RadioGroup v-model="form.whetherVideo" class="ml-auto max-w-1/2">
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>
    <FormItem
      label="视频双流联调类型"
      required
      prop="doubleStreamType"
      showType="dialog"
      v-if="form.whetherInSecret && form.whetherVideo"
    >
      <RadioGroup v-model="form.doubleStreamType" class="ml-auto max-w-1/2">
        <Radio
          label="无双流"
          :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
          border
        />
        <Radio
          label="接收双流"
          :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
          border
        />
        <Radio
          label="发送双流"
          :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
          border
        />
      </RadioGroup>
    </FormItem>
    <FormItem
      label="视频双流联调时间"
      prop="unionDebugTime"
      showType="dialog"
      v-if="form.whetherInSecret && form.whetherVideo"
    >
      <DatePicker
        class="ml-auto !w-1/2"
        v-model="form.unionDebugTime"
        type="datetime"
        placeholder="请选择"
        format="YYYY-MM-DD HH:mm:ss"
        value-format="YYYY-MM-DD HH:mm:ss"
      />
    </FormItem>
    <!-- 涉密会议 end -->

    <FormItem label="会议室" prop="roomDetails" required>
      <Button
        type="primary"
        class="ml-auto"
        @click="openConferenceRoomItemList"
      >
        {{ form.roomDetails ? '点击重选' : '请选择' }}
      </Button>
    </FormItem>
    <FormItem v-if="form.roomDetails" label-width="0" showType="dialog">
      <ConferenceRoomItem
        :isInitiateConference="true"
        :room-details="form.roomDetails"
        :time-range="form.unionDebugMeetingRecordDTO.timeRange"
        :userMaps="userMaps"
        :userSelectList="userSelectList"
        :meetingDeviceConfigList="meetingDeviceConfigList"
        :isReselect="true"
      />
    </FormItem>
    <!-- 联调记录 -->
    <FormItem label="联调记录" prop="unionDebugType" showType="dialog">
      <RadioGroup v-model="form.unionDebugType" class="ml-auto">
        <Radio label="无需记录" :value="UnionDebugTypeEnum.NO_RECORD" border />
        <Radio
          label="院信息中心对接联调"
          :value="UnionDebugTypeEnum.ACADEMY_INFO_CENTER_DOCKING_DEBUGGING"
          border
        />
        <Radio
          label="深研院对接联调"
          :value="UnionDebugTypeEnum.SHENZHEN_ACADEMY_DOCKING_DEBUGGING"
          border
        />
      </RadioGroup>
    </FormItem>

    <!-- 院信息中心对接联调 start -->
    <FormItem
      v-if="
        form.unionDebugType ===
        UnionDebugTypeEnum.ACADEMY_INFO_CENTER_DOCKING_DEBUGGING
      "
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      label=""
      label-width="0"
    >
      <FormItem
        label="联调时间"
        prop="unionDebugTime"
        class="w-full"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          readonly
          :model-value="form.unionDebugTime"
          type="datetime"
          placeholder="请选择"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem>
      <!-- 开会时间 -->
      <FormItem
        label="会议开始时间"
        prop="startTime"
        class="w-full"
        showType="dialog"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            readonly
            class="!w-full"
            type="datetime"
            :model-value="form.roomDetails.startTime"
            placeholder="请选择"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </div>
      </FormItem>
      <FormItem
        label="会议名称"
        prop="subject"
        class="w-full"
        showType="dialog"
      >
        <Input
          :model-value="form.subject"
          class="ml-auto max-w-1/2"
          placeholder="请输入"
        />
      </FormItem>
      <FormItem
        label="会议密级"
        prop="unionDebugMeetingRecordDTO.secretLevel"
        class="w-full"
        showType="dialog"
      >
        <Select
          v-model="form.unionDebugMeetingRecordDTO.secretLevel"
          placeholder="请选择"
          class="ml-auto max-w-1/2"
        >
          <SelectOption label="绝密" value="绝密" />
          <SelectOption label="机密" value="机密" />
          <SelectOption label="秘密" value="秘密" />
        </Select>
      </FormItem>
      <FormItem
        label="双流情况"
        required
        class="w-full"
        prop="doubleStreamType"
        showType="dialog"
      >
        <RadioGroup
          :model-value="form.doubleStreamType"
          class="ml-auto max-w-1/2"
        >
          <Radio
            label="无双流"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
        </RadioGroup>
      </FormItem>
      <FormItem
        label="会议室（数量）"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.roomCount"
        showType="dialog"
      >
        <InputNumber
          v-model="form.unionDebugMeetingRecordDTO.roomCount"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="深圳会议室"
        required
        class="relative w-full"
        prop="unionDebugMeetingRecordDTO.szRoomInfo"
        showType="dialog"
      >
        <!-- <Input
          v-model="form.unionDebugMeetingRecordDTO.szLocationAndRoomName"
          class="ml-auto max-w-1/2"
        /> -->

        <span class="absolute top-[25px] translate-x-[-110%] text-[12px]">
          会议室名称、地点及联系人、电话
        </span>
        <Input
          v-model="form.unionDebugMeetingRecordDTO.szRoomInfo"
          :autosize="{ minRows: 4, maxRows: 8 }"
          type="textarea"
          placeholder="请输入深圳会议室信息"
          class="ml-auto max-w-1/2"
        />
      </FormItem>
      <!-- <FormItem
        label="深圳联系人及电话"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.szContactNameAndPhone"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugMeetingRecordDTO.szContactNameAndPhone"
          class="ml-auto max-w-1/2"
        />
      </FormItem> -->
      <FormItem
        label="对方会议室"
        required
        class="relative w-full"
        prop="unionDebugMeetingRecordDTO.counterpartRoomInfo"
        showType="dialog"
      >
        <!-- <Input
          v-model="
            form.unionDebugMeetingRecordDTO.counterpartLocationAndRoomName
          "
          class="ml-auto max-w-1/2"
        /> -->

        <span class="absolute top-[25px] translate-x-[-98%] text-[12px]">
          对方会议室名称、地点及联系人、电话
        </span>
        <Input
          v-model="form.unionDebugMeetingRecordDTO.counterpartRoomInfo"
          :autosize="{ minRows: 4, maxRows: 8 }"
          type="textarea"
          placeholder="请输入对方会议室信息"
          class="ml-auto max-w-1/2"
        />
      </FormItem>
      <!-- <FormItem
        label="对方联系人及电话"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.counterpartContactAndPhone"
        showType="dialog"
      >
        <Input
          v-model="form.unionDebugMeetingRecordDTO.counterpartContactAndPhone"
          class="ml-auto max-w-1/2"
        />
      </FormItem> -->
      <!-- 是否连参会人员设备 -->
      <FormItem
        label="是否连参会人员设备"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.deviceConnection"
        showType="dialog"
      >
        <Switch
          v-model="form.unionDebugMeetingRecordDTO.deviceConnection"
          class="ml-auto max-w-1/2"
        />
      </FormItem>
    </FormItem>
    <!-- 院信息中心对接联调 end -->
    <!-- 深研院对接联调 start -->
    <FormItem
      v-if="
        form.unionDebugType ===
        UnionDebugTypeEnum.SHENZHEN_ACADEMY_DOCKING_DEBUGGING
      "
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      label=""
      label-width="0"
    >
      <FormItem
        label="联调时间"
        prop="unionDebugTime"
        class="w-full"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          readonly
          :model-value="form.unionDebugTime"
          type="datetime"
          placeholder="请选择"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem>
      <FormItem
        label="会议开始时间"
        prop="startTime"
        class="w-full"
        showType="dialog"
      >
        <div class="ml-auto !w-1/2">
          <DatePicker
            readonly
            class="!w-full"
            type="datetime"
            :model-value="form.startTime"
            placeholder="请选择"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </div>
      </FormItem>
      <FormItem
        label="会议名称"
        prop="subject"
        class="w-full"
        showType="dialog"
      >
        <Input
          readonly
          :model-value="form.subject"
          class="ml-auto max-w-1/2"
          placeholder="请输入"
        />
      </FormItem>
      <FormItem
        label="会议密级"
        prop="unionDebugMeetingRecordDTO.secretLevel"
        class="w-full"
        showType="dialog"
      >
        <Select
          v-model="form.unionDebugMeetingRecordDTO.secretLevel"
          placeholder="请选择"
          class="ml-auto max-w-1/2"
        >
          <SelectOption label="绝密" value="绝密" />
          <SelectOption label="机密" value="机密" />
          <SelectOption label="秘密" value="秘密" />
        </Select>
      </FormItem>
      <FormItem
        label="双流情况"
        class="w-full"
        required
        prop="unionDebugMeetingRecordDTO.doubleStreamType"
        showType="dialog"
      >
        <RadioGroup
          v-model="form.unionDebugMeetingRecordDTO.doubleStreamType"
          class="ml-auto max-w-1/2"
        >
          <Radio
            label="无双流"
            :value="DoubleStreamTypeEnum.NO_DOUBLE_STREAM"
            border
          />
          <Radio
            label="接收双流"
            :value="DoubleStreamTypeEnum.RECEIVE_DOUBLE_STREAM"
            border
          />
          <Radio
            label="发送双流"
            :value="DoubleStreamTypeEnum.SEND_DOUBLE_STREAM"
            border
          />
        </RadioGroup>
      </FormItem>
      <FormItem
        label="参会人数"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.participantNumber"
        showType="dialog"
      >
        <InputNumber
          v-model="form.unionDebugMeetingRecordDTO.participantNumber"
          class="ml-auto !w-1/2"
        />
      </FormItem>
      <FormItem
        label="是否需要桌签"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.needDeskSign"
        showType="dialog"
      >
        <RadioGroup
          v-model="form.unionDebugMeetingRecordDTO.needDeskSign"
          class="ml-auto max-w-1/2"
        >
          <Switch v-model="form.unionDebugMeetingRecordDTO.needDeskSign" />
        </RadioGroup>
      </FormItem>
      <FormItem
        label="深圳东方红联系人及电话"
        required
        class="w-full"
        prop="unionDebugMeetingRecordDTO.szDongfanghongContactAndPhone"
        showType="dialog"
      >
        <Input
          v-model="
            form.unionDebugMeetingRecordDTO.szDongfanghongContactAndPhone
          "
          class="ml-auto max-w-1/2"
        />
      </FormItem>
    </FormItem>
    <!-- 深研院对接联调 end -->
    <!-- 是否上级领导来访 start -->
    <FormItem
      label="上级领导来访"
      required
      prop="whetherSuperiorLeadersVisit"
      showType="dialog"
    >
      <RadioGroup
        v-model="form.whetherSuperiorLeadersVisit"
        class="ml-auto max-w-1/2"
      >
        <Radio label="否" :value="false" border />
        <Radio label="是" :value="true" border />
      </RadioGroup>
    </FormItem>
    <FormItem
      v-if="form.whetherSuperiorLeadersVisit"
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      label=""
      label-width="0"
    >
      <FormItem
        label="接待单位"
        required
        class="w-full"
        prop="meetingReceptionDTO.hostUnit"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.hostUnit"
          class="ml-auto max-w-1/2"
        />
      </FormItem>
      <FormItem
        label="接待人员"
        required
        class="w-full"
        prop="meetingReceptionDTO.receptionPerson"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.receptionPerson"
          class="ml-auto max-w-1/2"
          placeholder="例如：胡戈锋 (董事长、党委书记)"
        />
      </FormItem>
      <FormItem
        label="来访事由"
        required
        class="w-full"
        prop="meetingReceptionDTO.visitReason"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitReason"
          class="ml-auto max-w-1/2"
          placeholder="例如：商业航天标准体系建设推进会"
        />
      </FormItem>
      <FormItem
        label="来访单位"
        required
        class="w-full"
        prop="meetingReceptionDTO.visitorUnit"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitorUnit"
          class="ml-auto max-w-1/2"
          placeholder="例如：国家市场监督管理总局标准技术管理司"
        />
      </FormItem>
      <FormItem
        label="来访人员"
        required
        class="w-full"
        prop="meetingReceptionDTO.visitorName"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.visitorName"
          class="ml-auto max-w-1/2"
          placeholder="魏宏（副司长），协同全国宇航技术及其应用标准化技术委员会一行15人"
        />
      </FormItem>
      <FormItem
        label="来访时间"
        required
        class="w-full"
        prop="meetingReceptionDTO.visitTime"
        showType="dialog"
      >
        <DatePicker
          class="ml-auto !w-1/2"
          v-model="form.meetingReceptionDTO.visitTime"
          type="datetime"
          placeholder="请选择"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </FormItem>
      <FormItem
        label="接待地点"
        required
        class="w-full"
        prop="meetingReceptionDTO.receptionLocation"
        showType="dialog"
      >
        <Input
          v-model="form.meetingReceptionDTO.receptionLocation"
          class="ml-auto max-w-1/2"
          placeholder="例如：深圳卫星大厦二楼展厅、三楼第一会议室"
        />
      </FormItem>
    </FormItem>
    <!-- 是否上级领导来访 end -->
    <FormItem label="备注" prop="remark" showType="dialog">
      <Input
        class="ml-auto max-w-1/2"
        v-model="form.remark"
        type="textarea"
        :maxlength="500"
        :rows="2"
        placeholder="请输入备注信息"
      />
    </FormItem>
  </Form>
</template>

<script setup lang="ts">
import { uniqBy } from 'lodash-es'

import { onMounted, PropType, ref, toRaw, watch } from 'vue'

import { CascaderProps, CascaderValue, ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  DatePicker,
  Form,
  FormItem,
  Input,
  InputNumber,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  SelectV2,
  Switch,
} from '@monorepo/ui'
import { findCascadePaths } from '@monorepo/utils'

import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { GetTemplateConfigRES } from '@/api/oa-official-manage/types/documentManageModel'
import {
  DoubleStreamTypeEnum,
  UnionDebugTypeEnum,
  WarnWaysEnum,
} from '@/api/oa-official-manage/types/meetingRoomType'
import { deptListApi } from '@/api/sat-basic/dept'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { useMeetingSystemStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { NodeType } from '../enum/index'
import ConferenceRoomItem from './ConferenceRoomItem.vue'

const props = defineProps({
  userSelectList: {
    type: Array as PropType<selectUserListRES>,
    default: () => [],
  },
  meetingDeviceConfigList: {
    type: Array as PropType<MeetingDeviceConfig[]>,
    default: () => [],
  },
  userMaps: {
    type: Object as PropType<Record<string, string>>,
    default: () => ({}),
  },
  form: {
    type: Object,
    required: true,
  },
  meetingTemplate: {
    type: Array as PropType<GetTemplateConfigRES[]>,
    default: () => [],
  },
})

const MSStore = useMeetingSystemStore()

const cascaderProps = { multiple: true }

const formRef = ref<any>(null)

const rules: any = {
  subject: [{ required: true, message: '请输入会议主题' }],
  topic: [{ required: true, message: '请输入会议指引' }],
  hostUserId: [{ required: true, message: '请选择主持人' }],
  meetingJoinUserIds: [{ required: true, message: '请选择参会人员' }],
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
    szLocationAndRoomName: [
      { required: true, message: '请输入深圳会议室地点及名称' },
    ],
    szRoomInfo: [{ required: true, message: '请输入深圳会议室信息' }],
    counterpartRoomInfo: [{ required: true, message: '请输入对方会议室信息' }],
    szContactNameAndPhone: [
      { required: true, message: '请输入深圳联系人及电话' },
    ],
    counterpartLocationAndRoomName: [
      { required: true, message: '请输入对方会议室地点及名称' },
    ],
    counterpartContactAndPhone: [
      { required: true, message: '请输入对方联系人及电话' },
    ],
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

const changeHostUserId = (val: CascaderValue | CascaderValue[]) => {
  props.form.hostUserId = val
  props.form.meetingJoinUserIds = val
}

/**
 * 主持人一定是参会人员，不允许删除
 */
const changeMeetingJoinUserIds = (val: CascaderValue | CascaderValue[]) => {
  let defaultHostUserId = []
  if (Array.isArray(props.form.hostUserId)) {
    defaultHostUserId = props.form.hostUserId
  } else {
    defaultHostUserId = findCascadePaths(props.userSelectList, [
      props.form.hostUserId,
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
  props.form.meetingJoinUserIds = uniqueMeetingJoinUserIds.map((e) => toRaw(e))
}

/**
 * 抄送人员不允许删除
 */
const changeApplyCopyUserIds = (val: CascaderValue | CascaderValue[]) => {
  const defaultApplyCopyUserIds = findCascadePaths(
    props.userSelectList,
    props.form.roomDetails.applyCopyUserIds
  )

  const newApplyCopyUserIds = [
    ...defaultApplyCopyUserIds,
    ...(val as CascaderValue[]),
  ] as ArrayLike<CascaderValue[]>
  const uniqueApplyCopyUserIds = uniqBy(
    newApplyCopyUserIds,
    (item: CascaderValue[]) => item[item.length - 1]
  )
  props.form.applyCopyUserIds = uniqueApplyCopyUserIds.map((e) => toRaw(e))
}

watch(
  () => props.form.roomDetails?.id,
  () => {
    // 会议室变化的时候，重置默认抄送人
    if (props.form.roomDetails?.id) {
      changeApplyCopyUserIds([])
      ElMessage.success('会议发生变化，默认抄送人院已重置')
    }
  }
)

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

const deptList = ref<CascaderProps[]>([])
const getDeptList = async () => {
  const { status, info } = await deptListApi()
  if (status) {
    deptList.value = info.map((item) => ({
      label: item.deptName,
      value: item.id,
      key: item.id,
    }))
  }
}
onMounted(() => {
  getDeptList()
})

const openConferenceRoomItemList = () => {
  eventbus.$emit('updateRoomList')
  eventbus.$emit('openConferenceRoomItemList')
  setTimeout(() => {
    eventbus.$emit('setTimeRange')
  }, 100)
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

defineExpose({
  validate: (callback: (valid: boolean) => void) => {
    formRef.value.validate(callback)
  },
  clearValidate: () => {
    formRef.value?.clearValidate()
  },
})
</script>

<style lang="scss" scoped>
:deep(.el-form) {
  max-height: calc(80vh - 160px);
  overflow-y: auto;
}
</style>
