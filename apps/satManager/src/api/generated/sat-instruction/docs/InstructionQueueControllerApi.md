# InstructionQueueControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionQueueControllerGetInsList**](#instructionqueuecontrollergetinslist) | **POST** /instructionQueue/getSendList | |
|[**instructionQueueControllerInsertBlindIns**](#instructionqueuecontrollerinsertblindins) | **POST** /instructionQueue/insertBlindIns | |
|[**instructionQueueControllerInsertQueueInstruction**](#instructionqueuecontrollerinsertqueueinstruction) | **POST** /instructionQueue/insertIns | |
|[**instructionQueueControllerRemoveIns**](#instructionqueuecontrollerremoveins) | **POST** /instructionQueue/removeIns | |
|[**instructionQueueControllerResumeInsSending**](#instructionqueuecontrollerresumeinssending) | **POST** /instructionQueue/resumeInsSending | |
|[**instructionQueueControllerSkipJudge**](#instructionqueuecontrollerskipjudge) | **POST** /instructionQueue/skipJudge | |
|[**instructionQueueControllerStopInsSending**](#instructionqueuecontrollerstopinssending) | **POST** /instructionQueue/stopInsSending | |
|[**instructionQueueControllerSuspendInsSending**](#instructionqueuecontrollersuspendinssending) | **POST** /instructionQueue/suspendInsSending | |

# **instructionQueueControllerGetInsList**
> CommonResponseObject instructionQueueControllerGetInsList(operationQueueDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    OperationQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let operationQueueDTO: OperationQueueDTO; //

const { status, data } = await apiInstance.instructionQueueControllerGetInsList(
    operationQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operationQueueDTO** | **OperationQueueDTO**|  | |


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

# **instructionQueueControllerInsertBlindIns**
> CommonResponseBTelemetryPlan instructionQueueControllerInsertBlindIns(insertQueueBlindInstructionDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    InsertQueueBlindInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let insertQueueBlindInstructionDTO: InsertQueueBlindInstructionDTO; //

const { status, data } = await apiInstance.instructionQueueControllerInsertBlindIns(
    insertQueueBlindInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **insertQueueBlindInstructionDTO** | **InsertQueueBlindInstructionDTO**|  | |


### Return type

**CommonResponseBTelemetryPlan**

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

# **instructionQueueControllerInsertQueueInstruction**
> CommonResponseObject instructionQueueControllerInsertQueueInstruction(insertQueueInstructionDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    InsertQueueInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let insertQueueInstructionDTO: InsertQueueInstructionDTO; //

const { status, data } = await apiInstance.instructionQueueControllerInsertQueueInstruction(
    insertQueueInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **insertQueueInstructionDTO** | **InsertQueueInstructionDTO**|  | |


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

# **instructionQueueControllerRemoveIns**
> CommonResponseObject instructionQueueControllerRemoveIns(removeQueueInstructionDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    RemoveQueueInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let removeQueueInstructionDTO: RemoveQueueInstructionDTO; //

const { status, data } = await apiInstance.instructionQueueControllerRemoveIns(
    removeQueueInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **removeQueueInstructionDTO** | **RemoveQueueInstructionDTO**|  | |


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

# **instructionQueueControllerResumeInsSending**
> CommonResponseObject instructionQueueControllerResumeInsSending(operationQueueDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    OperationQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let operationQueueDTO: OperationQueueDTO; //

const { status, data } = await apiInstance.instructionQueueControllerResumeInsSending(
    operationQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operationQueueDTO** | **OperationQueueDTO**|  | |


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

# **instructionQueueControllerSkipJudge**
> CommonResponseObject instructionQueueControllerSkipJudge(operationQueueDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    OperationQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let operationQueueDTO: OperationQueueDTO; //

const { status, data } = await apiInstance.instructionQueueControllerSkipJudge(
    operationQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operationQueueDTO** | **OperationQueueDTO**|  | |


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

# **instructionQueueControllerStopInsSending**
> CommonResponseObject instructionQueueControllerStopInsSending(operationQueueDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    OperationQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let operationQueueDTO: OperationQueueDTO; //

const { status, data } = await apiInstance.instructionQueueControllerStopInsSending(
    operationQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operationQueueDTO** | **OperationQueueDTO**|  | |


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

# **instructionQueueControllerSuspendInsSending**
> CommonResponseObject instructionQueueControllerSuspendInsSending(operationQueueDTO)


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    OperationQueueDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let operationQueueDTO: OperationQueueDTO; //

const { status, data } = await apiInstance.instructionQueueControllerSuspendInsSending(
    operationQueueDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **operationQueueDTO** | **OperationQueueDTO**|  | |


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

