# BTaskData

## Properties

| Name                     | Type                                                  | Description | Notes                             |
| ------------------------ | ----------------------------------------------------- | ----------- | --------------------------------- |
| **id**                   | **string**                                            |             | [optional] [default to undefined] |
| **type**                 | **string**                                            |             | [optional] [default to undefined] |
| **name**                 | **string**                                            |             | [optional] [default to undefined] |
| **size**                 | **string**                                            |             | [optional] [default to undefined] |
| **pathType**             | **string**                                            |             | [optional] [default to undefined] |
| **pathConfig**           | **string**                                            |             | [optional] [default to undefined] |
| **path**                 | **string**                                            |             | [optional] [default to undefined] |
| **status**               | **string**                                            |             | [optional] [default to undefined] |
| **insertTime**           | **string**                                            |             | [optional] [default to undefined] |
| **updateTime**           | **string**                                            |             | [optional] [default to undefined] |
| **taskType**             | **string**                                            |             | [optional] [default to undefined] |
| **taskId**               | **string**                                            |             | [optional] [default to undefined] |
| **detailJson**           | **string**                                            |             | [optional] [default to undefined] |
| **satelliteId**          | **string**                                            |             | [optional] [default to undefined] |
| **parentId**             | **string**                                            |             | [optional] [default to undefined] |
| **isDeleted**            | **boolean**                                           |             | [optional] [default to undefined] |
| **statusDesc**           | **string**                                            |             | [optional] [default to undefined] |
| **groupId**              | **string**                                            |             | [optional] [default to undefined] |
| **handleConfig**         | **string**                                            |             | [optional] [default to undefined] |
| **childrenData**         | [**Array&lt;BTaskData&gt;**](BTaskData.md)            |             | [optional] [default to undefined] |
| **telemetryPlan**        | [**BTelemetryPlan**](BTelemetryPlan.md)               |             | [optional] [default to undefined] |
| **dataTransmissionTask** | [**BDataTransmissionTask**](BDataTransmissionTask.md) |             | [optional] [default to undefined] |

## Example

```typescript
import { BTaskData } from './api'

const instance: BTaskData = {
  id,
  type,
  name,
  size,
  pathType,
  pathConfig,
  path,
  status,
  insertTime,
  updateTime,
  taskType,
  taskId,
  detailJson,
  satelliteId,
  parentId,
  isDeleted,
  statusDesc,
  groupId,
  handleConfig,
  childrenData,
  telemetryPlan,
  dataTransmissionTask,
}
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
