# InstructionRecordVo

## Properties

| Name              | Type                                                                             | Description | Notes                             |
| ----------------- | -------------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteTime** | **string**                                                                       |             | [optional] [default to undefined] |
| **satelliteId**   | **string**                                                                       |             | [optional] [default to undefined] |
| **sendAt**        | **string**                                                                       |             | [optional] [default to undefined] |
| **insInfo**       | **string**                                                                       |             | [optional] [default to undefined] |
| **telemetryCode** | **string**                                                                       |             | [optional] [default to undefined] |
| **sendLogList**   | [**Array&lt;STelemetryPlanInstructionLog&gt;**](STelemetryPlanInstructionLog.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionRecordVo } from './api'

const instance: InstructionRecordVo = {
  satelliteTime,
  satelliteId,
  sendAt,
  insInfo,
  telemetryCode,
  sendLogList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
