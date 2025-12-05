# InstructionControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionControllerBlockRegexp**](#instructioncontrollerblockregexp) | **POST** /instruction/blockRegexp | 获取卫星的指令块正则表达式|
|[**instructionControllerGenerateInstruction**](#instructioncontrollergenerateinstruction) | **POST** /instruction/generateInstruction | 根据卫星ID包装指令内容|
|[**instructionControllerGenerateInstructionBlock**](#instructioncontrollergenerateinstructionblock) | **POST** /instruction/generateInstructionBlock | 遥控注入数据生成|
|[**instructionControllerGetIndirectInstruction**](#instructioncontrollergetindirectinstruction) | **POST** /instruction/getIndirectInstruction | 获取卫星间接指令|
|[**instructionControllerQueryInstructionGroupBySatelliteId**](#instructioncontrollerqueryinstructiongroupbysatelliteid) | **POST** /instruction/queryInstructionGroupBySatelliteId | 获取指令分组|
|[**instructionControllerShowInsContent**](#instructioncontrollershowinscontent) | **POST** /instruction/showInsContent | 显示指令包装内容|
|[**instructionControllerSyncInstruction**](#instructioncontrollersyncinstruction) | **POST** /instruction/syncInstruction | 指令同步|

# **instructionControllerBlockRegexp**
> CommonResponseString instructionControllerBlockRegexp(querySatelliteDTO)

根据卫星ID生成基于该卫星指令码的正则表达式，用于验证指令块格式

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionControllerBlockRegexp(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **instructionControllerGenerateInstruction**
> CommonResponseString instructionControllerGenerateInstruction()

根据传入的卫星ID、指令内容和指令类型，生成包装后的指令内容

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let content: string; // (default to undefined)
let insType: number; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerGenerateInstruction(
    satelliteId,
    content,
    insType
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|
| **content** | [**string**] |  | defaults to undefined|
| **insType** | [**number**] |  | defaults to undefined|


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

# **instructionControllerGenerateInstructionBlock**
> CommonResponseObject instructionControllerGenerateInstructionBlock()

将遥控注入数据中的数据域包装为遥控注入数据

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let channel: string; // (default to undefined)
let data: string; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerGenerateInstructionBlock(
    satelliteId,
    channel,
    data
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|
| **channel** | [**string**] |  | defaults to undefined|
| **data** | [**string**] |  | defaults to undefined|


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

# **instructionControllerGetIndirectInstruction**
> CommonResponseListInstructionListVo instructionControllerGetIndirectInstruction(querySatelliteDTO)

根据卫星ID获取该卫星的所有间接指令列表

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionControllerGetIndirectInstruction(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseListInstructionListVo**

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

# **instructionControllerQueryInstructionGroupBySatelliteId**
> CommonResponseMapStringListBInstruction instructionControllerQueryInstructionGroupBySatelliteId()

根据卫星ID查询可用的指令分组，返回按指令类型分组的指令列表

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let satelliteDTO: QuerySatelliteDTO; // (default to undefined)

const { status, data } = await apiInstance.instructionControllerQueryInstructionGroupBySatelliteId(
    satelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteDTO** | **QuerySatelliteDTO** |  | defaults to undefined|


### Return type

**CommonResponseMapStringListBInstruction**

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

# **instructionControllerShowInsContent**
> CommonResponseListBInstruction instructionControllerShowInsContent(showInstructionContentDTO)

根据传入的指令ID列表，查询数据库中的指令记录，并生成指令内容的包装块

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    ShowInstructionContentDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let showInstructionContentDTO: ShowInstructionContentDTO; //

const { status, data } = await apiInstance.instructionControllerShowInsContent(
    showInstructionContentDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **showInstructionContentDTO** | **ShowInstructionContentDTO**|  | |


### Return type

**CommonResponseListBInstruction**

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

# **instructionControllerSyncInstruction**
> CommonResponseString instructionControllerSyncInstruction(syncInstructionDTO)

同步指令信息，更新指令缓存映射

### Example

```typescript
import {
    InstructionControllerApi,
    Configuration,
    SyncInstructionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionControllerApi(configuration);

let syncInstructionDTO: SyncInstructionDTO; //

const { status, data } = await apiInstance.instructionControllerSyncInstruction(
    syncInstructionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **syncInstructionDTO** | **SyncInstructionDTO**|  | |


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

