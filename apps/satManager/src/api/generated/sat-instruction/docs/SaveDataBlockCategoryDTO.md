# SaveDataBlockCategoryDTO

## Properties

| Name                                     | Type                                                                                 | Description | Notes                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------ | ----------- | --------------------------------- |
| **satelliteId**                          | **string**                                                                           |             | [default to undefined]            |
| **id**                                   | **string**                                                                           |             | [optional] [default to undefined] |
| **type**                                 | **string**                                                                           |             | [default to undefined]            |
| **name**                                 | **string**                                                                           |             | [optional] [default to undefined] |
| **description**                          | **string**                                                                           |             | [optional] [default to undefined] |
| **sort**                                 | **number**                                                                           |             | [optional] [default to undefined] |
| **dataBlockInstructionCategoryTypeList** | [**Array&lt;SaveDataBlockCategoryDetailDTO&gt;**](SaveDataBlockCategoryDetailDTO.md) |             | [default to undefined]            |

## Example

```typescript
import { SaveDataBlockCategoryDTO } from './api'

const instance: SaveDataBlockCategoryDTO = {
  satelliteId,
  id,
  type,
  name,
  description,
  sort,
  dataBlockInstructionCategoryTypeList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
