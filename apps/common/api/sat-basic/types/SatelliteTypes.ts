export interface TotalInfoRES {
  runCount: number
  runTime: string
  satelliteList: satellite[]
  totalCount: number
  totalTime: string
}

interface satellite {
  cnName: string
  avatar: string
}

/**
 * 卫星查询
 */
export interface SatelliteQuery {
  /**
   * 卫星名称
   */
  cnName?: string
  /**
   * 星座ID
   */
  constellationId?: string
}

export interface SatelliteDetails {
  avatar?: string
  /**
   * 美国航天部队分配给卫星的目录号
   */
  catalogNumber?: string
  /**
   * 主任设计师
   */
  chiefDesigner?: string[] | string
  /**
   * 卫星名称（中文）
   */
  cnName?: string
  /**
   * 卫星所属星座ID,对应b_constellation表
   */
  constellationId?: string
  description?: string
  /**
   * 卫星名称（英文）
   */
  enName?: string
  /**
   * 主键-int8雪花算法
   */
  id?: string
  /**
   * 发射时间
   */
  launchTime?: string
  /**
   * 卫星寿命(年)
   */
  lifeYear?: string
  /**
   * 运管负责人
   */
  operationsManager?: string
  /**
   * 轨道倾角
   */
  orbitDip?: string
  /**
   * 轨道高度
   */
  orbitHeight?: string
  /**
   * 机器人数目
   */
  robotCount?: number
  satelliteExpInfo: SatelliteExpInfo
  /**
   * 卫星识别码
   */
  signCode?: string
  /**
   * 排序 越小越在前
   */
  sort?: number
  /**
   * 地面站分配给卫星的目录号
   */
  stationCatalogNumber?: string
  /**
   * 站点数目
   */
  stationCount?: number
  stationIdList?: string[]
  /**
   * 是否启用(t-启动 f-禁用)
   */
  status?: boolean
  updateTime?: string
  [property: string]: any
}

/**
 * SatelliteExpInfo
 */
export interface SatelliteExpInfo {
  /**
   * 出厂参数
   */
  factoryParameters: FactoryParameters
  /**
   * 在轨参数
   */
  inOrbit: InOrbit
  /**
   * 轨控参数
   */
  orbitControl: OrbitControl
  [property: string]: any
}

/**
 * 出厂参数
 *
 * FactoryParameters
 */
export interface FactoryParameters {
  /**
   * 气阻系数
   */
  dragCoefficient?: string
  /**
   * 燃料质量
   */
  fuelMass?: string
  /**
   * 卫星净重
   */
  satelliteWeight?: string
  /**
   * 光压面积
   */
  solarPressureArea?: string
  /**
   * 光压系数
   */
  solarPressureCoefficient?: string
  /**
   * 任务描述
   */
  taskDescription?: string
  /**
   * 迎风面积
   */
  windwardArea?: string
  [property: string]: any
}

/**
 * 在轨参数
 *
 * InOrbit
 */
export interface InOrbit {
  /**
   * 国内编码
   */
  domesticCode?: string
  /**
   * 轨道描述
   */
  orbitDescription?: string
  /**
   * TLE编码
   */
  tleCode?: string
  [property: string]: any
}

/**
 * 轨控参数
 *
 * OrbitControl
 */
export interface OrbitControl {
  /**
   * 推进连续工作时长
   */
  continuousOperationTime?: string
  /**
   * 每轨可提供
   */
  numberOfPropulsion?: string
  /**
   * 剩余总冲
   */
  remainingImpulse?: string
  /**
   * 备注
   */
  remark?: string
  /**
   * 推力
   */
  thrust?: string
  /**
   * 可变轨能力
   */
  variableOrbitCapability?: string
  [property: string]: any
}
