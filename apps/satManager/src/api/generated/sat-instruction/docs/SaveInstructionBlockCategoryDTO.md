# SaveInstructionBlockCategoryDTO

## Properties

| Name                                   | Type                                                                                               | Description | Notes                             |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**                        | **string**                                                                                         |             | [default to undefined]            |
| **id**                                 | **string**                                                                                         |             | [optional] [default to undefined] |
| **type**                               | **string**                                                                                         |             | [default to undefined]            |
| **name**                               | **string**                                                                                         |             | [optional] [default to undefined] |
| **description**                        | **string**                                                                                         |             | [optional] [default to undefined] |
| **sort**                               | **number**                                                                                         |             | [optional] [default to undefined] |
| **instructionBlockCategoryDetailList** | [**Array&lt;SaveInstructionBlockCategoryDetailDTO&gt;**](SaveInstructionBlockCategoryDetailDTO.md) |             | [default to undefined]            |

## Example

```typescript
import { SaveInstructionBlockCategoryDTO } from './api'

const instance: SaveInstructionBlockCategoryDTO = {
  satelliteId,
  id,
  type,
  name,
  description,
  sort,
  instructionBlockCategoryDetailList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
