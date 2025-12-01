# InstructionJoinParamVo

## Properties

| Name              | Type                                                | Description | Notes                             |
| ----------------- | --------------------------------------------------- | ----------- | --------------------------------- |
| **insCode**       | **string**                                          |             | [optional] [default to undefined] |
| **insDesc**       | **string**                                          |             | [optional] [default to undefined] |
| **insId**         | **string**                                          |             | [optional] [default to undefined] |
| **satelliteTime** | **string**                                          |             | [optional] [default to undefined] |
| **sendDesc**      | **string**                                          |             | [optional] [default to undefined] |
| **sendDescList**  | **Array&lt;string&gt;**                             |             | [optional] [default to undefined] |
| **paraDataGroup** | [**{ [key: string]: BParamData; }**](BParamData.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionJoinParamVo } from './api'

const instance: InstructionJoinParamVo = {
  insCode,
  insDesc,
  insId,
  satelliteTime,
  sendDesc,
  sendDescList,
  paraDataGroup,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
