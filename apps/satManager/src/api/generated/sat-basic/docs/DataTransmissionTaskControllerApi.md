# DataTransmissionTaskControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**dataTransmissionTaskControllerDelete**](#datatransmissiontaskcontrollerdelete) | **POST** /dataTransmissionTask/delete | 删除数传任务|
|[**dataTransmissionTaskControllerGetVirtualChannelQuality**](#datatransmissiontaskcontrollergetvirtualchannelquality) | **POST** /dataTransmissionTask/getVirtualChannelQuality | 获取虚拟信道连续性质量|
|[**dataTransmissionTaskControllerListPageByYjz**](#datatransmissiontaskcontrollerlistpagebyyjz) | **POST** /dataTransmissionTask/listPageByYjz | 数传任务列表（分页）|
|[**dataTransmissionTaskControllerListPaging**](#datatransmissiontaskcontrollerlistpaging) | **POST** /dataTransmissionTask/listPaging | 展示数传任务圈次（分页）|
|[**dataTransmissionTaskControllerSaveBatch**](#datatransmissiontaskcontrollersavebatch) | **POST** /dataTransmissionTask/saveBatch | 批量保存数传任务|
|[**dataTransmissionTaskControllerUpdate**](#datatransmissiontaskcontrollerupdate) | **POST** /dataTransmissionTask/update | 更新数传任务|
|[**dataTransmissionTaskControllerUpdateDutyLog**](#datatransmissiontaskcontrollerupdatedutylog) | **POST** /dataTransmissionTask/updateDutyLog | 更新数传值班日志|

# **dataTransmissionTaskControllerDelete**
> CommonResponseObject dataTransmissionTaskControllerDelete()

删除数传任务及其关联指令

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let taskId: string; // (default to undefined)

const { status, data } = await apiInstance.dataTransmissionTaskControllerDelete(
    taskId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskId** | [**string**] |  | defaults to undefined|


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

# **dataTransmissionTaskControllerGetVirtualChannelQuality**
> CommonResponseObject dataTransmissionTaskControllerGetVirtualChannelQuality()

获取数传任务虚拟信道帧连续性质量图表数据

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let taskId: string; // (default to undefined)

const { status, data } = await apiInstance.dataTransmissionTaskControllerGetVirtualChannelQuality(
    taskId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskId** | [**string**] |  | defaults to undefined|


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

# **dataTransmissionTaskControllerListPageByYjz**
> CommonResponsePageBDataTransmissionTask dataTransmissionTaskControllerListPageByYjz(queryDataTransDto)

按条件分页查询数传任务列表

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration,
    QueryDataTransDto
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let queryDataTransDto: QueryDataTransDto; //

const { status, data } = await apiInstance.dataTransmissionTaskControllerListPageByYjz(
    queryDataTransDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryDataTransDto** | **QueryDataTransDto**|  | |


### Return type

**CommonResponsePageBDataTransmissionTask**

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

# **dataTransmissionTaskControllerListPaging**
> CommonResponseObject dataTransmissionTaskControllerListPaging(dataTransmissionTaskEditVO)

分页展示数传任务圈次并补充地面站、指令等信息

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration,
    DataTransmissionTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let dataTransmissionTaskEditVO: DataTransmissionTaskEditVO; //

const { status, data } = await apiInstance.dataTransmissionTaskControllerListPaging(
    dataTransmissionTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataTransmissionTaskEditVO** | **DataTransmissionTaskEditVO**|  | |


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

# **dataTransmissionTaskControllerSaveBatch**
> CommonResponseObject dataTransmissionTaskControllerSaveBatch(batchDataTransmissionTaskEditVO)

批量保存多个数传任务，支持一次性创建或更新多个数传任务

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration,
    BatchDataTransmissionTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let batchDataTransmissionTaskEditVO: BatchDataTransmissionTaskEditVO; //

const { status, data } = await apiInstance.dataTransmissionTaskControllerSaveBatch(
    batchDataTransmissionTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchDataTransmissionTaskEditVO** | **BatchDataTransmissionTaskEditVO**|  | |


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

# **dataTransmissionTaskControllerUpdate**
> CommonResponseString dataTransmissionTaskControllerUpdate(dataTransmissionTaskEditVO)

更新单个数传任务的信息，包括任务时间、关联的测控计划、指令模板等

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration,
    DataTransmissionTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let dataTransmissionTaskEditVO: DataTransmissionTaskEditVO; //

const { status, data } = await apiInstance.dataTransmissionTaskControllerUpdate(
    dataTransmissionTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataTransmissionTaskEditVO** | **DataTransmissionTaskEditVO**|  | |


### Return type

**CommonResponseString**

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

# **dataTransmissionTaskControllerUpdateDutyLog**
> CommonResponseBoolean dataTransmissionTaskControllerUpdateDutyLog(updateTelemetryDutyLogDto)

更新指定传值的值班日志

### Example

```typescript
import {
    DataTransmissionTaskControllerApi,
    Configuration,
    UpdateTelemetryDutyLogDto
} from './api';

const configuration = new Configuration();
const apiInstance = new DataTransmissionTaskControllerApi(configuration);

let updateTelemetryDutyLogDto: UpdateTelemetryDutyLogDto; //

const { status, data } = await apiInstance.dataTransmissionTaskControllerUpdateDutyLog(
    updateTelemetryDutyLogDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateTelemetryDutyLogDto** | **UpdateTelemetryDutyLogDto**|  | |


### Return type

**CommonResponseBoolean**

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

