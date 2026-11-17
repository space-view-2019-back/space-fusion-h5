import type {
  ReceiptNoticePageQueryDTO,
  ReceiptNoticeSaveDTO,
  ReceiptNoticeVO,
} from '@/api/generated/sat-biz-ops'
import { receiptNoticeApi } from '@/utils/generatedRequest'

export type { ReceiptNoticePageQueryDTO, ReceiptNoticeSaveDTO, ReceiptNoticeVO }

type PageResult<T> = {
  records?: T[]
  total?: string | number
  current?: string | number
  size?: string | number
}

function unwrap<T>(res: { data: ResponseData<T> }): ResponseData<T> {
  return res.data
}

/** 分页查询到款通知单 */
export async function getReceiptNoticePageApi(
  data: ReceiptNoticePageQueryDTO
): Promise<ResponseData<PageResult<ReceiptNoticeVO>>> {
  return unwrap(
    await receiptNoticeApi.receiptNoticeControllerPage(data)
  ) as ResponseData<PageResult<ReceiptNoticeVO>>
}

/** 到款通知单详情 */
export async function getReceiptNoticeDetailApi(
  id: string
): Promise<ResponseData<ReceiptNoticeVO>> {
  return unwrap(
    await receiptNoticeApi.receiptNoticeControllerDetail(id)
  ) as ResponseData<ReceiptNoticeVO>
}

/** 新增/修改到款通知单 */
export async function saveReceiptNoticeApi(
  data: ReceiptNoticeSaveDTO
): Promise<ResponseData<string | number>> {
  return unwrap(
    await receiptNoticeApi.receiptNoticeControllerSave(data)
  ) as ResponseData<string | number>
}

/** 删除到款通知单 */
export async function deleteReceiptNoticeApi(
  id: string
): Promise<ResponseData<boolean>> {
  return unwrap(
    await receiptNoticeApi.receiptNoticeControllerDelete(id)
  ) as ResponseData<boolean>
}
