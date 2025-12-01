# QueryPackagePageDTO

## Properties

| Name                       | Type                                           | Description | Notes                             |
| -------------------------- | ---------------------------------------------- | ----------- | --------------------------------- |
| **records**                | [**Array&lt;ShowFrameVo&gt;**](ShowFrameVo.md) |             | [optional] [default to undefined] |
| **total**                  | **string**                                     |             | [optional] [default to undefined] |
| **size**                   | **string**                                     |             | [optional] [default to undefined] |
| **current**                | **string**                                     |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)     |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageShowFrameVo**](PageShowFrameVo.md)      |             | [optional] [default to undefined] |
| **searchCount**            | [**PageShowFrameVo**](PageShowFrameVo.md)      |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                    |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                     |             | [optional] [default to undefined] |
| **countId**                | **string**                                     |             | [optional] [default to undefined] |
| **timeType**               | **string**                                     |             | [optional] [default to undefined] |
| **startTime**              | **string**                                     |             | [optional] [default to undefined] |
| **endTime**                | **string**                                     |             | [optional] [default to undefined] |
| **insertStartTime**        | **string**                                     |             | [optional] [default to undefined] |
| **insertEndTime**          | **string**                                     |             | [optional] [default to undefined] |
| **satStartTime**           | **string**                                     |             | [optional] [default to undefined] |
| **satEndTime**             | **string**                                     |             | [optional] [default to undefined] |
| **packageIds**             | **Array&lt;string&gt;**                        |             | [default to undefined]            |
| **satelliteId**            | **string**                                     |             | [default to undefined]            |
| **telemetryTypes**         | **Array&lt;string&gt;**                        |             | [optional] [default to undefined] |
| **pages**                  | **string**                                     |             | [optional] [default to undefined] |

## Example

```typescript
import { QueryPackagePageDTO } from './api'

const instance: QueryPackagePageDTO = {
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
  timeType,
  startTime,
  endTime,
  insertStartTime,
  insertEndTime,
  satStartTime,
  satEndTime,
  packageIds,
  satelliteId,
  telemetryTypes,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
