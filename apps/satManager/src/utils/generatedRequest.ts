/**
 * API 客户端统一导出
 * 提供配置好的 API 实例，使用 openapi-generator 生成的代码
 */
// 导入 sat-basic 模块的 API
import axios from 'axios'

// 导入必要的类型和工具
import { ElMessage } from 'element-plus'

import { clearToken, getToken, redirectToAuthCenter } from '@monorepo/auth'

import {
  AuthRangeControllerApi,
  Configuration as BasicConfiguration,
  ChannelDataControllerApi,
  ConstellationControllerApi,
  CustomDictControllerApi,
  DataTransmissionTaskControllerApi,
  DingControllerApi,
  HtqgkclParamControllerApi,
  ImagingTaskControllerApi,
  InstructionControllerApi,
  InstructionGroupControllerApi,
  ParamControllerApi,
  ParamImageControllerApi,
  ParamReportApi,
  ProviderControllerApi,
  SatelliteControllerApi,
  SatelliteExtControllerApi,
  // SatelliteStationControllerApi,
  SatelliteUnitControllerApi,
  SatelliteUnitTotalControllerApi,
  StationControllerApi,
  TargetRegionControllerApi,
  TaskDataControllerApi,
  TaskPlanControllerApi,
  TelemetryPlanControllerApi,
  UserSequenceControllerApi,
  WatchRuleControllerApi,
} from '@/api/generated/sat-basic'
// 导入 sat-information 模块的 API
import {
  DingRobotControllerApi,
  Configuration as InformationConfiguration,
  ProviderControllerApi as InformationProviderControllerApi,
  MemoryControllerApi,
  TcpServiceControllerApi,
} from '@/api/generated/sat-information'
// 导入 sat-instruction 模块的 API
import {
  InstructionApplicationControllerApi,
  Configuration as InstructionConfiguration,
  InstructionControllerApi as InstructionControllerApiInstruction,
  InstructionLogControllerApi,
  InstructionQueueControllerApi,
  InstructionRuleControllerApi,
  InstructionTemplateControllerApi,
} from '@/api/generated/sat-instruction'
// 导入 sat-space-dynamics 模块的 API
import {
  AlnesOrbitCalcControllerApi,
  CesiumControllerApi,
  GnssOrbitDeterminateControllerApi,
  OrbitControllerApi,
  OrekitControllerApi,
  PropagateControllerApi,
  SatelliteFormationParamControllerApi,
  SatellteRaanConfigControllerApi,
  Configuration as SpaceDynamicsConfiguration,
  TleControllerApi,
} from '@/api/generated/sat-space-dynamics'
// 导入 sat-telemetry-statistics 模块的 API
import {
  AlnesOrbitCtlControllerApi,
  PackageDataControllerApi,
  ParamDataControllerApi,
  Configuration as TelemetryConfiguration,
} from '@/api/generated/sat-telemetry-statistics'
import { useAppStore } from '@/store'

import request from './request'

// 获取基础 URL
const baseURL = request.service.defaults.baseURL || ''

// 创建不带 baseURL 的 axios 实例（继承拦截器但允许使用 basePath）
const axiosInstance = axios.create({
  timeout: 50000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' },
})

// 复制请求拦截器 - 添加 token
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = getToken()
    if (accessToken) {
      config.headers.Authorization = accessToken
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 为生成的 API 创建新的响应拦截器
// 注意：这里返回完整的 response 对象，而不是 response.data
// 这样可以保持与 OpenAPI 生成的类型定义一致
const centerUrl = import.meta.env.PROD
  ? window.location.origin
  : import.meta.env.VITE_AUTH_CENTER_URL

const exportUrl = [
  'alnesOrbitCalc/downloadOrbitListenExcel',
  'alnesOrbitCalc/downloadOrbitTxt',
  'alnesOrbitCalc/downloadCtlFile',
  'taskData/fileDownload',
]

axiosInstance.interceptors.response.use(
  (response) => {
    if (response.request?.responseType === 'blob') {
      return response
    }

    if (exportUrl.find((e) => response.config.url?.includes(e))) {
      return response
    }

    // 处理错误码，但仍然返回完整的 response
    const { code, msg } = response.data
    if (code === 404) {
      ElMessage.error('资源不存在')
    } else if (code === 403) {
      ElMessage.error('权限不足，请联系管理员')
    } else if (code === 503) {
      ElMessage.error('服务器繁忙，请稍后再试')
    } else if (code === 20011) {
      // 需要重新登录
      clearToken()
      const appStore = useAppStore()
      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: true,
        systemId: appStore.systemId,
      })
    } else if (code !== 200) {
      ElMessage.error('请求失败，' + (msg ? msg : `状态码：${code}`))
    }
    // 返回完整的 response，保持类型一致性
    return response
  },
  (error) => {
    return Promise.reject(error.message)
  }
)

// 创建 sat-basic 模块的 API 配置
const basicApiConfiguration = new BasicConfiguration({
  // 设置完整的微服务路径（包含基础 URL + 微服务名称）
  basePath: `${baseURL}/sat-basic`,
})

// 创建 sat-telemetry-statistics 模块的 API 配置
const telemetryApiConfiguration = new TelemetryConfiguration({
  // 设置完整的微服务路径（包含基础 URL + 微服务名称）
  basePath: `${baseURL}/sat-telemetry-statistics`,
})

// 创建 sat-information 模块的 API 配置
const informationApiConfiguration = new InformationConfiguration({
  // 设置完整的微服务路径（包含基础 URL + 微服务名称）
  basePath: `${baseURL}/sat-information`,
})

// 创建 sat-instruction 模块的 API 配置
const instructionApiConfiguration = new InstructionConfiguration({
  // 设置完整的微服务路径（包含基础 URL + 微服务名称）
  basePath: `${baseURL}/sat-instruction`,
})

// 创建 sat-space-dynamics 模块的 API 配置
const spaceDynamicsApiConfiguration = new SpaceDynamicsConfiguration({
  // 设置完整的微服务路径（包含基础 URL + 微服务名称）
  basePath: `${baseURL}/sat-space-dynamics`,
})

// ==================== sat-basic 模块 API 实例 ====================

export const paramReoirtApi = new ParamReportApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const authRangeApi = new AuthRangeControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const channelDataApi = new ChannelDataControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const constellationApi = new ConstellationControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const customDictApi = new CustomDictControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const dataTransmissionTaskApi = new DataTransmissionTaskControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const dingApi = new DingControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const htqgkclParamApi = new HtqgkclParamControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const imagingTaskApi = new ImagingTaskControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const instructionApi = new InstructionControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const instructionGroupApi = new InstructionGroupControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const paramApi = new ParamControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const paramImageApi = new ParamImageControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const providerApi = new ProviderControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const satelliteApi = new SatelliteControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const satelliteExtApi = new SatelliteExtControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

// export const satelliteStationApi = new SatelliteStationControllerApi(
//   basicApiConfiguration,
//   undefined,
//   axiosInstance
// )

export const satelliteUnitApi = new SatelliteUnitControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const satelliteUnitTotalApi = new SatelliteUnitTotalControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const stationApi = new StationControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const targetRegionApi = new TargetRegionControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const taskDataApi = new TaskDataControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const taskPlanApi = new TaskPlanControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const telemetryPlanApi = new TelemetryPlanControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const userSequenceApi = new UserSequenceControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

export const watchRuleApi = new WatchRuleControllerApi(
  basicApiConfiguration,
  undefined,
  axiosInstance
)

// ==================== sat-telemetry-statistics 模块 API 实例 ====================
export const alnesOrbitCtlApi = new AlnesOrbitCtlControllerApi(
  telemetryApiConfiguration,
  undefined,
  axiosInstance
)

export const packageDataApi = new PackageDataControllerApi(
  telemetryApiConfiguration,
  undefined,
  axiosInstance
)

export const paramDataApi = new ParamDataControllerApi(
  telemetryApiConfiguration,
  undefined,
  axiosInstance
)

// ==================== sat-information 模块 API 实例 ====================
export const dingRobotApi = new DingRobotControllerApi(
  informationApiConfiguration,
  undefined,
  axiosInstance
)

export const memoryApi = new MemoryControllerApi(
  informationApiConfiguration,
  undefined,
  axiosInstance
)

export const informationProviderApi = new InformationProviderControllerApi(
  informationApiConfiguration,
  undefined,
  axiosInstance
)

export const tcpServiceApi = new TcpServiceControllerApi(
  informationApiConfiguration,
  undefined,
  axiosInstance
)

// ==================== sat-instruction 模块 API 实例 ====================
export const instructionApplicationApi =
  new InstructionApplicationControllerApi(
    instructionApiConfiguration,
    undefined,
    axiosInstance
  )

export const instructionControllerApiInstruction =
  new InstructionControllerApiInstruction(
    instructionApiConfiguration,
    undefined,
    axiosInstance
  )

export const instructionLogApi = new InstructionLogControllerApi(
  instructionApiConfiguration,
  undefined,
  axiosInstance
)

export const instructionQueueApi = new InstructionQueueControllerApi(
  instructionApiConfiguration,
  undefined,
  axiosInstance
)

export const instructionRuleApi = new InstructionRuleControllerApi(
  instructionApiConfiguration,
  undefined,
  axiosInstance
)

export const instructionTemplateApi = new InstructionTemplateControllerApi(
  instructionApiConfiguration,
  undefined,
  axiosInstance
)

// ==================== sat-space-dynamics 模块 API 实例 ====================
export const cesiumApi = new CesiumControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const gnssOrbitDeterminateApi = new GnssOrbitDeterminateControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const orekitApi = new OrekitControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const orbitApi = new OrbitControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const propagateApi = new PropagateControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const AlnesOrbitCalcApi = new AlnesOrbitCalcControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const satelliteFormationParamApi =
  new SatelliteFormationParamControllerApi(
    spaceDynamicsApiConfiguration,
    undefined,
    axiosInstance
  )

export const satellteRaanConfigApi = new SatellteRaanConfigControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)

export const tleApi = new TleControllerApi(
  spaceDynamicsApiConfiguration,
  undefined,
  axiosInstance
)
