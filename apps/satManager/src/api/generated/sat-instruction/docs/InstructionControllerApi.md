# InstructionControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-instruction*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionControllerBlockRegexp**](#instructioncontrollerblockregexp) | **POST** /instruction/syncInstruction | |
|[**instructionControllerBlockRegexp_0**](#instructioncontrollerblockregexp_0) | **POST** /instruction/blockRegexp | |
|[**instructionControllerGenerateInstruction**](#instructioncontrollergenerateinstruction) | **POST** /instruction/generateInstruction | |
|[**instructionControllerGenerateInstructionBlock**](#instructioncontrollergenerateinstructionblock) | **POST** /instruction/generateInstructionBlock | |
|[**instructionControllerGetIndirectInstruction**](#instructioncontrollergetindirectinstruction) | **POST** /instruction/getIndirectInstruction | |
|[**instructionControllerQueryInstructionGroupBySatelliteId**](#instructioncontrollerqueryinstructiongroupbysatelliteid) | **POST** /instruction/queryInstructionGroupBySatelliteId | |
|[**instructionControllerShowInsContent**](#instructioncontrollershowinscontent) | **POST** /instruction/showInsContent | |

# **instructionControllerBlockRegexp**
> CommonResponseString instructionControllerBlockRegexp(syncInstructionDTO)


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

const { status, data } = await apiInstance.instructionControllerBlockRegexp(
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

# **instructionControllerBlockRegexp_0**
> CommonResponseString instructionControllerBlockRegexp_0(querySatelliteDTO)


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

const { status, data } = await apiInstance.instructionControllerBlockRegexp_0(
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

