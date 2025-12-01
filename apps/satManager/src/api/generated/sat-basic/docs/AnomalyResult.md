# AnomalyResult

## Properties

| Name               | Type                                    | Description | Notes                             |
| ------------------ | --------------------------------------- | ----------- | --------------------------------- |
| **startTime**      | **string**                              |             | [optional] [default to undefined] |
| **endTime**        | **string**                              |             | [optional] [default to undefined] |
| **recommendation** | [**Recommendation**](Recommendation.md) |             | [optional] [default to undefined] |
| **normalRange**    | [**NormalRange**](NormalRange.md)       |             | [optional] [default to undefined] |

## Example

```typescript
import { AnomalyResult } from './api'

const instance: AnomalyResult = {
  startTime,
  endTime,
  recommendation,
  normalRange,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
