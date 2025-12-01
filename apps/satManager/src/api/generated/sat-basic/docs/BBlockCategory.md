# BBlockCategory

## Properties

| Name                                     | Type                                                                                       | Description | Notes                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ | ----------- | --------------------------------- |
| **id**                                   | **string**                                                                                 |             | [optional] [default to undefined] |
| **type**                                 | **string**                                                                                 |             | [optional] [default to undefined] |
| **name**                                 | **string**                                                                                 |             | [optional] [default to undefined] |
| **description**                          | **string**                                                                                 |             | [optional] [default to undefined] |
| **satelliteId**                          | **string**                                                                                 |             | [optional] [default to undefined] |
| **sort**                                 | **number**                                                                                 |             | [optional] [default to undefined] |
| **instructionBlockCategoryDetailList**   | [**Array&lt;BInstructionBlockCategoryDetail&gt;**](BInstructionBlockCategoryDetail.md)     |             | [optional] [default to undefined] |
| **dataBlockInstructionCategoryTypeList** | [**Array&lt;RDataBlockInstructionCategoryType&gt;**](RDataBlockInstructionCategoryType.md) |             | [optional] [default to undefined] |
| **applicationId**                        | **string**                                                                                 |             | [optional] [default to undefined] |

## Example

```typescript
import { BBlockCategory } from './api'

const instance: BBlockCategory = {
  id,
  type,
  name,
  description,
  satelliteId,
  sort,
  instructionBlockCategoryDetailList,
  dataBlockInstructionCategoryTypeList,
  applicationId,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
