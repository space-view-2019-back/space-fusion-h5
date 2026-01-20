# ImagingTaskControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**imagingTaskControllerDelete**](#imagingtaskcontrollerdelete) | **POST** /imagingTask/delete | |
|[**imagingTaskControllerListPaging**](#imagingtaskcontrollerlistpaging) | **POST** /imagingTask/listPaging | |
|[**imagingTaskControllerSaveBatch**](#imagingtaskcontrollersavebatch) | **POST** /imagingTask/saveBatch | 批量保存成像任务|
|[**imagingTaskControllerShowDetail**](#imagingtaskcontrollershowdetail) | **POST** /imagingTask/showDetail | |
|[**imagingTaskControllerUpdate**](#imagingtaskcontrollerupdate) | **POST** /imagingTask/update | 更新成像任务|

# **imagingTaskControllerDelete**
> CommonResponseObject imagingTaskControllerDelete()


### Example

```typescript
import {
    ImagingTaskControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ImagingTaskControllerApi(configuration);

let taskId: string; // (default to undefined)

const { status, data } = await apiInstance.imagingTaskControllerDelete(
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

# **imagingTaskControllerListPaging**
> CommonResponseObject imagingTaskControllerListPaging(imagingTaskEditVO)


### Example

```typescript
import {
    ImagingTaskControllerApi,
    Configuration,
    ImagingTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new ImagingTaskControllerApi(configuration);

let imagingTaskEditVO: ImagingTaskEditVO; //

const { status, data } = await apiInstance.imagingTaskControllerListPaging(
    imagingTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingTaskEditVO** | **ImagingTaskEditVO**|  | |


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

# **imagingTaskControllerSaveBatch**
> CommonResponseObject imagingTaskControllerSaveBatch(batchSaveImagingTaskEditVO)

批量保存多个成像任务，支持一次性创建或更新多个成像任务

### Example

```typescript
import {
    ImagingTaskControllerApi,
    Configuration,
    BatchSaveImagingTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new ImagingTaskControllerApi(configuration);

let batchSaveImagingTaskEditVO: BatchSaveImagingTaskEditVO; //

const { status, data } = await apiInstance.imagingTaskControllerSaveBatch(
    batchSaveImagingTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSaveImagingTaskEditVO** | **BatchSaveImagingTaskEditVO**|  | |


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

# **imagingTaskControllerShowDetail**
> CommonResponseObject imagingTaskControllerShowDetail()


### Example

```typescript
import {
    ImagingTaskControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ImagingTaskControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.imagingTaskControllerShowDetail(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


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

# **imagingTaskControllerUpdate**
> CommonResponseObject imagingTaskControllerUpdate(imagingTaskEditVO)

更新单个成像任务的信息，包括任务时间、关联的测控计划、指令模板等

### Example

```typescript
import {
    ImagingTaskControllerApi,
    Configuration,
    ImagingTaskEditVO
} from './api';

const configuration = new Configuration();
const apiInstance = new ImagingTaskControllerApi(configuration);

let imagingTaskEditVO: ImagingTaskEditVO; //

const { status, data } = await apiInstance.imagingTaskControllerUpdate(
    imagingTaskEditVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingTaskEditVO** | **ImagingTaskEditVO**|  | |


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

