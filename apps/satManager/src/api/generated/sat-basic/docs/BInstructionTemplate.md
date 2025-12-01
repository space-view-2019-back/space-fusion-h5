# BInstructionTemplate

## Properties

| Name                  | Type                                                 | Description | Notes                             |
| --------------------- | ---------------------------------------------------- | ----------- | --------------------------------- |
| **id**                | **string**                                           |             | [optional] [default to undefined] |
| **name**              | **string**                                           |             | [optional] [default to undefined] |
| **description**       | **string**                                           |             | [optional] [default to undefined] |
| **createUserId**      | **string**                                           |             | [optional] [default to undefined] |
| **createTime**        | **string**                                           |             | [optional] [default to undefined] |
| **updateUserId**      | **string**                                           |             | [optional] [default to undefined] |
| **updateTime**        | **string**                                           |             | [optional] [default to undefined] |
| **satelliteId**       | **string**                                           |             | [optional] [default to undefined] |
| **type**              | **string**                                           |             | [optional] [default to undefined] |
| **sort**              | **number**                                           |             | [optional] [default to undefined] |
| **openApi**           | **boolean**                                          |             | [optional] [default to undefined] |
| **createUser**        | [**UserBasicInfoVo**](UserBasicInfoVo.md)            |             | [optional] [default to undefined] |
| **updateUser**        | [**UserBasicInfoVo**](UserBasicInfoVo.md)            |             | [optional] [default to undefined] |
| **blockCategoryList** | [**Array&lt;BBlockCategory&gt;**](BBlockCategory.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BInstructionTemplate } from './api'

const instance: BInstructionTemplate = {
  id,
  name,
  description,
  createUserId,
  createTime,
  updateUserId,
  updateTime,
  satelliteId,
  type,
  sort,
  openApi,
  createUser,
  updateUser,
  blockCategoryList,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
