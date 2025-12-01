# ImportInsExcelDTO

## Properties

| Name               | Type                                                                   | Description | Notes                             |
| ------------------ | ---------------------------------------------------------------------- | ----------- | --------------------------------- |
| **insType**        | **string**                                                             |             | [default to undefined]            |
| **fileCode**       | **string**                                                             |             | [default to undefined]            |
| **insCode**        | **string**                                                             |             | [default to undefined]            |
| **insName**        | **string**                                                             |             | [default to undefined]            |
| **insContent**     | **string**                                                             |             | [default to undefined]            |
| **enable**         | **string**                                                             |             | [default to undefined]            |
| **verifyUser**     | **string**                                                             |             | [default to undefined]            |
| **applyUser**      | **string**                                                             |             | [optional] [default to undefined] |
| **verifyInfoList** | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |
| **applyInfoList**  | [**Array&lt;InstructionApplyInfoDTO&gt;**](InstructionApplyInfoDTO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { ImportInsExcelDTO } from './api'

const instance: ImportInsExcelDTO = {
  insType,
  fileCode,
  insCode,
  insName,
  insContent,
  enable,
  verifyUser,
  applyUser,
  verifyInfoList,
  applyInfoList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
