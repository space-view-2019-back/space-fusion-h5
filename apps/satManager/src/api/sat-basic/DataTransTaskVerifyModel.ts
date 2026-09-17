import type { DataTransTaskVerifyVO } from '@/api/generated/sat-basic/models/data-trans-task-verify-vo'
import request from '@/utils/request'

const SERVICE_PREFIX = '/sat-basic/dataTransTaskVerify'

export interface VerifyParams {
  file: File
  startTime: string
  endTime: string
  sendDingTalk?: boolean
}

export default {
  /**
   * 数传圈次核对（上传 Excel）
   * OpenAPI 将 file 标为 query，实际按 multipart 上传
   */
  verify(params: VerifyParams) {
    const form = new FormData()
    form.append('file', params.file)
    const query = new URLSearchParams({
      startTime: params.startTime,
      endTime: params.endTime,
      sendDingTalk: String(params.sendDingTalk ?? false),
    })
    return request.postFile<{
      status?: boolean
      code?: number
      msg?: string
      info?: DataTransTaskVerifyVO
    }>(`${SERVICE_PREFIX}/verify?${query.toString()}`, form, undefined, {
      headers: { 'content-type': 'multipart/form-data' },
      timeout: 180000,
    })
  },

  getSatelliteCodeMapping() {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/getSatelliteCodeMapping`,
      {}
    )
  },

  getSatelliteNameMapping() {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/getSatelliteNameMapping`,
      {}
    )
  },

  /** 更新卫星代号映射，body 为 { [原始代号]: 系统代号 } */
  updateSatelliteCodeMapping(mapping: Record<string, string>) {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/updateSatelliteCodeMapping`,
      mapping
    )
  },

  /** 更新卫星名称映射，body 为 { [原始名称]: 系统名称 } */
  updateSatelliteNameMapping(mapping: Record<string, string>) {
    return request.postJson<Record<string, string>>(
      `${SERVICE_PREFIX}/updateSatelliteNameMapping`,
      mapping
    )
  },
}
