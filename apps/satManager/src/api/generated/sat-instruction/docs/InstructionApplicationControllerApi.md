# InstructionApplicationControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionApplicationControllerAcceptResult**](#instructionapplicationcontrolleracceptresult) | **GET** /instructionApplication/acceptResult | 获取指令申请审批结果|
|[**instructionApplicationControllerListPage**](#instructionapplicationcontrollerlistpage) | **POST** /instructionApplication/listPage | 分页查询指令申请|
|[**instructionApplicationControllerReject**](#instructionapplicationcontrollerreject) | **POST** /instructionApplication/reject | 拒绝指令申请|
|[**instructionApplicationControllerSendAcceptResult**](#instructionapplicationcontrollersendacceptresult) | **GET** /instructionApplication/sendAcceptResult | |
|[**instructionApplicationControllerSendResult**](#instructionapplicationcontrollersendresult) | **GET** /instructionApplication/sendResult | |
|[**instructionApplicationControllerSubmit**](#instructionapplicationcontrollersubmit) | **POST** /instructionApplication/submit | 提交指令上注申请|
|[**instructionApplicationControllerUnHandleCount**](#instructionapplicationcontrollerunhandlecount) | **GET** /instructionApplication/unHandleCount | 获取待处理申请数量|

# **instructionApplicationControllerAcceptResult**
> CommonResponseAppAcceptResultVo instructionApplicationControllerAcceptResult()

根据申请ID获取指令上注申请的审批结果

### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let applicationId: string; // (default to undefined)
let notifyEf: boolean; // (default to undefined)

const { status, data } = await apiInstance.instructionApplicationControllerAcceptResult(
    applicationId,
    notifyEf
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **applicationId** | [**string**] |  | defaults to undefined|
| **notifyEf** | [**boolean**] |  | defaults to undefined|


### Return type

**CommonResponseAppAcceptResultVo**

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

# **instructionApplicationControllerListPage**
> CommonResponsePageBInstructionApplication instructionApplicationControllerListPage(queryInsAppDto)

分页查询指令上注申请列表

### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration,
    QueryInsAppDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let queryInsAppDto: QueryInsAppDto; //

const { status, data } = await apiInstance.instructionApplicationControllerListPage(
    queryInsAppDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryInsAppDto** | **QueryInsAppDto**|  | |


### Return type

**CommonResponsePageBInstructionApplication**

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

# **instructionApplicationControllerReject**
> CommonResponseObject instructionApplicationControllerReject(insAppRejectDto)

拒绝指令上注申请，并清除相关指令

### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration,
    InsAppRejectDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let insAppRejectDto: InsAppRejectDto; //

const { status, data } = await apiInstance.instructionApplicationControllerReject(
    insAppRejectDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **insAppRejectDto** | **InsAppRejectDto**|  | |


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

# **instructionApplicationControllerSendAcceptResult**
> CommonResponseString instructionApplicationControllerSendAcceptResult()


### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionApplicationControllerSendAcceptResult(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseString**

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

# **instructionApplicationControllerSendResult**
> CommonResponseAppSendResultVo instructionApplicationControllerSendResult()


### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let applicationId: string; // (default to undefined)
let notifyEf: boolean; // (default to undefined)

const { status, data } = await apiInstance.instructionApplicationControllerSendResult(
    applicationId,
    notifyEf
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **applicationId** | [**string**] |  | defaults to undefined|
| **notifyEf** | [**boolean**] |  | defaults to undefined|


### Return type

**CommonResponseAppSendResultVo**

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

# **instructionApplicationControllerSubmit**
> CommonResponseAppSendResultVo instructionApplicationControllerSubmit(sendEfTemplateRequestDto)

提交指令上注申请，支持通过指令模板生成指令并提交申请

### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration,
    SendEfTemplateRequestDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

let sendEfTemplateRequestDto: SendEfTemplateRequestDto; //

const { status, data } = await apiInstance.instructionApplicationControllerSubmit(
    sendEfTemplateRequestDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **sendEfTemplateRequestDto** | **SendEfTemplateRequestDto**|  | |


### Return type

**CommonResponseAppSendResultVo**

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

# **instructionApplicationControllerUnHandleCount**
> CommonResponseLong instructionApplicationControllerUnHandleCount()

查询未处理的指令上注申请数量

### Example

```typescript
import {
    InstructionApplicationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionApplicationControllerApi(configuration);

const { status, data } = await apiInstance.instructionApplicationControllerUnHandleCount();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseLong**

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

