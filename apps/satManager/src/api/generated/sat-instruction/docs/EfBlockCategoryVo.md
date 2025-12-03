# EfBlockCategoryVo

## Properties

| Name                     | Type                                                             | Description | Notes                             |
| ------------------------ | ---------------------------------------------------------------- | ----------- | --------------------------------- |
| **type**                 | **string**                                                       |             | [optional] [default to undefined] |
| **name**                 | **string**                                                       |             | [optional] [default to undefined] |
| **instructionBlockList** | [**Array&lt;EfInstructionBlockVo&gt;**](EfInstructionBlockVo.md) |             | [optional] [default to undefined] |
| **dataBlockList**        | [**Array&lt;EfDataBlockDetailVo&gt;**](EfDataBlockDetailVo.md)   |             | [optional] [default to undefined] |

## Example

```typescript
import { EfBlockCategoryVo } from './api'

const instance: EfBlockCategoryVo = {
  type,
  name,
  instructionBlockList,
  dataBlockList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
