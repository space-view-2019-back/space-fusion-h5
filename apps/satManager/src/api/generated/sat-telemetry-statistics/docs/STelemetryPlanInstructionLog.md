# STelemetryPlanInstructionLog

## Properties

| Name                | Type                                                          | Description | Notes                             |
| ------------------- | ------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**              | **string**                                                    |             | [optional] [default to undefined] |
| **oldValue**        | **string**                                                    |             | [optional] [default to undefined] |
| **oldDesc**         | **string**                                                    |             | [optional] [default to undefined] |
| **newValue**        | **string**                                                    |             | [optional] [default to undefined] |
| **newDesc**         | **string**                                                    |             | [optional] [default to undefined] |
| **satelliteTime**   | **string**                                                    |             | [optional] [default to undefined] |
| **insertTime**      | **string**                                                    |             | [optional] [default to undefined] |
| **instructionId**   | **string**                                                    |             | [optional] [default to undefined] |
| **telemetryPlanId** | **string**                                                    |             | [optional] [default to undefined] |
| **planInstruction** | [**RTelemetryPlanInstruction**](RTelemetryPlanInstruction.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { STelemetryPlanInstructionLog } from './api'

const instance: STelemetryPlanInstructionLog = {
  id,
  oldValue,
  oldDesc,
  newValue,
  newDesc,
  satelliteTime,
  insertTime,
  instructionId,
  telemetryPlanId,
  planInstruction,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
