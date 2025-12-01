# QueryTelemetryPlanVO

## Properties

| Name            | Type                            | Description | Notes                             |
| --------------- | ------------------------------- | ----------- | --------------------------------- |
| **satelliteId** | **string**                      |             | [optional] [default to undefined] |
| **menuId**      | **string**                      |             | [default to undefined]            |
| **stationId**   | **string**                      |             | [optional] [default to undefined] |
| **startTime**   | **string**                      |             | [default to undefined]            |
| **endTime**     | **string**                      |             | [default to undefined]            |
| **missionType** | **string**                      |             | [default to undefined]            |
| **isPass**      | **boolean**                     |             | [optional] [default to undefined] |
| **page**        | [**PageObject**](PageObject.md) |             | [default to undefined]            |

## Example

```typescript
import { QueryTelemetryPlanVO } from './api'

const instance: QueryTelemetryPlanVO = {
  satelliteId,
  menuId,
  stationId,
  startTime,
  endTime,
  missionType,
  isPass,
  page,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
