# ParamJoinParamDTO

## Properties

| Name                       | Type                                       | Description | Notes                             |
| -------------------------- | ------------------------------------------ | ----------- | --------------------------------- |
| **records**                | **Array&lt;object&gt;**                    |             | [optional] [default to undefined] |
| **total**                  | **string**                                 |             | [optional] [default to undefined] |
| **size**                   | **string**                                 |             | [optional] [default to undefined] |
| **current**                | **string**                                 |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md) |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageObject**](PageObject.md)            |             | [optional] [default to undefined] |
| **searchCount**            | [**PageObject**](PageObject.md)            |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                 |             | [optional] [default to undefined] |
| **countId**                | **string**                                 |             | [optional] [default to undefined] |
| **timeType**               | **string**                                 |             | [optional] [default to undefined] |
| **startTime**              | **string**                                 |             | [optional] [default to undefined] |
| **endTime**                | **string**                                 |             | [optional] [default to undefined] |
| **insertStartTime**        | **string**                                 |             | [optional] [default to undefined] |
| **insertEndTime**          | **string**                                 |             | [optional] [default to undefined] |
| **satStartTime**           | **string**                                 |             | [optional] [default to undefined] |
| **satEndTime**             | **string**                                 |             | [optional] [default to undefined] |
| **satelliteId**            | **string**                                 |             | [default to undefined]            |
| **mainParamId**            | **string**                                 |             | [default to undefined]            |
| **subParamList**           | **Array&lt;string&gt;**                    |             | [default to undefined]            |
| **joinTime**               | **number**                                 |             | [optional] [default to undefined] |
| **telemetryType**          | **string**                                 |             | [default to undefined]            |
| **pages**                  | **string**                                 |             | [optional] [default to undefined] |

## Example

```typescript
import { ParamJoinParamDTO } from './api'

const instance: ParamJoinParamDTO = {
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
  satelliteId,
  mainParamId,
  subParamList,
  joinTime,
  telemetryType,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
