# SaveUserSeqDTO

## Properties

| Name              | Type                                               | Description | Notes                             |
| ----------------- | -------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**   | **string**                                         |             | [default to undefined]            |
| **id**            | **string**                                         |             | [optional] [default to undefined] |
| **name**          | **string**                                         |             | [default to undefined]            |
| **description**   | **string**                                         |             | [optional] [default to undefined] |
| **insSeqDTOList** | [**Array&lt;UserInsSeqDTO&gt;**](UserInsSeqDTO.md) |             | [default to undefined]            |
| **add**           | **boolean**                                        |             | [optional] [default to undefined] |

## Example

```typescript
import { SaveUserSeqDTO } from './api'

const instance: SaveUserSeqDTO = {
  satelliteId,
  id,
  name,
  description,
  insSeqDTOList,
  add,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
