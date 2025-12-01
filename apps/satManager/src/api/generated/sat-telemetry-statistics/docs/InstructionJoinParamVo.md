# InstructionJoinParamVo

## Properties

| Name              | Type                                                                             | Description | Notes                             |
| ----------------- | -------------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **insInfo**       | **string**                                                                       |             | [optional] [default to undefined] |
| **satelliteId**   | **string**                                                                       |             | [optional] [default to undefined] |
| **telemetryCode** | **string**                                                                       |             | [optional] [default to undefined] |
| **satelliteTime** | **string**                                                                       |             | [optional] [default to undefined] |
| **sendLogList**   | [**Array&lt;STelemetryPlanInstructionLog&gt;**](STelemetryPlanInstructionLog.md) |             | [optional] [default to undefined] |
| **paraDataGroup** | [**{ [key: string]: BParamData; }**](BParamData.md)                              |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionJoinParamVo } from './api'

const instance: InstructionJoinParamVo = {
  insInfo,
  satelliteId,
  telemetryCode,
  satelliteTime,
  sendLogList,
  paraDataGroup,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
