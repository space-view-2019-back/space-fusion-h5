# NotifyTasks

## Properties

| Name            | Type                                                     | Description | Notes                             |
| --------------- | -------------------------------------------------------- | ----------- | --------------------------------- |
| **provider**    | **string**                                               |             | [optional] [default to undefined] |
| **type**        | **string**                                               |             | [default to undefined]            |
| **description** | **string**                                               |             | [optional] [default to undefined] |
| **tasks**       | [**Array&lt;NotifyTaskDetail&gt;**](NotifyTaskDetail.md) |             | [default to undefined]            |

## Example

```typescript
import { NotifyTasks } from './api'

const instance: NotifyTasks = {
  provider,
  type,
  description,
  tasks,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
