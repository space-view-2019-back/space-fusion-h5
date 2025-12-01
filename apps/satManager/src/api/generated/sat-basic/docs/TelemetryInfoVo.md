# TelemetryInfoVo

## Properties

| Name                   | Type                                      | Description | Notes                             |
| ---------------------- | ----------------------------------------- | ----------- | --------------------------------- |
| **id**                 | **string**                                |             | [optional] [default to undefined] |
| **stationInfo**        | **string**                                |             | [optional] [default to undefined] |
| **hasError**           | **boolean**                               |             | [optional] [default to undefined] |
| **satelliteId**        | **string**                                |             | [optional] [default to undefined] |
| **satelliteName**      | **string**                                |             | [optional] [default to undefined] |
| **caretakerUser**      | [**UserBasicInfoVo**](UserBasicInfoVo.md) |             | [optional] [default to undefined] |
| **betweenMinutes**     | **string**                                |             | [optional] [default to undefined] |
| **scheduledStartTime** | **string**                                |             | [optional] [default to undefined] |
| **scheduledEndTime**   | **string**                                |             | [optional] [default to undefined] |
| **actualStartTime**    | **string**                                |             | [optional] [default to undefined] |
| **actualEndTime**      | **string**                                |             | [optional] [default to undefined] |

## Example

```typescript
import { TelemetryInfoVo } from './api'

const instance: TelemetryInfoVo = {
  id,
  stationInfo,
  hasError,
  satelliteId,
  satelliteName,
  caretakerUser,
  betweenMinutes,
  scheduledStartTime,
  scheduledEndTime,
  actualStartTime,
  actualEndTime,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
