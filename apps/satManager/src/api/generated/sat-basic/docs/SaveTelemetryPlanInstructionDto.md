# SaveTelemetryPlanInstructionDto

## Properties

| Name                | Type       | Description | Notes                             |
| ------------------- | ---------- | ----------- | --------------------------------- |
| **satelliteId**     | **string** |             | [default to undefined]            |
| **id**              | **string** |             | [optional] [default to undefined] |
| **instructionType** | **string** |             | [default to undefined]            |
| **content**         | **string** |             | [default to undefined]            |
| **instructionId**   | **string** |             | [optional] [default to undefined] |
| **description**     | **string** |             | [optional] [default to undefined] |
| **telemetryPlanId** | **string** |             | [optional] [default to undefined] |

## Example

```typescript
import { SaveTelemetryPlanInstructionDto } from './api'

const instance: SaveTelemetryPlanInstructionDto = {
  satelliteId,
  id,
  instructionType,
  content,
  instructionId,
  description,
  telemetryPlanId,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
