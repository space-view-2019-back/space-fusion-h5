# TaskDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                      | HTTP request                       | Description |
| --------------------------------------------------------------------------- | ---------------------------------- | ----------- |
| [**taskDataControllerGetHandleConfig**](#taskdatacontrollergethandleconfig) | **POST** /taskData/getHandleConfig |             |
| [**taskDataControllerGetTaskDataType**](#taskdatacontrollergettaskdatatype) | **POST** /taskData/getTaskDataType |             |
| [**taskDataControllerHandleTaskData**](#taskdatacontrollerhandletaskdata)   | **POST** /taskData/handleTaskData  |             |
| [**taskDataControllerListPaging**](#taskdatacontrollerlistpaging)           | **POST** /taskData/listPaging      |             |

# **taskDataControllerGetHandleConfig**

> CommonResponseObject taskDataControllerGetHandleConfig(querySatelliteDTO)

### Example

```typescript
import { Configuration, QuerySatelliteDTO, TaskDataControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new TaskDataControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.taskDataControllerGetHandleConfig(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerGetTaskDataType**

> CommonResponseObject taskDataControllerGetTaskDataType()

### Example

```typescript
import { Configuration, TaskDataControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new TaskDataControllerApi(configuration)

const { status, data } = await apiInstance.taskDataControllerGetTaskDataType()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerHandleTaskData**

> CommonResponseObject taskDataControllerHandleTaskData(taskDataHandleTypeDTO)

### Example

```typescript
import {
  Configuration,
  TaskDataControllerApi,
  TaskDataHandleTypeDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new TaskDataControllerApi(configuration)

let taskDataHandleTypeDTO: TaskDataHandleTypeDTO //

const { status, data } = await apiInstance.taskDataControllerHandleTaskData(
  taskDataHandleTypeDTO
)
```

### Parameters

| Name                      | Type                      | Description | Notes |
| ------------------------- | ------------------------- | ----------- | ----- |
| **taskDataHandleTypeDTO** | **TaskDataHandleTypeDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerListPaging**

> CommonResponseObject taskDataControllerListPaging(taskDataQueryDTO)

### Example

```typescript
import { Configuration, TaskDataControllerApi, TaskDataQueryDTO } from './api'

const configuration = new Configuration()
const apiInstance = new TaskDataControllerApi(configuration)

let taskDataQueryDTO: TaskDataQueryDTO //

const { status, data } =
  await apiInstance.taskDataControllerListPaging(taskDataQueryDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **taskDataQueryDTO** | **TaskDataQueryDTO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)
