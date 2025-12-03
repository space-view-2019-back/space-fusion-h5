# QueryInsAppDto

## Properties

| Name                       | Type                                                                   | Description | Notes                             |
| -------------------------- | ---------------------------------------------------------------------- | ----------- | --------------------------------- |
| **records**                | [**Array&lt;BInstructionApplication&gt;**](BInstructionApplication.md) |             | [optional] [default to undefined] |
| **total**                  | **string**                                                             |             | [optional] [default to undefined] |
| **size**                   | **string**                                                             |             | [optional] [default to undefined] |
| **current**                | **string**                                                             |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)                             |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageBInstructionApplication**](PageBInstructionApplication.md)      |             | [optional] [default to undefined] |
| **searchCount**            | [**PageBInstructionApplication**](PageBInstructionApplication.md)      |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                                            |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                                             |             | [optional] [default to undefined] |
| **countId**                | **string**                                                             |             | [optional] [default to undefined] |
| **satelliteId**            | **string**                                                             |             | [default to undefined]            |
| **templateId**             | **string**                                                             |             | [optional] [default to undefined] |
| **timeType**               | **number**                                                             |             | [default to undefined]            |
| **handleType**             | **number**                                                             |             | [default to undefined]            |
| **startTime**              | **string**                                                             |             | [default to undefined]            |
| **endTime**                | **string**                                                             |             | [default to undefined]            |
| **pages**                  | **string**                                                             |             | [optional] [default to undefined] |

## Example

```typescript
import { QueryInsAppDto } from './api'

const instance: QueryInsAppDto = {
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
  satelliteId,
  templateId,
  timeType,
  handleType,
  startTime,
  endTime,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
