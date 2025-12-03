# StationVisibilityAnalysisDTO

## Properties

| Name            | Type                                     | Description | Notes                             |
| --------------- | ---------------------------------------- | ----------- | --------------------------------- |
| **satelliteId** | **string**                               |             | [default to undefined]            |
| **stations**    | [**Array&lt;BStation&gt;**](BStation.md) |             | [optional] [default to undefined] |
| **startTime**   | **string**                               |             | [optional] [default to undefined] |
| **endTime**     | **string**                               |             | [optional] [default to undefined] |

## Example

```typescript
import { StationVisibilityAnalysisDTO } from './api'

const instance: StationVisibilityAnalysisDTO = {
  satelliteId,
  stations,
  startTime,
  endTime,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
