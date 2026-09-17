# InstructionGroupControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**instructionGroupControllerGetList**](#instructiongroupcontrollergetlist) | **POST** /instructionGroup/getList | 获取分组列表|
|[**instructionGroupControllerGetMapping**](#instructiongroupcontrollergetmapping) | **POST** /instructionGroup/getMapping | 获取分组映射|
|[**instructionGroupControllerRemove**](#instructiongroupcontrollerremove) | **POST** /instructionGroup/remove | 删除指令分组|
|[**instructionGroupControllerSaveOrUpdate**](#instructiongroupcontrollersaveorupdate) | **POST** /instructionGroup/saveOrUpdate | 保存或更新指令分组|

# **instructionGroupControllerGetList**
> CommonResponseObject instructionGroupControllerGetList(querySatelliteDTO)

根据卫星获取指令分组列表

### Example

```typescript
import {
    InstructionGroupControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionGroupControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.instructionGroupControllerGetList(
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

# **instructionGroupControllerGetMapping**
> CommonResponseMapLongString instructionGroupControllerGetMapping()

获取指令分组ID与代号名称的映射

### Example

```typescript
import {
    InstructionGroupControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionGroupControllerApi(configuration);

const { status, data } = await apiInstance.instructionGroupControllerGetMapping();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseMapLongString**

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

# **instructionGroupControllerRemove**
> CommonResponseObject instructionGroupControllerRemove()

删除指令分组，存在未审批指令时禁止删除

### Example

```typescript
import {
    InstructionGroupControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionGroupControllerApi(configuration);

let groupId: string; // (default to undefined)

const { status, data } = await apiInstance.instructionGroupControllerRemove(
    groupId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **groupId** | [**string**] |  | defaults to undefined|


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

# **instructionGroupControllerSaveOrUpdate**
> CommonResponseObject instructionGroupControllerSaveOrUpdate(saveInsGroupDTO)

新增或更新指令分组信息

### Example

```typescript
import {
    InstructionGroupControllerApi,
    Configuration,
    SaveInsGroupDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new InstructionGroupControllerApi(configuration);

let saveInsGroupDTO: SaveInsGroupDTO; //

const { status, data } = await apiInstance.instructionGroupControllerSaveOrUpdate(
    saveInsGroupDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveInsGroupDTO** | **SaveInsGroupDTO**|  | |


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

