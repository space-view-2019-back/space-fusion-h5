# InsertQueueInstructionDTO

## Properties

| Name                | Type                                                           | Description | Notes                  |
| ------------------- | -------------------------------------------------------------- | ----------- | ---------------------- |
| **satelliteId**     | **string**                                                     |             | [default to undefined] |
| **telemetryPlanId** | **string**                                                     |             | [default to undefined] |
| **stationId**       | **string**                                                     |             | [default to undefined] |
| **insertType**      | **string**                                                     |             | [default to undefined] |
| **instructionVos**  | [**Array&lt;InsertInstructionVo&gt;**](InsertInstructionVo.md) |             | [default to undefined] |

## Example

```typescript
import { InsertQueueInstructionDTO } from './api'

const instance: InsertQueueInstructionDTO = {
  satelliteId,
  telemetryPlanId,
  stationId,
  insertType,
  instructionVos,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
