# BudgetExecutionVO

预算执行跟踪列表

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**totalBudgetAmount** | **number** | 预算执行总额（万元） | [optional] [default to undefined]
**totalExecAmount** | **number** | 当年已执行（万元） | [optional] [default to undefined]
**totalBalanceAmount** | **number** | 资金结余（万元）&#x3D; 预算执行总额 - 当年已执行 | [optional] [default to undefined]
**totalExecRate** | **number** | 整体执行率（已执行 / 预算数，4位小数；预算数为0时为空） | [optional] [default to undefined]
**projectCount** | **number** | 项目数 | [optional] [default to undefined]
**rows** | [**Array&lt;BudgetExecutionRowVO&gt;**](BudgetExecutionRowVO.md) | 明细行（项目 × 年度） | [optional] [default to undefined]

## Example

```typescript
import { BudgetExecutionVO } from './api';

const instance: BudgetExecutionVO = {
    totalBudgetAmount,
    totalExecAmount,
    totalBalanceAmount,
    totalExecRate,
    projectCount,
    rows,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
