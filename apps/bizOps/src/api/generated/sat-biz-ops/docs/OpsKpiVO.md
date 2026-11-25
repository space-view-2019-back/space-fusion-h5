# OpsKpiVO

经营管理总览-顶部KPI（仅已定口径指标）

## Properties

| Name                        | Type       | Description                                             | Notes                             |
| --------------------------- | ---------- | ------------------------------------------------------- | --------------------------------- |
| **projectTotal**            | **string** | 项目总数                                                | [optional] [default to undefined] |
| **developmentProjectCount** | **string** | 市场开拓数（project_type&#x3D;1）                       | [optional] [default to undefined] |
| **establishedProjectCount** | **string** | 签约转化数（project_type&#x3D;2）                       | [optional] [default to undefined] |
| **contractAmount**          | **number** | 合同总金额（项目收款合同标的含税金额合计，万元）        | [optional] [default to undefined] |
| **receivedAmount**          | **number** | 已回款金额（到款通知单合计，万元）                      | [optional] [default to undefined] |
| **unreceivedAmount**        | **number** | 未回款金额（合同总金额 - 已回款金额，万元）             | [optional] [default to undefined] |
| **receiptRate**             | **number** | 回款率（已回款 / 合同总金额，4位小数；合同额为0时为空） | [optional] [default to undefined] |

## Example

```typescript
import { OpsKpiVO } from './api'

const instance: OpsKpiVO = {
  projectTotal,
  developmentProjectCount,
  establishedProjectCount,
  contractAmount,
  receivedAmount,
  unreceivedAmount,
  receiptRate,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
