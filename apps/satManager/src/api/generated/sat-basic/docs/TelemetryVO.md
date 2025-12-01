# TelemetryVO

## Properties

| Name                   | Type                                                 | Description | Notes                             |
| ---------------------- | ---------------------------------------------------- | ----------- | --------------------------------- |
| **id**                 | **string**                                           |             | [optional] [default to undefined] |
| **code**               | **string**                                           |             | [optional] [default to undefined] |
| **stationName**        | **string**                                           |             | [optional] [default to undefined] |
| **scheduledStartTime** | **string**                                           |             | [optional] [default to undefined] |
| **scheduledEndTime**   | **string**                                           |             | [optional] [default to undefined] |
| **instructionList**    | [**Array&lt;VueBigSelectVO&gt;**](VueBigSelectVO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { TelemetryVO } from './api'

const instance: TelemetryVO = {
  id,
  code,
  stationName,
  scheduledStartTime,
  scheduledEndTime,
  instructionList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
