import type {
  InvoiceApplicationPageQueryDTO,
  InvoiceApplicationSaveDTO,
  InvoiceApplicationVO,
} from '@/api/generated/sat-biz-ops'
import { invoiceApplicationApi } from '@/utils/generatedRequest'

export type {
  InvoiceApplicationPageQueryDTO,
  InvoiceApplicationSaveDTO,
  InvoiceApplicationVO,
}

export {
  InvoiceApplicationSaveDTOInvoiceTypeEnum,
  InvoiceApplicationVOInvoiceTypeEnum,
} from '@/api/generated/sat-biz-ops'

type PageResult<T> = {
  records?: T[]
  total?: string | number
  current?: string | number
  size?: string | number
}

function unwrap<T>(res: { data: ResponseData<T> }): ResponseData<T> {
  return res.data
}

/** 分页查询发票开具申请单 */
export async function getInvoiceApplicationPageApi(
  data: InvoiceApplicationPageQueryDTO
): Promise<ResponseData<PageResult<InvoiceApplicationVO>>> {
  return unwrap(
    await invoiceApplicationApi.invoiceApplicationControllerPage(data)
  ) as ResponseData<PageResult<InvoiceApplicationVO>>
}

/** 发票开具申请单详情 */
export async function getInvoiceApplicationDetailApi(
  id: string
): Promise<ResponseData<InvoiceApplicationVO>> {
  return unwrap(
    await invoiceApplicationApi.invoiceApplicationControllerDetail(id)
  ) as ResponseData<InvoiceApplicationVO>
}

/** 新增/修改发票开具申请单 */
export async function saveInvoiceApplicationApi(
  data: InvoiceApplicationSaveDTO
): Promise<ResponseData<string | number>> {
  return unwrap(
    await invoiceApplicationApi.invoiceApplicationControllerSave(data)
  ) as ResponseData<string | number>
}

/** 删除发票开具申请单 */
export async function deleteInvoiceApplicationApi(
  id: string
): Promise<ResponseData<boolean>> {
  return unwrap(
    await invoiceApplicationApi.invoiceApplicationControllerDelete(id)
  ) as ResponseData<boolean>
}
