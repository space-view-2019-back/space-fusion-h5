# InstructionApplyLog

## Properties

| Name              | Type                                                                   | Description | Notes                             |
| ----------------- | ---------------------------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**   | **string**                                                             |             | [optional] [default to undefined] |
| **insStatus**     | **string**                                                             |             | [optional] [default to undefined] |
| **operateType**   | **string**                                                             |             | [optional] [default to undefined] |
| **versionId**     | **string**                                                             |             | [optional] [default to undefined] |
| **applyList**     | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |
| **verifyList**    | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |
| **satelliteName** | **string**                                                             |             | [optional] [default to undefined] |
| **groupInfo**     | **string**                                                             |             | [optional] [default to undefined] |
| **createTime**    | **string**                                                             |             | [optional] [default to undefined] |
| **endTime**       | **string**                                                             |             | [optional] [default to undefined] |
| **insData**       | [**InstructionCoreDataVo**](InstructionCoreDataVo.md)                  |             | [optional] [default to undefined] |
| **changeData**    | [**InstructionCoreDataVo**](InstructionCoreDataVo.md)                  |             | [optional] [default to undefined] |

## Example

```typescript
import { InstructionApplyLog } from './api'

const instance: InstructionApplyLog = {
  satelliteId,
  insStatus,
  operateType,
  versionId,
  applyList,
  verifyList,
  satelliteName,
  groupInfo,
  createTime,
  endTime,
  insData,
  changeData,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
