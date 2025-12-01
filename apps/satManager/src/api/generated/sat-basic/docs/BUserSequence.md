# BUserSequence

## Properties

| Name                         | Type                                                                     | Description | Notes                             |
| ---------------------------- | ------------------------------------------------------------------------ | ----------- | --------------------------------- |
| **id**                       | **string**                                                               |             | [optional] [default to undefined] |
| **name**                     | **string**                                                               |             | [optional] [default to undefined] |
| **description**              | **string**                                                               |             | [optional] [default to undefined] |
| **insertTime**               | **string**                                                               |             | [optional] [default to undefined] |
| **sort**                     | **number**                                                               |             | [optional] [default to undefined] |
| **userId**                   | **string**                                                               |             | [optional] [default to undefined] |
| **satelliteId**              | **string**                                                               |             | [optional] [default to undefined] |
| **userSequenceInstructions** | [**Array&lt;RUserSequenceInstruction&gt;**](RUserSequenceInstruction.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BUserSequence } from './api'

const instance: BUserSequence = {
  id,
  name,
  description,
  insertTime,
  sort,
  userId,
  satelliteId,
  userSequenceInstructions,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
