# BudgetAnalysisQueryDTO

项目预算完成分析表查询参数

## Properties

| Name            | Type       | Description                                  | Notes                             |
| --------------- | ---------- | -------------------------------------------- | --------------------------------- |
| **budgetYear**  | **number** | 预算年度（本年）                             | [default to undefined]            |
| **projectType** | **number** | 项目类型：1-市场开拓，2-签约转化；不传查全部 | [optional] [default to undefined] |
| **projectId**   | **string** | 项目ID；不传查全部                           | [optional] [default to undefined] |
| **dataScope**   | **number** | 数据口径：默认1-项目预算                     | [optional] [default to undefined] |

## Example

```typescript
import { BudgetAnalysisQueryDTO } from './api'

const instance: BudgetAnalysisQueryDTO = {
  budgetYear,
  projectType,
  projectId,
  dataScope,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
