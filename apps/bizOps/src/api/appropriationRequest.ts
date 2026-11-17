import type {
  AppropriationRequestPageQueryDTO,
  AppropriationRequestSaveDTO,
  AppropriationRequestVO,
} from '@/api/generated/sat-biz-ops'
import { appropriationRequestApi } from '@/utils/generatedRequest'

export type {
  AppropriationRequestPageQueryDTO,
  AppropriationRequestSaveDTO,
  AppropriationRequestVO,
}

type PageResult<T> = {
  records?: T[]
  total?: string | number
  current?: string | number
  size?: string | number
}

function unwrap<T>(res: { data: ResponseData<T> }): ResponseData<T> {
  return res.data
}

/** 分页查询合同经费拨款请示 */
export async function getAppropriationRequestPageApi(
  data: AppropriationRequestPageQueryDTO
): Promise<ResponseData<PageResult<AppropriationRequestVO>>> {
  return unwrap(
    await appropriationRequestApi.appropriationRequestControllerPage(data)
  ) as ResponseData<PageResult<AppropriationRequestVO>>
}

/** 合同经费拨款请示详情 */
export async function getAppropriationRequestDetailApi(
  id: string
): Promise<ResponseData<AppropriationRequestVO>> {
  return unwrap(
    await appropriationRequestApi.appropriationRequestControllerDetail(id)
  ) as ResponseData<AppropriationRequestVO>
}

/** 新增/修改合同经费拨款请示 */
export async function saveAppropriationRequestApi(
  data: AppropriationRequestSaveDTO
): Promise<ResponseData<string | number>> {
  return unwrap(
    await appropriationRequestApi.appropriationRequestControllerSave(data)
  ) as ResponseData<string | number>
}

/** 删除合同经费拨款请示 */
export async function deleteAppropriationRequestApi(
  id: string
): Promise<ResponseData<boolean>> {
  return unwrap(
    await appropriationRequestApi.appropriationRequestControllerDelete(id)
  ) as ResponseData<boolean>
}
