# ProviderControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-information*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**providerControllerCombineTasks**](#providercontrollercombinetasks) | **POST** /provider/combineTasks | 合并任务|
|[**providerControllerConfirmApplication**](#providercontrollerconfirmapplication) | **POST** /provider/confirmApplication | 资源申请确认通知|
|[**providerControllerFilePushNotify**](#providercontrollerfilepushnotify) | **POST** /provider/filePush/notify | 文件推送到达通知|
|[**providerControllerInfoFilePushNotify**](#providercontrollerinfofilepushnotify) | **POST** /provider/info/filePush/notify | 文件推送通知（推送至供应商）|
|[**providerControllerNotifyTasks**](#providercontrollernotifytasks) | **POST** /provider/notifyTasks | 任务通知|
|[**providerControllerNotifyTelemetryPlanStart**](#providercontrollernotifytelemetryplanstart) | **POST** /provider/notify/telemetryPlan/start | 通知圈次开始|
|[**providerControllerSecretKeyChangeNotify**](#providercontrollersecretkeychangenotify) | **POST** /provider/secretKeyChange/notify | 密钥更换通知|
|[**providerControllerSeparateTasks**](#providercontrollerseparatetasks) | **POST** /provider/separateTasks | 拆分任务|

# **providerControllerCombineTasks**
> CommonResponseObject providerControllerCombineTasks(combineTasks)

将多个测控圈次任务合并为一个任务

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    CombineTasks
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let combineTasks: CombineTasks; //

const { status, data } = await apiInstance.providerControllerCombineTasks(
    combineTasks
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **combineTasks** | **CombineTasks**|  | |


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

# **providerControllerConfirmApplication**
> CommonResponseObject providerControllerConfirmApplication(hyPlanAppNotifyDTO)

接收供应商的资源申请结果通知，更新测控任务或数传任务状态，并推送钉钉通知

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    HyPlanAppNotifyDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let hyPlanAppNotifyDTO: HyPlanAppNotifyDTO; //

const { status, data } = await apiInstance.providerControllerConfirmApplication(
    hyPlanAppNotifyDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **hyPlanAppNotifyDTO** | **HyPlanAppNotifyDTO**|  | |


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

# **providerControllerFilePushNotify**
> CommonResponseBoolean providerControllerFilePushNotify()

供应商调用此接口通知文件推送到达，触发FTP文件扫描

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let satelliteCatlogNum: string; // (default to undefined)
let fileName: string; // (default to undefined)
let fileSize: string; // (default to undefined)
let filePath: string; // (default to undefined)
let md5: string; // (default to undefined)

const { status, data } = await apiInstance.providerControllerFilePushNotify(
    satelliteCatlogNum,
    fileName,
    fileSize,
    filePath,
    md5
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteCatlogNum** | [**string**] |  | defaults to undefined|
| **fileName** | [**string**] |  | defaults to undefined|
| **fileSize** | [**string**] |  | defaults to undefined|
| **filePath** | [**string**] |  | defaults to undefined|
| **md5** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBoolean**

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

# **providerControllerInfoFilePushNotify**
> CommonResponseBoolean providerControllerInfoFilePushNotify(reqFilePush)

向供应商推送文件到达通知

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let reqFilePush: Array<ReqFilePush>; //

const { status, data } = await apiInstance.providerControllerInfoFilePushNotify(
    reqFilePush
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **reqFilePush** | **Array<ReqFilePush>**|  | |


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

# **providerControllerNotifyTasks**
> CommonResponseBoolean providerControllerNotifyTasks(notifyTasks)

接收供应商的任务通知，支持添加、更新、取消测控任务和数传任务

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    NotifyTasks
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let notifyTasks: NotifyTasks; //

const { status, data } = await apiInstance.providerControllerNotifyTasks(
    notifyTasks
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **notifyTasks** | **NotifyTasks**|  | |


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

# **providerControllerNotifyTelemetryPlanStart**
> CommonResponseObject providerControllerNotifyTelemetryPlanStart()

接收23所通知，查找并启动指定卫星的圈次指令队列

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.providerControllerNotifyTelemetryPlanStart(
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|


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

# **providerControllerSecretKeyChangeNotify**
> CommonResponseObject providerControllerSecretKeyChangeNotify()

供应商通知密钥更换，系统会根据日期查找对应的密钥并更新到Redis

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let dateTime: string; // (default to undefined)

const { status, data } = await apiInstance.providerControllerSecretKeyChangeNotify(
    dateTime
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dateTime** | [**string**] |  | defaults to undefined|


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

# **providerControllerSeparateTasks**
> CommonResponseObject providerControllerSeparateTasks(separateTasks)

将合并的测控圈次任务拆分为多个独立任务

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    SeparateTasks
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let separateTasks: SeparateTasks; //

const { status, data } = await apiInstance.providerControllerSeparateTasks(
    separateTasks
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **separateTasks** | **SeparateTasks**|  | |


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

