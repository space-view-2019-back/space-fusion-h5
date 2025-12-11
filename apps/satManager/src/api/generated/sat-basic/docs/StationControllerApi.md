# StationControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**stationControllerChange**](#stationcontrollerchange) | **POST** /station/change | 接收站点切换|
|[**stationControllerChangeDetailStatus**](#stationcontrollerchangedetailstatus) | **POST** /station/changeDetailStatus | |
|[**stationControllerChangeStatus**](#stationcontrollerchangestatus) | **POST** /station/changeStatus | 状态切换|
|[**stationControllerList**](#stationcontrollerlist) | **POST** /station/list | 地面站列表|
|[**stationControllerReceiveInfo**](#stationcontrollerreceiveinfo) | **POST** /station/receiveInfo | 站点接收详情|
|[**stationControllerRemoveStation**](#stationcontrollerremovestation) | **POST** /station/removeStation | 删除站点|
|[**stationControllerSaveOrUpdateStation**](#stationcontrollersaveorupdatestation) | **POST** /station/saveOrUpdateStation | 添加或修改地面站|
|[**stationControllerSelectList**](#stationcontrollerselectlist) | **POST** /station/selectList | 获取卫星站点列表|

# **stationControllerChange**
> CommonResponseObject stationControllerChange()

切换接收站点

### Example

```typescript
import {
    StationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let telemetryPlanId: string; // (default to undefined)
let stationId: string; // (default to undefined)

const { status, data } = await apiInstance.stationControllerChange(
    telemetryPlanId,
    stationId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **telemetryPlanId** | [**string**] |  | defaults to undefined|
| **stationId** | [**string**] |  | defaults to undefined|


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

# **stationControllerChangeDetailStatus**
> CommonResponseObject stationControllerChangeDetailStatus(stationChangeStatus)


### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    StationChangeStatus
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let stationChangeStatus: StationChangeStatus; //

const { status, data } = await apiInstance.stationControllerChangeDetailStatus(
    stationChangeStatus
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **stationChangeStatus** | **StationChangeStatus**|  | |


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

# **stationControllerChangeStatus**
> CommonResponseObject stationControllerChangeStatus(stationChangeStatus)

切换地面站状态

### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    StationChangeStatus
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let stationChangeStatus: StationChangeStatus; //

const { status, data } = await apiInstance.stationControllerChangeStatus(
    stationChangeStatus
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **stationChangeStatus** | **StationChangeStatus**|  | |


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

# **stationControllerList**
> CommonResponseListBStation stationControllerList(queryStationDTO)

查询地面站列表

### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    QueryStationDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let queryStationDTO: QueryStationDTO; //

const { status, data } = await apiInstance.stationControllerList(
    queryStationDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryStationDTO** | **QueryStationDTO**|  | |


### Return type

**CommonResponseListBStation**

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

# **stationControllerReceiveInfo**
> CommonResponseStationVO stationControllerReceiveInfo(stationReceiveDTO)

查询站点接收详情

### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    StationReceiveDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let stationReceiveDTO: StationReceiveDTO; //

const { status, data } = await apiInstance.stationControllerReceiveInfo(
    stationReceiveDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **stationReceiveDTO** | **StationReceiveDTO**|  | |


### Return type

**CommonResponseStationVO**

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

# **stationControllerRemoveStation**
> CommonResponseObject stationControllerRemoveStation()

删除指定的地面站

### Example

```typescript
import {
    StationControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let id: Array<string>; // (default to undefined)

const { status, data } = await apiInstance.stationControllerRemoveStation(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | **Array&lt;string&gt;** |  | defaults to undefined|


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

# **stationControllerSaveOrUpdateStation**
> CommonResponseObject stationControllerSaveOrUpdateStation(saveStationDTO)

添加或修改地面站信息

### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    SaveStationDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let saveStationDTO: SaveStationDTO; //

const { status, data } = await apiInstance.stationControllerSaveOrUpdateStation(
    saveStationDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveStationDTO** | **SaveStationDTO**|  | |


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

# **stationControllerSelectList**
> CommonResponseListScreenProviderVo stationControllerSelectList(queryStationFunctionDTO)

获取卫星站点列表

### Example

```typescript
import {
    StationControllerApi,
    Configuration,
    QueryStationFunctionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new StationControllerApi(configuration);

let queryStationFunctionDTO: QueryStationFunctionDTO; //

const { status, data } = await apiInstance.stationControllerSelectList(
    queryStationFunctionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryStationFunctionDTO** | **QueryStationFunctionDTO**|  | |


### Return type

**CommonResponseListScreenProviderVo**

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

