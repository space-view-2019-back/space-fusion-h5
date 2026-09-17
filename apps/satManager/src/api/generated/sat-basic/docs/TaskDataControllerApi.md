# TaskDataControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**taskDataControllerFileDownload**](#taskdatacontrollerfiledownload) | **POST** /taskData/fileDownload | 下载任务数据文件|
|[**taskDataControllerGetHandleConfig**](#taskdatacontrollergethandleconfig) | **POST** /taskData/getHandleConfig | 获取卫星文件处理类型|
|[**taskDataControllerGetTaskDataType**](#taskdatacontrollergettaskdatatype) | **POST** /taskData/getTaskDataType | 获取任务文件类型接口|
|[**taskDataControllerHandleTaskData**](#taskdatacontrollerhandletaskdata) | **POST** /taskData/handleTaskData | 处理任务数据|
|[**taskDataControllerListPaging**](#taskdatacontrollerlistpaging) | **POST** /taskData/listPaging | 查询任务数据列表（分页）|

# **taskDataControllerFileDownload**
> CommonResponseObject taskDataControllerFileDownload(taskDataDownloadDTO)

根据任务数据ID从OBS下载对应的数据文件到前端

### Example

```typescript
import {
    TaskDataControllerApi,
    Configuration,
    TaskDataDownloadDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskDataControllerApi(configuration);

let taskDataDownloadDTO: TaskDataDownloadDTO; //

const { status, data } = await apiInstance.taskDataControllerFileDownload(
    taskDataDownloadDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskDataDownloadDTO** | **TaskDataDownloadDTO**|  | |


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerGetHandleConfig**
> CommonResponseObject taskDataControllerGetHandleConfig(querySatelliteDTO)

获取指定卫星的文件处理类型配置

### Example

```typescript
import {
    TaskDataControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskDataControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.taskDataControllerGetHandleConfig(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerGetTaskDataType**
> CommonResponseObject taskDataControllerGetTaskDataType()

获取任务文件类型下拉选项列表

### Example

```typescript
import {
    TaskDataControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskDataControllerApi(configuration);

const { status, data } = await apiInstance.taskDataControllerGetTaskDataType();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerHandleTaskData**
> CommonResponseObject taskDataControllerHandleTaskData(taskDataHandleTypeDTO)

校验并处理任务数据，支持不同类型与虚拟通道配置

### Example

```typescript
import {
    TaskDataControllerApi,
    Configuration,
    TaskDataHandleTypeDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskDataControllerApi(configuration);

let taskDataHandleTypeDTO: TaskDataHandleTypeDTO; //

const { status, data } = await apiInstance.taskDataControllerHandleTaskData(
    taskDataHandleTypeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskDataHandleTypeDTO** | **TaskDataHandleTypeDTO**|  | |


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskDataControllerListPaging**
> CommonResponseObject taskDataControllerListPaging(taskDataQueryDTO)

分页查询任务数据列表，支持遥测帧与数传任务数据关联展示

### Example

```typescript
import {
    TaskDataControllerApi,
    Configuration,
    TaskDataQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskDataControllerApi(configuration);

let taskDataQueryDTO: TaskDataQueryDTO; //

const { status, data } = await apiInstance.taskDataControllerListPaging(
    taskDataQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskDataQueryDTO** | **TaskDataQueryDTO**|  | |


### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

