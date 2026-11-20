# BudgetAnalysisVO

项目预算完成分析表

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**budgetYear** | **number** | 本年年度 | [optional] [default to undefined]
**columns** | [**Array&lt;BudgetAnalysisColumnVO&gt;**](BudgetAnalysisColumnVO.md) | 列定义 | [optional] [default to undefined]
**totals** | [**BudgetAnalysisRowVO**](BudgetAnalysisRowVO.md) |  | [optional] [default to undefined]
**rows** | [**Array&lt;BudgetAnalysisRowVO&gt;**](BudgetAnalysisRowVO.md) | 明细行（树） | [optional] [default to undefined]

## Example

```typescript
import { BudgetAnalysisVO } from './api';

const instance: BudgetAnalysisVO = {
    budgetYear,
    columns,
    totals,
    rows,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
