# ParamReportApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramReportControllerAddReportQueue**](#paramreportcontrolleraddreportqueue) | **POST** /paramReport/addReportQueue | |
|[**paramReportControllerConditionPreview**](#paramreportcontrollerconditionpreview) | **POST** /paramReport/conditionPreview | |
|[**paramReportControllerDeleteReport**](#paramreportcontrollerdeletereport) | **POST** /paramReport/deleteReport | |
|[**paramReportControllerExtParam**](#paramreportcontrollerextparam) | **POST** /paramReport/extParam | |
|[**paramReportControllerReportListPage**](#paramreportcontrollerreportlistpage) | **POST** /paramReport/reportListPage | |
|[**paramReportControllerReportPreview**](#paramreportcontrollerreportpreview) | **POST** /paramReport/reportPreview | |
|[**paramReportControllerSaveReport**](#paramreportcontrollersavereport) | **POST** /paramReport/saveReport | |
|[**paramReportControllerShareReport**](#paramreportcontrollersharereport) | **POST** /paramReport/shareReport | |

# **paramReportControllerAddReportQueue**
> CommonResponseString paramReportControllerAddReportQueue(paramReportQueueDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    ParamReportQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let paramReportQueueDTO: ParamReportQueueDTO; //

const { status, data } = await apiInstance.paramReportControllerAddReportQueue(
    paramReportQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramReportQueueDTO** | **ParamReportQueueDTO**|  | |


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

# **paramReportControllerConditionPreview**
> CommonResponseParamReportQueueDTO paramReportControllerConditionPreview(reportPreviewDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    ReportPreviewDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let reportPreviewDTO: ReportPreviewDTO; //

const { status, data } = await apiInstance.paramReportControllerConditionPreview(
    reportPreviewDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **reportPreviewDTO** | **ReportPreviewDTO**|  | |


### Return type

**CommonResponseParamReportQueueDTO**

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

# **paramReportControllerDeleteReport**
> CommonResponseString paramReportControllerDeleteReport(deleteReportDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    DeleteReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let deleteReportDTO: DeleteReportDTO; //

const { status, data } = await apiInstance.paramReportControllerDeleteReport(
    deleteReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **deleteReportDTO** | **DeleteReportDTO**|  | |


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

# **paramReportControllerExtParam**
> CommonResponseReportExtParamVO paramReportControllerExtParam(aiReportParamExtDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    AiReportParamExtDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let aiReportParamExtDTO: AiReportParamExtDTO; //

const { status, data } = await apiInstance.paramReportControllerExtParam(
    aiReportParamExtDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **aiReportParamExtDTO** | **AiReportParamExtDTO**|  | |


### Return type

**CommonResponseReportExtParamVO**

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

# **paramReportControllerReportListPage**
> CommonResponsePageParamReportDetailVO paramReportControllerReportListPage(queryParamReportDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    QueryParamReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let queryParamReportDTO: QueryParamReportDTO; //

const { status, data } = await apiInstance.paramReportControllerReportListPage(
    queryParamReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamReportDTO** | **QueryParamReportDTO**|  | |


### Return type

**CommonResponsePageParamReportDetailVO**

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

# **paramReportControllerReportPreview**
> CommonResponseParamReportDataVO paramReportControllerReportPreview(reportPreviewDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    ReportPreviewDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let reportPreviewDTO: ReportPreviewDTO; //

const { status, data } = await apiInstance.paramReportControllerReportPreview(
    reportPreviewDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **reportPreviewDTO** | **ReportPreviewDTO**|  | |


### Return type

**CommonResponseParamReportDataVO**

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

# **paramReportControllerSaveReport**
> CommonResponseString paramReportControllerSaveReport(saveParamReportDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    SaveParamReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let saveParamReportDTO: SaveParamReportDTO; //

const { status, data } = await apiInstance.paramReportControllerSaveReport(
    saveParamReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveParamReportDTO** | **SaveParamReportDTO**|  | |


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

# **paramReportControllerShareReport**
> CommonResponseString paramReportControllerShareReport(shareReportDTO)


### Example

```typescript
import {
    ParamReportApi,
    Configuration,
    ShareReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamReportApi(configuration);

let shareReportDTO: ShareReportDTO; //

const { status, data } = await apiInstance.paramReportControllerShareReport(
    shareReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **shareReportDTO** | **ShareReportDTO**|  | |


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

