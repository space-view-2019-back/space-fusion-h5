# BudgetAnalysisRowVO

项目预算完成分析表行

## Properties

| Name               | Type                                                           | Description                                  | Notes                             |
| ------------------ | -------------------------------------------------------------- | -------------------------------------------- | --------------------------------- |
| **rowId**          | **string**                                                     | 行唯一标识                                   | [optional] [default to undefined] |
| **name**           | **string**                                                     | 名称                                         | [optional] [default to undefined] |
| **level**          | **number**                                                     | 层级：1-项目类型，2-项目，3-一级科目，4-明细 | [optional] [default to undefined] |
| **projectId**      | **string**                                                     | 项目ID                                       | [optional] [default to undefined] |
| **projectName**    | **string**                                                     | 项目名称                                     | [optional] [default to undefined] |
| **projectType**    | **number**                                                     | 项目类型：1-市场开拓，2-签约转化             | [optional] [default to undefined] |
| **configId**       | **string**                                                     | 模板科目ID                                   | [optional] [default to undefined] |
| **detailName**     | **string**                                                     | 明细名                                       | [optional] [default to undefined] |
| **amount**         | **number**                                                     | 本年预算数                                   | [optional] [default to undefined] |
| **execAmount**     | **number**                                                     | 本年完成数                                   | [optional] [default to undefined] |
| **diffAmount**     | **number**                                                     | 本年差额 &#x3D; 预算数 - 完成数              | [optional] [default to undefined] |
| **rate**           | **number**                                                     | 本年完成率 &#x3D; 完成数 / 预算数，保留 4 位 | [optional] [default to undefined] |
| **lastAmount**     | **number**                                                     | 上年预算数                                   | [optional] [default to undefined] |
| **lastExecAmount** | **number**                                                     | 上年完成数                                   | [optional] [default to undefined] |
| **lastDiffAmount** | **number**                                                     | 上年差额                                     | [optional] [default to undefined] |
| **lastRate**       | **number**                                                     | 上年完成率                                   | [optional] [default to undefined] |
| **children**       | [**Array&lt;BudgetAnalysisRowVO&gt;**](BudgetAnalysisRowVO.md) | 子节点                                       | [optional] [default to undefined] |

## Example

```typescript
import { BudgetAnalysisRowVO } from './api'

const instance: BudgetAnalysisRowVO = {
  rowId,
  name,
  level,
  projectId,
  projectName,
  projectType,
  configId,
  detailName,
  amount,
  execAmount,
  diffAmount,
  rate,
  lastAmount,
  lastExecAmount,
  lastDiffAmount,
  lastRate,
  children,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
