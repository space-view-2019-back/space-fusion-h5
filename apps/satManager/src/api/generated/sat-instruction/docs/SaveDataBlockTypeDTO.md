# SaveDataBlockTypeDTO

## Properties

| Name                        | Type                                                                         | Description | Notes                             |
| --------------------------- | ---------------------------------------------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**             | **string**                                                                   |             | [default to undefined]            |
| **id**                      | **string**                                                                   |             | [optional] [default to undefined] |
| **name**                    | **string**                                                                   |             | [default to undefined]            |
| **description**             | **string**                                                                   |             | [optional] [default to undefined] |
| **dataBlockTypeDetailList** | [**Array&lt;SaveDataBlockTypeDetailDTO&gt;**](SaveDataBlockTypeDetailDTO.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { SaveDataBlockTypeDTO } from './api'

const instance: SaveDataBlockTypeDTO = {
  satelliteId,
  id,
  name,
  description,
  dataBlockTypeDetailList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
