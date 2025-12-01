# UnitPlanDetailVo

## Properties

| Name                  | Type                                                               | Description | Notes                             |
| --------------------- | ------------------------------------------------------------------ | ----------- | --------------------------------- |
| **startTime**         | **string**                                                         |             | [default to undefined]            |
| **endTime**           | **string**                                                         |             | [default to undefined]            |
| **code**              | **string**                                                         |             | [optional] [default to undefined] |
| **planSeconds**       | **string**                                                         |             | [optional] [default to undefined] |
| **receiveStation**    | **string**                                                         |             | [optional] [default to undefined] |
| **caretakerUser**     | **string**                                                         |             | [optional] [default to undefined] |
| **dataList**          | **Array&lt;Array&lt;object&gt;&gt;**                               |             | [optional] [default to undefined] |
| **rangeDetailVoList** | [**Array&lt;UnitPlanRangeDetailVo&gt;**](UnitPlanRangeDetailVo.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { UnitPlanDetailVo } from './api'

const instance: UnitPlanDetailVo = {
  startTime,
  endTime,
  code,
  planSeconds,
  receiveStation,
  caretakerUser,
  dataList,
  rangeDetailVoList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
