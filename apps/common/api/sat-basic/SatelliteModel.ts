import axios from '../../utils/request'
// 类型定义
import type {
  Constellation,
  DingRobot,
  ParamGroup,
  ParamRule,
  Satellite,
  SatelliteGroup,
  SatelliteInfo,
  TelemetryPlan,
} from './types/SatelliteModelTypes'

export default {
  /**
   * 获取卫星列表
   * @param params 查询参数
   * @param params.constellationId 星座ID
   * @param params.cnName 卫星中文名称
   * @returns 卫星列表
   */
  getSatelliteList(params: { constellationId?: string; cnName?: string }) {
    return axios.post<Satellite[]>(`/sat-basic/satellite/list`, {
      condition: JSON.stringify(params),
    })
  },

  /**
   * 获取星座列表
   * @returns 星座列表
   */
  getConstellationList() {
    return axios.post<Constellation[]>(
      `/sat-basic/constellation/queryAllConstellation`,
      {}
    )
  },

  /**
   * 查询卫星绑定的钉钉机器人
   * @param satelliteId 卫星ID
   * @returns 机器人关联信息
   */
  getSatelliteRobotInfo(params: { satelliteId?: string }) {
    return axios.post<DingRobot[]>(
      `/sat-basic/satelliteDingRobot/listRelation`,
      params
    )
  },
  /**
   *  获取卫星指令虚拟信道识别字
   * @param: satelliteId 卫星ID
   */
  getInstructionVirtualChannel(satelliteId: string) {
    return axios.postJson<string>(
      `/sat-basic/satellite/getInstructionVirtualChannel`,
      { satelliteId }
    )
  },

  /**
   * 新增或修改卫星信息
   * @param params 卫星数据
   * @returns 操作结果
   */
  addOrUpdateSatellite(params: Satellite) {
    return axios.postJson<boolean>(
      `/sat-basic/satellite/updateSatellite`,
      params
    )
  },

  /**
   * 上传卫星图片
   * @param form 图片表单数据
   * @returns 图片URL
   */
  updateSatellitePicture(form: FormData) {
    return axios.postFile<string>(`/sat-basic/satellite/updateAvatar`, form)
  },

  /**
   * 建立卫星与机器人关联
   * @param params 关联参数
   * @returns 操作结果
   */
  addRelation(params: { satelliteId: string; rRobotId: string }) {
    return axios.postJson<boolean>(
      `/sat-basic/satelliteDingRobot/addRelation`,
      params
    )
  },

  /**
   * 更新钉钉机器人信息
   * @param params 机器人数据
   * @returns 操作结果
   */
  addOrUpdateRobot(params: DingRobot) {
    return axios.post<boolean>(`/sat-basic/dingRobot/saveOrUpdate`, {
      condition: JSON.stringify(params),
    })
  },

  /**
   * 批量修改卫星状态
   * @param params 状态参数
   * @param params.satelliteIds 卫星ID列表
   * @param params.status 目标状态
   * @returns 操作结果
   */
  toggleSatelliteStatus(params: { satelliteIds: string[]; status: number }) {
    return axios.post<boolean>(
      `/sat-basic/satellite/toggleSatelliteStatusBatch`,
      params
    )
  },

  /**
   * 批量删除卫星
   * @param params 删除参数
   * @param params.satelliteIds 卫星ID列表
   * @returns 操作结果
   */
  delSatellite(params: { satelliteIds: string[] }) {
    return axios.post<boolean>(`/sat-basic/satellite/deleteInfo`, {
      bSatelliteIds: params.satelliteIds,
    })
  },

  /**
   * 查询星座卫星分组信息
   * @returns 卫星分组数据
   */
  querySatelliteGroup(type: number) {
    return axios.post<SatelliteGroup[]>(
      `/sat-basic/satellite/querySatelliteGroup`,
      { type }
    )
  },

  /**
   * 获取卫星遥测参数组
   * @param satelliteId 卫星ID
   * @returns 参数组列表
   */
  queryParamGroup(satelliteId?: string) {
    return axios.post<ParamGroup[]>(`/sat-basic/satellite/queryParamGroup`, {
      satelliteId,
    })
  },

  /**
   * 获取星座参数组信息
   * @returns 星座参数数据
   */
  queryConstellationParamGroup() {
    return axios.post<ParamGroup[]>(
      `/sat-basic/satellite/queryConstellationParamGroup`,
      {}
    )
  },

  /**
   * 获取卫星过境计划
   * @param satelliteId 卫星ID
   * @returns 过境计划数据
   */
  telemetryPlan(satelliteId: string) {
    return axios.post<TelemetryPlan[]>(`/sat-basic/satellite/telemetryPlan`, {
      satelliteId,
    })
  },

  /**
   * 获取最近过境计划
   * @param satelliteId 卫星ID
   * @returns 过境计划数据
   */
  preTelemetryPlan(satelliteId: string) {
    return axios.post<TelemetryPlan>(`/sat-basic/satellite/preTelemetryPlan`, {
      satelliteId,
    })
  },

  /**
   * 获取卫星属性信息
   * @param satelliteId 卫星ID
   * @returns 卫星属性数据
   */
  getSatelliteInfo(satelliteId: string) {
    return axios.post<SatelliteInfo>(
      `/sat-basic/satellite/querySatelliteLifeTime`,
      {
        satelliteId,
      }
    )
  },

  /**
   * 分页查询参数规则
   * @param params 查询参数
   * @param params.satelliteId 卫星ID
   * @param params.size 每页数量
   * @param params.current 当前页码
   * @returns 分页结果
   */
  queryAllRule(params: { satelliteId: string; size: number; current: number }) {
    return axios.post<any>(`/sat-basic/paramRule/queryAllRule`, params)
  },

  /**
   * 保存参数规则
   * @param params 规则数据
   * @returns 操作结果
   */
  saveOrUpdateParamRule(params: ParamRule) {
    return axios.postJson<boolean>(
      `/sat-basic/paramRule/saveOrUpdateParamRule`,
      params
    )
  },

  /**
   * 删除参数规则
   * @param ids 规则ID列表
   * @returns 操作结果
   */
  deleteParamRule(ids: string[]) {
    return axios.post<boolean>(`/sat-basic/paramRule/deleteParamRule`, { ids })
  },
}
