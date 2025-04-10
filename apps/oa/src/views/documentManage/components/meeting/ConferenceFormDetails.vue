<template>
  <div class="flex flex-col gap-8 !text-[#27272a]">
    <div class="mt-8 flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">会议主题：</span>
      <span class="value">{{ form.subject }}</span>
    </div>
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">会议指引：</span>
      <span class="value">{{ form.topic }}</span>
    </div>
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">主持人：</span>
      <span class="value">{{ userMaps[form.hostUserId] }}</span>
    </div>
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">参会人员：</span>
      <span
        class="value"
        v-for="(id, index) in getMeetingJoinUserIds"
        :key="id"
      >
        {{ userMaps[id] }}
        <span v-if="index !== getMeetingJoinUserIds.length - 1">、</span>
      </span>
    </div>
    <div class="flex flex-wrap gap-2" v-if="form.collaboratorUserIds">
      <span class="label font-bold text-nowrap">协作人员：</span>
      <span
        class="value"
        v-for="(id, index) in getCollaboratorUserIds"
        :key="id"
      >
        {{ userMaps[id] }}
        <span v-if="index !== getCollaboratorUserIds.length - 1">、</span>
      </span>
    </div>
    <!-- 承办部门 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">承办部门：</span>
      <span class="value">{{ deptMaps[form.chargeDeptId] }}</span>
    </div>
    <!-- 抄送人员 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">抄送人员：</span>
      <span class="value" v-for="(id, index) in getApplyCopyUserIds" :key="id">
        {{ userMaps[id] }}
        <span v-if="index !== getApplyCopyUserIds.length - 1">、</span>
      </span>
    </div>
    <!-- 通知方式 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">通知方式：</span>
      <span class="value">{{ notifyWayMaps[form.notifyWay] }}</span>
    </div>
    <!-- 通知时机 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">通知时机：</span>
      <span class="value" v-for="(id, index) in getWarnWays" :key="id">
        {{ warnWayMaps[id] }}
        <span v-if="index !== getWarnWays.length - 1">、</span>
      </span>
    </div>
    <!-- 涉密会议 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">涉密会议：</span>
      <span class="value">{{ form.whetherInSecret ? '是' : '否' }}</span>
    </div>
    <!-- 是否报批 -->
    <div class="flex flex-wrap gap-2" v-if="form.whetherInSecret">
      <span class="label font-bold text-nowrap">是否报批：</span>
      <span class="value">{{ form.whetherReportApply ? '是' : '否' }}</span>
    </div>
    <!-- 内网视频会议 -->
    <div class="flex flex-wrap gap-2" v-if="form.whetherInSecret">
      <span class="label font-bold text-nowrap">内网视频会议：</span>
      <span class="value">{{ form.whetherVideo ? '是' : '否' }}</span>
    </div>
    <!-- 视频双流联调类型 -->
    <div
      class="flex flex-wrap gap-2"
      v-if="form.whetherInSecret && form.whetherVideo"
    >
      <span class="label font-bold text-nowrap">视频双流联调类型：</span>
      <span class="value">
        {{ doubleStreamTypeMaps[form.doubleStreamType] }}
      </span>
    </div>
    <!-- 视频双流联调时间 -->
    <div
      class="flex flex-wrap gap-2"
      v-if="form.whetherInSecret && form.whetherVideo"
    >
      <span class="label font-bold text-nowrap">视频双流联调时间：</span>
      <span class="value">{{ form.unionDebugTime }}</span>
    </div>
    <!-- 会议室信息 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">会议室名称：</span>
      <span class="value">{{ roomDetail?.bmeetingRoom?.name }}</span>
    </div>
    <!-- 联调记录 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">联调记录：</span>
      <span class="value">{{ unionDebugTypeMaps[form.unionDebugType] }}</span>
    </div>
    <!-- 院信息中心对接联调 start -->
    <div
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      v-if="form.unionDebugType === 1"
    >
      <!-- 联调时间 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">联调时间：</span>
        <span class="value">{{ form.unionDebugTime }}</span>
      </div>
      <!-- 开会时间 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">开会时间：</span>
        <span class="value">{{ form.startTime }} - {{ form.endTime }}</span>
      </div>
      <!-- 会议名称 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">会议名称：</span>
        <span class="value">{{ form.subject }}</span>
      </div>
      <!-- 会议密级 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">会议密级：</span>
        <span class="value">{{ unionDebugInfo.secretLevel }}</span>
      </div>
      <!-- 双流情况 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">双流情况：</span>
        <span class="value">
          {{ doubleStreamTypeMaps[unionDebugInfo.doubleStreamType] }}
        </span>
      </div>
      <!-- 会议室（数量） -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">会议室（数量）：</span>
        <span class="value">{{ unionDebugInfo.roomCount }}</span>
      </div>
      <!-- 深圳会议室地点及名称 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">深圳会议室地点及名称：</span>
        <span class="value">{{ unionDebugInfo.szLocationAndRoomName }}</span>
      </div>
      <!-- 深圳联系人及电话 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">深圳联系人及电话：</span>
        <span class="value">{{ unionDebugInfo.szContactNameAndPhone }}</span>
      </div>
      <!-- 对方会议室地点及名称 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">深圳东发联系人及电话：</span>
        <span class="value">
          {{ unionDebugInfo.counterpartLocationAndRoomName }}
        </span>
      </div>
      <!-- 对方联系人及电话 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">对方联系人及电话：</span>
        <span class="value">
          {{ unionDebugInfo.counterpartContactAndPhone }}
        </span>
      </div>
      <!-- 是否连参会人员设备 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">是否连参会人员设备：</span>
        <span class="value">
          {{ unionDebugInfo.deviceConnection ? '是' : '否' }}
        </span>
      </div>
    </div>
    <!-- 院信息中心对接联调 end -->
    <!-- 深研院对接联调 start -->
    <div
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      v-if="form.unionDebugType === 2"
    >
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">联调时间：</span>
        <span class="value">{{ form.unionDebugTime }}</span>
      </div>
      <!-- 开会时间 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">开会时间：</span>
        <span class="value">{{ form.startTime }} - {{ form.endTime }}</span>
      </div>
      <!-- 会议名称 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">会议名称：</span>
        <span class="value">{{ form.subject }}</span>
      </div>
      <!-- 会议密级 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">会议密级：</span>
        <span class="value">{{ unionDebugInfo.secretLevel }}</span>
      </div>
      <!-- 双流情况 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">双流情况：</span>
        <span class="value">
          {{ doubleStreamTypeMaps[unionDebugInfo.doubleStreamType] }}
        </span>
      </div>
      <!-- 参会人数 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">参会人数：</span>
        <span class="value">{{ unionDebugInfo.participantNumber }}</span>
      </div>
      <!-- 是否需要桌签 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">是否需要桌签：</span>
        <span class="value">
          {{ unionDebugInfo.needDeskSign ? '是' : '否' }}
        </span>
      </div>
      <!-- 深圳东方红联系人及电话 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">
          深圳东方红联系人及电话：
        </span>
        <span class="value">{{ unionDebugInfo.szContactNameAndPhone }}</span>
      </div>
    </div>
    <!-- 深研院对接联调 end -->
    <!-- 是否上级领导来访 start -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">是否上级领导来访：</span>
      <span class="value">
        {{ form.whetherSuperiorLeadersVisit ? '是' : '否' }}
      </span>
    </div>
    <div
      class="rounded-lg bg-(--fill-base) p-4 pl-12"
      v-if="form.whetherSuperiorLeadersVisit"
    >
      <!-- 接待单位 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">接待单位：</span>
        <span class="value">{{ receptionInfo.hostUnit }}</span>
      </div>
      <!-- 接待人员 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">接待人员：</span>
        <span class="value">{{ receptionInfo.receptionPerson }}</span>
      </div>
      <!-- 来访事由 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">来访事由：</span>
        <span class="value">{{ receptionInfo.visitReason }}</span>
      </div>
      <!-- 来访单位 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">来访单位：</span>
        <span class="value">{{ receptionInfo.visitorUnit }}</span>
      </div>
      <!-- 来访人员 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">来访人员：</span>
        <span class="value">{{ receptionInfo.visitorName }}</span>
      </div>
      <!-- 来访时间 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">来访时间：</span>
        <span class="value">{{ receptionInfo.visitTime }}</span>
      </div>
      <!-- 接待地点 -->
      <div class="flex flex-wrap gap-2">
        <span class="label font-bold text-nowrap">接待地点：</span>
        <span class="value">{{ receptionInfo.receptionLocation }}</span>
      </div>
    </div>
    <!-- 是否上级领导来访 end -->
    <!-- 备注 -->
    <div class="flex flex-wrap gap-2">
      <span class="label font-bold text-nowrap">备注：</span>
      <span class="value">{{ form.remark }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, PropType, ref, shallowRef } from 'vue'

import { ElMessage } from 'element-plus'

import { recursiveTree } from '@monorepo/utils'

import {
  getMeetingRoomDetailApi,
  listPageApi,
} from '@/api/oa-official-manage/meetingRoom'
import {
  MeetingRoomItem,
  MeetingRoomItemTransform,
} from '@/api/oa-official-manage/types/meetingRoomType'
import { deptListApi } from '@/api/sat-basic/dept'
import { selectUserListRES } from '@/api/sat-basic/types/UserModelTypes'
import { getUserSelectList } from '@/api/sat-basic/UserModel'

const props = defineProps({
  form: {
    type: Object,
    default: () => {},
  },
})
const userMaps = shallowRef<Record<string, string>>({})
const userSelectList = shallowRef<selectUserListRES>([])

const getMeetingJoinUserIds = computed(() => {
  try {
    return JSON.parse(props.form.meetingJoinUserIds)
  } catch (error) {
    return []
  }
})
const getCollaboratorUserIds = computed(() => {
  try {
    return JSON.parse(props.form.collaboratorUserIds)
  } catch (error) {
    return []
  }
})
const getApplyCopyUserIds = computed(() => {
  try {
    return JSON.parse(props.form.applyCopyUserIds)
  } catch (error) {
    return []
  }
})
const getWarnWays = computed(() => {
  try {
    return JSON.parse(props.form.warnWays)
  } catch (error) {
    return []
  }
})

const unionDebugInfo = computed(() => {
  try {
    return JSON.parse(props.form.unionDebugInfo)
  } catch (error) {
    return {}
  }
})

const receptionInfo = computed(() => {
  try {
    return JSON.parse(props.form.receptionInfo)
  } catch (error) {
    return {}
  }
})
/**
 * 获取所有用户级联列表
 */
const getAllUserMap = async () => {
  const { status, info } = await getUserSelectList()
  if (status) {
    userSelectList.value = info
    const maps: Record<string, string> = {}
    recursiveTree(info, (option) => {
      if (option.key) {
        maps[option.value] = option.label
      }
    })
    userMaps.value = maps
  }
}
getAllUserMap()

const deptMaps = shallowRef<Record<string, string>>({})
const getDeptList = async () => {
  const { status, info } = await deptListApi()
  if (status) {
    const maps: Record<string, string> = {}
    info.forEach((item) => {
      maps[item.id] = item.deptName
    })
    deptMaps.value = maps
  }
}
getDeptList()

const notifyWayMaps: Record<number, string> = {
  0: '钉钉通知',
}
const warnWayMaps: Record<number, string> = {
  1: '提前15分钟',
  2: '提前30分钟',
  3: '提前1小时',
  4: '提前2小时',
  5: '提前1天',
  6: '提前2天',
}

const doubleStreamTypeMaps: Record<number, string> = {
  0: '无双流',
  1: '接收双流',
  2: '发送双流',
}

const unionDebugTypeMaps: Record<number, string> = {
  0: '无需记录',
  1: '院信息中心对接联调',
  2: '深研院对接联调',
}

const roomList = ref<MeetingRoomItemTransform[]>([])
const getRoomList = async () => {
  const { status, info } = await listPageApi({
    current: 1,
    size: 100,
  })
  if (status) {
    roomList.value = info.records.map((item) => ({
      ...item,
      startTime: '',
      endTime: '',
      responsibleUserIds: JSON.parse(item.responsibleUserIds || '[]'),
      applyUserIds: JSON.parse(item.applyUserIds || '[]'),
      applyCopyUserIds: JSON.parse(item.applyCopyUserIds || '[]'),
      meetingRoomDeviceIds: JSON.parse(item.meetingRoomDeviceIds || '[]'),
      serviceStaffUserIds: JSON.parse(item.serviceStaffUserIds || '[]'),
    }))
  }
}
getRoomList()

const roomDetail = ref<any>()

const getRoomDetail = async (meetingRoomId: string) => {
  const { status, info } = await getMeetingRoomDetailApi(meetingRoomId)
  if (status) {
    roomDetail.value = info
  }
}

onMounted(() => {
  getRoomDetail(props.form.meetingRoomId)
})
</script>
<style lang="scss" scoped>
.label {
  color: #3f3f46;
  font-size: 12rem !important;
}

.value {
  color: #27272a;
  font-size: 12rem !important;
}
</style>
