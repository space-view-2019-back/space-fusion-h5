# StationVisibilityResult

## Properties

| Name               | Type                          | Description | Notes                             |
| ------------------ | ----------------------------- | ----------- | --------------------------------- |
| **targetName**     | **string**                    |             | [optional] [default to undefined] |
| **targetType**     | **number**                    |             | [optional] [default to undefined] |
| **targetId**       | **string**                    |             | [optional] [default to undefined] |
| **targetProvider** | [**BProvider**](BProvider.md) |             | [optional] [default to undefined] |
| **startTime**      | **string**                    |             | [optional] [default to undefined] |
| **endTime**        | **string**                    |             | [optional] [default to undefined] |
| **duration**       | **number**                    |             | [optional] [default to undefined] |
| **maxElevation**   | **number**                    |             | [optional] [default to undefined] |
| **minElevation**   | **number**                    |             | [optional] [default to undefined] |
| **taskType**       | **string**                    |             | [optional] [default to undefined] |
| **periodNum**      | **string**                    |             | [optional] [default to undefined] |
| **tle**            | [**BTle**](BTle.md)           |             | [optional] [default to undefined] |

## Example

```typescript
import { StationVisibilityResult } from './api'

const instance: StationVisibilityResult = {
  targetName,
  targetType,
  targetId,
  targetProvider,
  startTime,
  endTime,
  duration,
  maxElevation,
  minElevation,
  taskType,
  periodNum,
  tle,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
