# SatellteRaanConfigControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satellteRaanConfigControllerList**](#satellteraanconfigcontrollerlist) | **POST** /raanConfig/list | 查询升交点赤经配置列表|
|[**satellteRaanConfigControllerSave**](#satellteraanconfigcontrollersave) | **POST** /raanConfig/save | 保存升交点赤经配置|
|[**satellteRaanConfigControllerToggleEnable**](#satellteraanconfigcontrollertoggleenable) | **POST** /raanConfig/toggleEnable | 切换升交点赤经配置启用状态|

# **satellteRaanConfigControllerList**
> CommonResponseListBSatelliteDegConfig satellteRaanConfigControllerList(querySatelliteDegConfigDTO)

根据条件查询升交点赤经配置列表

### Example

```typescript
import {
    SatellteRaanConfigControllerApi,
    Configuration,
    QuerySatelliteDegConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatellteRaanConfigControllerApi(configuration);

let querySatelliteDegConfigDTO: QuerySatelliteDegConfigDTO; //

const { status, data } = await apiInstance.satellteRaanConfigControllerList(
    querySatelliteDegConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDegConfigDTO** | **QuerySatelliteDegConfigDTO**|  | |


### Return type

**CommonResponseListBSatelliteDegConfig**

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

# **satellteRaanConfigControllerSave**
> CommonResponseObject satellteRaanConfigControllerSave(satelliteDegConfigDTO)

保存或更新卫星的升交点赤经配置

### Example

```typescript
import {
    SatellteRaanConfigControllerApi,
    Configuration,
    SatelliteDegConfigDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatellteRaanConfigControllerApi(configuration);

let satelliteDegConfigDTO: SatelliteDegConfigDTO; //

const { status, data } = await apiInstance.satellteRaanConfigControllerSave(
    satelliteDegConfigDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteDegConfigDTO** | **SatelliteDegConfigDTO**|  | |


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

# **satellteRaanConfigControllerToggleEnable**
> CommonResponseObject satellteRaanConfigControllerToggleEnable(toggleRaanEnableDTO)

启用或禁用指定的升交点赤经配置，同一颗卫星只允许启用一条配置

### Example

```typescript
import {
    SatellteRaanConfigControllerApi,
    Configuration,
    ToggleRaanEnableDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatellteRaanConfigControllerApi(configuration);

let toggleRaanEnableDTO: ToggleRaanEnableDTO; //

const { status, data } = await apiInstance.satellteRaanConfigControllerToggleEnable(
    toggleRaanEnableDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **toggleRaanEnableDTO** | **ToggleRaanEnableDTO**|  | |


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

