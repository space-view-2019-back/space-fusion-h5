# QueryJudeRuleDTO

## Properties

| Name                       | Type                                             | Description | Notes                             |
| -------------------------- | ------------------------------------------------ | ----------- | --------------------------------- |
| **records**                | [**Array&lt;QueryWatchVo&gt;**](QueryWatchVo.md) |             | [optional] [default to undefined] |
| **total**                  | **string**                                       |             | [optional] [default to undefined] |
| **size**                   | **string**                                       |             | [optional] [default to undefined] |
| **current**                | **string**                                       |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)       |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageQueryWatchVo**](PageQueryWatchVo.md)      |             | [optional] [default to undefined] |
| **searchCount**            | [**PageQueryWatchVo**](PageQueryWatchVo.md)      |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                      |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                       |             | [optional] [default to undefined] |
| **countId**                | **string**                                       |             | [optional] [default to undefined] |
| **type**                   | **number**                                       |             | [optional] [default to undefined] |
| **satelliteId**            | **string**                                       |             | [default to undefined]            |
| **queryInfo**              | **string**                                       |             | [optional] [default to undefined] |
| **pages**                  | **string**                                       |             | [optional] [default to undefined] |

## Example

```typescript
import { QueryJudeRuleDTO } from './api'

const instance: QueryJudeRuleDTO = {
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
  type,
  satelliteId,
  queryInfo,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
