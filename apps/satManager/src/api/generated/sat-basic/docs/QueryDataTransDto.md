# QueryDataTransDto

## Properties

| Name                       | Type                                                               | Description | Notes                             |
| -------------------------- | ------------------------------------------------------------------ | ----------- | --------------------------------- |
| **records**                | [**Array&lt;BDataTransmissionTask&gt;**](BDataTransmissionTask.md) |             | [optional] [default to undefined] |
| **total**                  | **string**                                                         |             | [optional] [default to undefined] |
| **size**                   | **string**                                                         |             | [optional] [default to undefined] |
| **current**                | **string**                                                         |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)                         |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageBDataTransmissionTask**](PageBDataTransmissionTask.md)      |             | [optional] [default to undefined] |
| **searchCount**            | [**PageBDataTransmissionTask**](PageBDataTransmissionTask.md)      |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                                        |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                                         |             | [optional] [default to undefined] |
| **countId**                | **string**                                                         |             | [optional] [default to undefined] |
| **satelliteIdList**        | **Array&lt;string&gt;**                                            |             | [default to undefined]            |
| **startTime**              | **string**                                                         |             | [default to undefined]            |
| **endTime**                | **string**                                                         |             | [default to undefined]            |
| **pages**                  | **string**                                                         |             | [optional] [default to undefined] |

## Example

```typescript
import { QueryDataTransDto } from './api'

const instance: QueryDataTransDto = {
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
  satelliteIdList,
  startTime,
  endTime,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
