import type {
  BudgetExecutionQueryDTO,
  BudgetExecutionRowVO,
  BudgetExecutionVO,
} from '@/api/generated/sat-biz-ops'
import { budgetExecutionApi } from '@/utils/generatedRequest'

export type {
  BudgetExecutionQueryDTO,
  BudgetExecutionRowVO,
  BudgetExecutionVO,
}

function unwrap<T>(res: { data: ResponseData<T> }): ResponseData<T> {
  return res.data
}

/** 预算执行跟踪列表（按项目×年度汇总，不分页） */
export async function getBudgetExecutionListApi(
  data?: BudgetExecutionQueryDTO
): Promise<ResponseData<BudgetExecutionVO>> {
  return unwrap(
    await budgetExecutionApi.budgetExecutionControllerList(data)
  ) as ResponseData<BudgetExecutionVO>
}
