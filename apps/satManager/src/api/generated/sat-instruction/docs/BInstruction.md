# BInstruction

## Properties

| Name               | Type                                                                   | Description | Notes                             |
| ------------------ | ---------------------------------------------------------------------- | ----------- | --------------------------------- |
| **id**             | **string**                                                             |             | [optional] [default to undefined] |
| **code**           | **string**                                                             |             | [optional] [default to undefined] |
| **fileCode**       | **string**                                                             |             | [optional] [default to undefined] |
| **name**           | **string**                                                             |             | [optional] [default to undefined] |
| **type**           | **string**                                                             |             | [optional] [default to undefined] |
| **content**        | **string**                                                             |             | [optional] [default to undefined] |
| **contentBlock**   | **string**                                                             |             | [optional] [default to undefined] |
| **isDisable**      | **boolean**                                                            |             | [optional] [default to undefined] |
| **satelliteId**    | **string**                                                             |             | [optional] [default to undefined] |
| **category**       | **string**                                                             |             | [optional] [default to undefined] |
| **groupId**        | **string**                                                             |             | [optional] [default to undefined] |
| **commitUserId**   | **string**                                                             |             | [optional] [default to undefined] |
| **versionId**      | **string**                                                             |             | [optional] [default to undefined] |
| **verifyId**       | **string**                                                             |             | [optional] [default to undefined] |
| **status**         | **string**                                                             |             | [optional] [default to undefined] |
| **updateTime**     | **string**                                                             |             | [optional] [default to undefined] |
| **operateType**    | **string**                                                             |             | [optional] [default to undefined] |
| **groupInfo**      | **string**                                                             |             | [optional] [default to undefined] |
| **updateLog**      | [**SInstructionUpdateLog**](SInstructionUpdateLog.md)                  |             | [optional] [default to undefined] |
| **satelliteName**  | **string**                                                             |             | [optional] [default to undefined] |
| **statusDesc**     | **string**                                                             |             | [optional] [default to undefined] |
| **typeDesc**       | **string**                                                             |             | [optional] [default to undefined] |
| **verifyInfoList** | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |
| **applyInfoList**  | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BInstruction } from './api'

const instance: BInstruction = {
  id,
  code,
  fileCode,
  name,
  type,
  content,
  contentBlock,
  isDisable,
  satelliteId,
  category,
  groupId,
  commitUserId,
  versionId,
  verifyId,
  status,
  updateTime,
  operateType,
  groupInfo,
  updateLog,
  satelliteName,
  statusDesc,
  typeDesc,
  verifyInfoList,
  applyInfoList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
