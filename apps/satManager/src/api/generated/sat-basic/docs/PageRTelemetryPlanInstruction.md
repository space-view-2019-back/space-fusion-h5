# PageRTelemetryPlanInstruction

## Properties

| Name                       | Type                                                                       | Description | Notes                             |
| -------------------------- | -------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **records**                | [**Array&lt;RTelemetryPlanInstruction&gt;**](RTelemetryPlanInstruction.md) |             | [optional] [default to undefined] |
| **total**                  | **string**                                                                 |             | [optional] [default to undefined] |
| **size**                   | **string**                                                                 |             | [optional] [default to undefined] |
| **current**                | **string**                                                                 |             | [optional] [default to undefined] |
| **orders**                 | [**Array&lt;OrderItem&gt;**](OrderItem.md)                                 |             | [optional] [default to undefined] |
| **optimizeCountSql**       | [**PageRTelemetryPlanInstruction**](PageRTelemetryPlanInstruction.md)      |             | [optional] [default to undefined] |
| **searchCount**            | [**PageRTelemetryPlanInstruction**](PageRTelemetryPlanInstruction.md)      |             | [optional] [default to undefined] |
| **optimizeJoinOfCountSql** | **boolean**                                                                |             | [optional] [default to undefined] |
| **maxLimit**               | **string**                                                                 |             | [optional] [default to undefined] |
| **countId**                | **string**                                                                 |             | [optional] [default to undefined] |
| **pages**                  | **string**                                                                 |             | [optional] [default to undefined] |

## Example

```typescript
import { PageRTelemetryPlanInstruction } from './api'

const instance: PageRTelemetryPlanInstruction = {
  records,
  total,
  size,
  current,
  orders,
  optimizeCountSql,
  searchCount,
  optimizeJoinOfCountSql,
  maxLimit,
  countId,
  pages,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
