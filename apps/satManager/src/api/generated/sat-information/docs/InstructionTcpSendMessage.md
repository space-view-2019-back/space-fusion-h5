# InstructionTcpSendMessage

## Properties

| Name                | Type                        | Description | Notes                             |
| ------------------- | --------------------------- | ----------- | --------------------------------- |
| **satelliteId**     | **string**                  |             | [optional] [default to undefined] |
| **providerId**      | **string**                  |             | [optional] [default to undefined] |
| **rawContent**      | **string**                  |             | [optional] [default to undefined] |
| **dataId**          | **string**                  |             | [optional] [default to undefined] |
| **description**     | **string**                  |             | [optional] [default to undefined] |
| **telemetryPlanId** | **string**                  |             | [optional] [default to undefined] |
| **station**         | [**BStation**](BStation.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionTcpSendMessage } from './api'

const instance: InstructionTcpSendMessage = {
  satelliteId,
  providerId,
  rawContent,
  dataId,
  description,
  telemetryPlanId,
  station,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
