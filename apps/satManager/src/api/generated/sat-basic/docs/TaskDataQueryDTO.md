# TaskDataQueryDTO

## Properties

| Name               | Type                                  | Description | Notes                             |
| ------------------ | ------------------------------------- | ----------- | --------------------------------- |
| **satelliteId**    | **string**                            |             | [default to undefined]            |
| **taskDataType**   | **string**                            |             | [optional] [default to undefined] |
| **taskDataStatus** | **string**                            |             | [optional] [default to undefined] |
| **timeRange**      | **Array&lt;string&gt;**               |             | [optional] [default to undefined] |
| **page**           | [**PageBTaskData**](PageBTaskData.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { TaskDataQueryDTO } from './api'

const instance: TaskDataQueryDTO = {
  satelliteId,
  taskDataType,
  taskDataStatus,
  timeRange,
  page,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
