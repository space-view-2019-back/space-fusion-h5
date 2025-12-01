# RespEmergencyApplyVO

## Properties

| Name                   | Type                                                        | Description | Notes                             |
| ---------------------- | ----------------------------------------------------------- | ----------- | --------------------------------- |
| **token**              | **string**                                                  |             | [optional] [default to undefined] |
| **satelliteCatlogNum** | **string**                                                  |             | [optional] [default to undefined] |
| **status**             | **boolean**                                                 |             | [optional] [default to undefined] |
| **description**        | **string**                                                  |             | [optional] [default to undefined] |
| **plans**              | [**RespEmergencyApplyPlanVO**](RespEmergencyApplyPlanVO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { RespEmergencyApplyVO } from './api'

const instance: RespEmergencyApplyVO = {
  token,
  satelliteCatlogNum,
  status,
  description,
  plans,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
