# BatchSaveTelemetryInsDTO

## Properties

| Name                | Type                                                                       | Description | Notes                  |
| ------------------- | -------------------------------------------------------------------------- | ----------- | ---------------------- |
| **satelliteId**     | **string**                                                                 |             | [default to undefined] |
| **telemetryPlanId** | **string**                                                                 |             | [default to undefined] |
| **instructionList** | [**Array&lt;RTelemetryPlanInstruction&gt;**](RTelemetryPlanInstruction.md) |             | [default to undefined] |

## Example

```typescript
import { BatchSaveTelemetryInsDTO } from './api'

const instance: BatchSaveTelemetryInsDTO = {
  satelliteId,
  telemetryPlanId,
  instructionList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
