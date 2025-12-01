# InstructionLogVo

## Properties

| Name              | Type                                                                   | Description | Notes                             |
| ----------------- | ---------------------------------------------------------------------- | ----------- | --------------------------------- |
| **insStatus**     | **string**                                                             |             | [optional] [default to undefined] |
| **operateType**   | **string**                                                             |             | [optional] [default to undefined] |
| **beforeInsInfo** | **string**                                                             |             | [optional] [default to undefined] |
| **afterInsInfo**  | **string**                                                             |             | [optional] [default to undefined] |
| **description**   | **string**                                                             |             | [optional] [default to undefined] |
| **userInfo**      | [**UserBasicInfoVo**](UserBasicInfoVo.md)                              |             | [optional] [default to undefined] |
| **applyInfo**     | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |
| **createTime**    | **string**                                                             |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionLogVo } from './api'

const instance: InstructionLogVo = {
  insStatus,
  operateType,
  beforeInsInfo,
  afterInsInfo,
  description,
  userInfo,
  applyInfo,
  createTime,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
