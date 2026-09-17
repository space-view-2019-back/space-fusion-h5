# TargetRegionControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**targetRegionControllerList**](#targetregioncontrollerlist) | **GET** /targetRegion/list | 目标区域列表查询|
|[**targetRegionControllerRemove**](#targetregioncontrollerremove) | **POST** /targetRegion/remove | 删除目标区域|
|[**targetRegionControllerSave**](#targetregioncontrollersave) | **POST** /targetRegion/save | 保存或修改目标区域|

# **targetRegionControllerList**
> CommonResponseObject targetRegionControllerList()

查询当前用户创建的目标区域列表

### Example

```typescript
import {
    TargetRegionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TargetRegionControllerApi(configuration);

const { status, data } = await apiInstance.targetRegionControllerList();
```

### Parameters
This endpoint does not have any parameters.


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

# **targetRegionControllerRemove**
> CommonResponseObject targetRegionControllerRemove()

根据ID删除目标区域

### Example

```typescript
import {
    TargetRegionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TargetRegionControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.targetRegionControllerRemove(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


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

# **targetRegionControllerSave**
> CommonResponseObject targetRegionControllerSave(saveTargetRegionDTO)

新增或更新目标区域规划信息

### Example

```typescript
import {
    TargetRegionControllerApi,
    Configuration,
    SaveTargetRegionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TargetRegionControllerApi(configuration);

let saveTargetRegionDTO: SaveTargetRegionDTO; //

const { status, data } = await apiInstance.targetRegionControllerSave(
    saveTargetRegionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveTargetRegionDTO** | **SaveTargetRegionDTO**|  | |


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

