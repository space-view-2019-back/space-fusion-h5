# InstructionQueueControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionQueueControllerGetInsList**](#instructionqueuecontrollergetinslist) | **POST** /instructionQueue/getSendList | 获取指令发送队列|
|[**instructionQueueControllerInsertBlindIns**](#instructionqueuecontrollerinsertblindins) | **POST** /instructionQueue/insertBlindIns | 插入盲发指令|
|[**instructionQueueControllerInsertQueueInstruction**](#instructionqueuecontrollerinsertqueueinstruction) | **POST** /instructionQueue/insertIns | 插入指令至指令队列|
|[**instructionQueueControllerRemoveIns**](#instructionqueuecontrollerremoveins) | **POST** /instructionQueue/removeIns | 移除指令队列中的指令|
|[**instructionQueueControllerResumeInsSending**](#instructionqueuecontrollerresumeinssending) | **POST** /instructionQueue/resumeInsSending | 继续指令队列|
|[**instructionQueueControllerSkipJudge**](#instructionqueuecontrollerskipjudge) | **POST** /instructionQueue/skipJudge | 跳过当前指令|
|[**instructionQueueControllerStopInsSending**](#instructionqueuecontrollerstopinssending) | **POST** /instructionQueue/stopInsSending | 终止指令队列|
|[**instructionQueueControllerSuspendInsSending**](#instructionqueuecontrollersuspendinssending) | **POST** /instructionQueue/suspendInsSending | 暂停指令队列|
|[**instructionQueueControllerTest**](#instructionqueuecontrollertest) | **POST** /instructionQueue/test | |

# **instructionQueueControllerGetInsList**
> CommonResponseString instructionQueueControllerGetInsList(queryInstructionQueueDto)

根据遥测计划ID获取指令发送队列，并推送队列信息到WebSocket

### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration,
    QueryInstructionQueueDto
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let queryInstructionQueueDto: QueryInstructionQueueDto; //

const { status, data } = await apiInstance.instructionQueueControllerGetInsList(
    queryInstructionQueueDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryInstructionQueueDto** | **QueryInstructionQueueDto**|  | |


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

# **instructionQueueControllerInsertBlindIns**
> CommonResponseBTelemetryPlan instructionQueueControllerInsertBlindIns(insertQueueBlindInstructionDTO)

插入盲发指令到指令队列，如果不存在正在过境的遥测计划则创建新的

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

将指定的指令插入到指令队列中，支持在队首或队尾插入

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

从指令队列中移除指定的指令，只有在暂停状态下才允许移除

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

继续指定遥测计划的指令队列发送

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

跳过当前指令的判断，直接继续执行下一个指令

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

手动终止指定遥测计划的指令队列发送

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

暂停指定遥测计划的指令队列发送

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

# **instructionQueueControllerTest**
> CommonResponseObject instructionQueueControllerTest()


### Example

```typescript
import {
    InstructionQueueControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionQueueControllerApi(configuration);

let telemetryPlanId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionQueueControllerTest(
    telemetryPlanId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **telemetryPlanId** | [**string**] |  | defaults to undefined|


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

