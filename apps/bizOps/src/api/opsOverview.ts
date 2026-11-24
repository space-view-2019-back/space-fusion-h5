import type {
  OpsKpiVO,
  OpsProjectTableQueryDTO,
  OpsProjectTableVO,
} from '@/api/generated/sat-biz-ops'
import { opsOverviewApi } from '@/utils/generatedRequest'

export type { OpsKpiVO, OpsProjectTableQueryDTO, OpsProjectTableVO }

type PageResult<T> = {
  records?: T[]
  total?: string | number
  current?: string | number
  size?: string | number
}

function unwrap<T>(res: { data: ResponseData<T> }): ResponseData<T> {
  return res.data
}

/** 经营管理总览 - 顶部 KPI */
export async function getOpsOverviewKpiApi(): Promise<
  ResponseData<OpsKpiVO>
> {
  return unwrap(
    await opsOverviewApi.opsOverviewControllerKpi()
  ) as ResponseData<OpsKpiVO>
}

/** 经营管理总览 - 项目总览明细分页 */
export async function getOpsOverviewProjectTableApi(
  data: OpsProjectTableQueryDTO
): Promise<ResponseData<PageResult<OpsProjectTableVO>>> {
  return unwrap(
    await opsOverviewApi.opsOverviewControllerProjectTable(data)
  ) as ResponseData<PageResult<OpsProjectTableVO>>
}
