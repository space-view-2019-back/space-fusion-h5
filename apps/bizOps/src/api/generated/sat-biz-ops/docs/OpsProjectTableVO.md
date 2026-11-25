# OpsProjectTableVO

经营管理总览-项目总览明细行（仅已定口径列）

## Properties

| Name                  | Type        | Description                                                       | Notes                             |
| --------------------- | ----------- | ----------------------------------------------------------------- | --------------------------------- |
| **projectId**         | **string**  | 项目ID                                                            | [optional] [default to undefined] |
| **projectName**       | **string**  | 项目名称                                                          | [optional] [default to undefined] |
| **projectNumber**     | **string**  | 项目编号（大屏「代号」）                                          | [optional] [default to undefined] |
| **projectType**       | **number**  | 项目类型：1-市场开拓，2-签约转化                                  | [optional] [default to undefined] |
| **projectTypeLabel**  | **string**  | 项目类型名称：市场开拓 / 签约转化                                 | [optional] [default to undefined] |
| **businessType**      | **string**  | 业务类型（字典值或导入原文）                                      | [optional] [default to undefined] |
| **projectLeaderId**   | **string**  | 项目负责人ID                                                      | [optional] [default to undefined] |
| **projectLeaderName** | **string**  | 项目负责人姓名                                                    | [optional] [default to undefined] |
| **contractAmount**    | **number**  | 合同额（项目关联的收款合同标的含税金额合计，万元）                | [optional] [default to undefined] |
| **receivedAmount**    | **number**  | 已回款（该项目到款通知单合计，万元）                              | [optional] [default to undefined] |
| **receiptRate**       | **number**  | 回款率（已回款 / 合同额，4位小数；合同额为0时为空）               | [optional] [default to undefined] |
| **budgetCreated**     | **boolean** | 是否已建预算（false 时前端展示「未建预算」）                      | [optional] [default to undefined] |
| **budgetAmount**      | **number**  | 本年预算数（未建预算时为空）                                      | [optional] [default to undefined] |
| **budgetExecAmount**  | **number**  | 预算完成数（未建预算时为空）                                      | [optional] [default to undefined] |
| **budgetExecRate**    | **number**  | 预算执行率（完成数 / 预算数，4位小数；未建预算或预算数为0时为空） | [optional] [default to undefined] |

## Example

```typescript
import { OpsProjectTableVO } from './api'

const instance: OpsProjectTableVO = {
  projectId,
  projectName,
  projectNumber,
  projectType,
  projectTypeLabel,
  businessType,
  projectLeaderId,
  projectLeaderName,
  contractAmount,
  receivedAmount,
  receiptRate,
  budgetCreated,
  budgetAmount,
  budgetExecAmount,
  budgetExecRate,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
