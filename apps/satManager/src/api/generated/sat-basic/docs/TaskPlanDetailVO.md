# TaskPlanDetailVO

## Properties

| Name                    | Type                                                  | Description | Notes                             |
| ----------------------- | ----------------------------------------------------- | ----------- | --------------------------------- |
| **insType**             | **string**                                            |             | [default to undefined]            |
| **instructionSendType** | **string**                                            |             | [default to undefined]            |
| **dataBlock**           | [**TaskPlanCustomBlockVO**](TaskPlanCustomBlockVO.md) |             | [optional] [default to undefined] |
| **insId**               | **string**                                            |             | [optional] [default to undefined] |
| **telemetryPlanInsId**  | **string**                                            |             | [optional] [default to undefined] |

## Example

```typescript
import { TaskPlanDetailVO } from './api'

const instance: TaskPlanDetailVO = {
  insType,
  instructionSendType,
  dataBlock,
  insId,
  telemetryPlanInsId,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
