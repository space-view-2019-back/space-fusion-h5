# SaveInstructionTemplateDTO

## Properties

| Name                  | Type                                                                             | Description | Notes                             |
| --------------------- | -------------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**       | **string**                                                                       |             | [default to undefined]            |
| **id**                | **string**                                                                       |             | [optional] [default to undefined] |
| **name**              | **string**                                                                       |             | [default to undefined]            |
| **description**       | **string**                                                                       |             | [optional] [default to undefined] |
| **type**              | **string**                                                                       |             | [default to undefined]            |
| **blockCategoryList** | [**Array&lt;SaveTemplateBlockCategoryDTO&gt;**](SaveTemplateBlockCategoryDTO.md) |             | [default to undefined]            |

## Example

```typescript
import { SaveInstructionTemplateDTO } from './api'

const instance: SaveInstructionTemplateDTO = {
  satelliteId,
  id,
  name,
  description,
  type,
  blockCategoryList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
