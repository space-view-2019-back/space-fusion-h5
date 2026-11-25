# QueryBudgetTemplateDTO

项目预算模板分页查询参数

## Properties

| Name                       | Type                                                   | Description                          | Notes                             |
| -------------------------- | ------------------------------------------------------ | ------------------------------------ | --------------------------------- |
| **records**                | [**Array&lt;BBudgetTemplate&gt;**](BBudgetTemplate.md) |                                      | [optional] [default to undefined] |
| **total**                  | **string**                                             |                                      | [optional] [default to undefined] |
| **size**                   | **string**                                             |                                      | [optional] [default to undefined] |
| **current**                | **string**                                             |                                      | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)             |                                      | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageBBudgetTemplate**](PageBBudgetTemplate.md)      |                                      | [optional] [default to undefined] |
| **searchCount**            | [**PageBBudgetTemplate**](PageBBudgetTemplate.md)      |                                      | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                            |                                      | [optional] [default to undefined] |
| **maxLimit**               | **string**                                             |                                      | [optional] [default to undefined] |
| **countId**                | **string**                                             |                                      | [optional] [default to undefined] |
| **name**                   | **string**                                             | 模板名称，模糊查询                   | [optional] [default to undefined] |
| **projectType**            | **number**                                             | 适用项目类型：1-市场开拓，2-签约转化 | [optional] [default to undefined] |
| **pages**                  | **string**                                             |                                      | [optional] [default to undefined] |

## Example

```typescript
import { QueryBudgetTemplateDTO } from './api'

const instance: QueryBudgetTemplateDTO = {
  records,
  total,
  size,
  current,
  orders,
  optimizeCountSql,
  searchCount,
  optimizeJoinOfCountSql,
  maxLimit,
  countId,
  name,
  projectType,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
