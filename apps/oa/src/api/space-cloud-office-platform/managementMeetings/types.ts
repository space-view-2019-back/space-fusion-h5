export interface GetMeetingListData {
  subject?: number | string
  startTime?: number | string
  endTime?: number | string
  whetherAboutMe: boolean
  currentUserId?: number | string
  current?: number | string
  size?: number | string
  audioMeeting?: boolean // 是否是AI语音会议
}

/**
 * 会议管理 - 查询会议列表
 */
export interface GetMeetingListRES {
  countId?: string
  current?: number
  /**
   * 与我相关的我的id
   */
  currentUserId?: number
  /**
   * 会议结束时间
   */
  endTime?: string
  maxLimit?: number
  optimizeCountSql?: boolean
  optimizeJoinOfCountSql?: boolean
  orders?: OrderItem[]
  records?: MeetingRoomVo[]
  searchCount?: boolean
  size?: number
  /**
   * 会议开始时间
   */
  startTime?: string
  /**
   * 会议主题
   */
  subject?: string
  total?: number
  /**
   * 是否与我相关
   */
  whetherAboutMe?: boolean
}

/**
 * com.baomidou.mybatisplus.core.metadata.OrderItem
 *
 * OrderItem
 */
export interface OrderItem {
  asc?: boolean
  column?: string
  [property: string]: any
}

/**
 * com.ht.cloud.model.vo.meeting.MeetingRoomVo
 *
 * MeetingRoomVo
 */
export interface MeetingRoomVo {
  /**
   * 会议室默认抄送人id json数组
   */
  applyCopyUserIds?: string
  /**
   * 会议室审批人id json数组
   */
  applyUserIds?: string
  /**
   * 坐席人数
   */
  chairNum?: number
  /**
   * ID
   */
  id?: string
  /**
   * 内网ip地址
   */
  internalIpAddress?: string
  /**
   * 所在位置
   */
  location?: string
  /**
   * 设备id json数组
   */
  meetingRoomDeviceIds?: string
  /**
   * 会议列表
   */
  meetingVoList?: MeetingVo[]
  /**
   * 会议名称
   */
  name?: string
  /**
   * 会议室是否需要审批
   */
  needApply?: boolean
  /**
   * 会议室头像
   */
  pic?: string
  /**
   * 备注
   */
  remark?: string
  /**
   * 会议室责任人id json数组
   */
  responsibleUserIds?: string
  /**
   * 会议服务人员
   */
  serviceStaffUserIds?: string
  /**
   * 会议室状态
   */
  status?: MeetingStatus
  [property: string]: any
}

/**
 * <p>
 * 会议表
 * </p>
 *
 * MeetingVo
 */
export interface MeetingVo {
  /**
   * 会议结束时间
   */
  endTime?: string
  /**
   * id
   */
  id?: number
  /**
   * 会议室id
   */
  meetingRoomId?: number
  /**
   * 会议发起人
   */
  promoterUserId?: number
  /**
   * 会议开始时间
   */
  startTime?: string
  [property: string]: any
}

/**
 * 会议室状态
 */
export enum MeetingStatus {
  Forbidden = '0',
  On = '1',
}

/**
 * SaveMeetingDTO
 */
export interface SaveMeetingData {
  /**
   * 抄送人
   */
  applyCopyUserIds: string
  /**
   * 承办部门id
   */
  chargeDeptId?: number | string
  /**
   * 协作人user_ids json
   */
  collaboratorUserIds?: string
  /**
   * 视频双流类型
   */
  doubleStreamType?: DoubleStreamType
  /**
   * 会议结束时间
   */
  endTime: string
  /**
   * 主持人user_id
   */
  hostUserId: number | string
  /**
   * 会议id，数据更新使用
   */
  id?: number | string
  /**
   * 参会人UserId List
   */
  meetingJoinUserIdsList: number[] | string[]
  /**
   * 会议室id
   */
  meetingRoomId: number | string
  /**
   * 提醒方式 1钉钉通知
   */
  notifyWay: number
  /**
   * 会议流程信息
   */
  processDTO?: SaveMeetingProcessDTO
  /**
   * 备注
   */
  remark?: string
  /**
   * 会议开始时间
   */
  startTime: string
  /**
   * 会议状态
   */
  status?: Status
  /**
   * 会议主题
   */
  subject: string
  /**
   * 会议议题
   */
  topic: string
  /**
   * 联调信息json，由前端定义和存储
   */
  unionDebugInfo?: string
  /**
   * 联调信息DTO定义，只展示联调内容，传输数据序列化json传给unionDebugInfo
   */
  unionDebugMeetingRecordDTO?: UnionDebugMeetingRecordDTO
  /**
   * 联调时间
   */
  unionDebugTime?: string
  /**
   * 会议联调类型
   */
  unionDebugType?: UnionDebugType
  /**
   * 提醒时机
   */
  warnWayList?: string[] | number[]
  /**
   * 是否双流
   */
  whetherDoubleStream?: boolean
  /**
   * 是否涉密会议
   */
  whetherInSecret: boolean
  /**
   * 是否无纸化会议
   */
  whetherNoPaper: boolean
  /**
   * 是否需要报批
   */
  whetherReportApply?: boolean
  /**
   * 是否上级领导来访
   */
  whetherSuperiorLeadersVisit: boolean
  /**
   * 是否内网视频会议
   */
  whetherVideo: boolean
  [property: string]: any
}

/**
 * 视频双流类型
 */
export enum DoubleStreamType {
  NoDoubleStream = 0, // 不双流
  ReceiveDoubleStream = 1, // 接收双流
  SendDoubleStream = 2, // 发送双流
  ReceiveSendDoubleStream = 3, // 发送双流
}

/**
 * 提醒方式 1钉钉通知
 */
export enum NotifyWay {
  Dingding = 'DINGDING',
}

/**
 * 会议流程信息
 *
 * SaveMeetingProcessDTO
 */
export interface SaveMeetingProcessDTO {
  /**
   * 节点列表
   */
  nodeVos: ProcessNodeVo[]
  /**
   * 是否发送钉钉消息
   */
  sendDing?: boolean
  [property: string]: any
}

/**
 * com.ht.cloud.model.vo.ProcessNodeVo
 *
 * ProcessNodeVo
 */
export interface ProcessNodeVo {
  /**
   * 审批类型：0-会签 1-或签
   */
  applyType?: ApplyType
  /**
   * 处理人信息
   */
  handleInfos: UserBasicInfoVo[]
  /**
   * 节点ID
   */
  id: number
  /**
   * 节点名称
   */
  nodeName: string
  /**
   * 节点状态：    1-流程中    2-拒绝    3-完成';
   */
  nodeStatus?: NodeStatus
  /**
   * 节点输入类型
   */
  nodeType: NodeType
  /**
   * 是否必填
   */
  required?: boolean
  /**
   * 序号
   */
  sequence: number
  /**
   * 模板ID
   */
  templateId: number
  [property: string]: any
}

/**
 * 审批类型：0-会签 1-或签
 */
export enum ApplyType {
  AndApply = 'AND_APPLY',
  OrApply = 'OR_APPLY',
}

/**
 * com.sf.core.model.vo.user.UserBasicInfoVo
 *
 * UserBasicInfoVo
 */
export interface UserBasicInfoVo {
  /**
   * 头像
   */
  avatar?: string
  /**
   * 处理时间
   */
  department?: string
  /**
   * 钉钉ID
   */
  dingId?: string
  /**
   * 头像
   */
  id: number
  /**
   * 组长标识
   */
  leader?: boolean
  /**
   * 昵称
   */
  nickname?: string
  [property: string]: any
}

/**
 * 节点状态：    1-流程中    2-拒绝    3-完成';
 */
export enum NodeStatus {
  Completed = 'COMPLETED',
  InProgress = 'IN_PROGRESS',
  Rejected = 'REJECTED',
  Revoked = 'REVOKED',
  UnStart = 'UN_START',
}

/**
 * 节点输入类型
 */
export enum NodeType {
  ApplyDefault = 'APPLY_DEFAULT',
  ApplyMultiple = 'APPLY_MULTIPLE',
  ApplySingle = 'APPLY_SINGLE',
  CcUser = 'CC_USER',
  CustomJoinApply = 'CUSTOM_JOIN_APPLY',
  CustomJoinApplyNotify = 'CUSTOM_JOIN_APPLY_NOTIFY',
  Submitter = 'SUBMITTER',
}

/**
 * 会议状态
 */
export enum Status {
  Cancel = 'CANCEL',
  End = 'END',
  Normal = 'NORMAL',
  Submit = 'SUBMIT',
}

/**
 * 联调信息DTO定义，只展示联调内容，传输数据序列化json传给unionDebugInfo
 *
 * UnionDebugMeetingRecordDTO
 */
export interface UnionDebugMeetingRecordDTO {
  /**
   * 对方联系人
   */
  counterpartContact?: string
  /**
   * 对方会议室地点
   */
  counterpartLocation?: string
  /**
   * 对方联系电话
   */
  counterpartPhone?: string
  /**
   * 对方会议室名称
   */
  counterpartRoomName?: string
  /**
   * 是否连接参会设备（true/false）
   */
  deviceConnection?: boolean
  /**
   * 是否需要桌签（true/false）
   */
  needDeskSign?: boolean
  /**
   * 参会人数
   */
  participantNumber?: number
  /**
   * 使用会议室数量
   */
  roomCount?: number
  /**
   * 会议密级（示例值：绝密/机密/秘密）
   */
  secretLevel?: string
  /**
   * 深圳联系人姓名
   */
  szContactName?: string
  /**
   * 深圳联系电话
   */
  szContactPhone?: string
  /**
   * 深圳东方红联系人
   */
  szDongfanghongContact?: string
  /**
   * 深圳会议室地点
   */
  szLocation?: string
  /**
   * 深圳会议室名称
   */
  szRoomName?: string
  [property: string]: any
}

/**
 * 会议联调类型
 */
export enum UnionDebugType {
  AcademyInfoCenterDockingDebugging = 1, // 院信息中心对接联调
  NoRecord = 0, // 无记录
  ShenzhenAcademyDockingDebugging = 2, // 深研院对接联调
}

/**
 * QueryMeetingExportToSendDTO
 */
export interface excelExportData {
  /**
   * 会议结束时间
   */
  endTime?: string
  meetingStatusEnum?: MeetingStatusEnum
  /**
   * 会议开始时间
   */
  startTime?: string
}

export enum MeetingStatusEnum {
  Cancel = 0,
  ProcessCompleted = 1,
  Processing = 20,
  Reject = 30,
  Submit = 99,
}

export interface MeetingJoinUserConflictDetailVoList {
  subject: string
  startTime: string
  endTime: string
  createUserId: string
}

export interface JoinUserConflictRES {
  meetingJoinUserId: string
  meetingJoinUserName: string
  meetingJoinUserConflictDetailVoList: MeetingJoinUserConflictDetailVoList[]
}
