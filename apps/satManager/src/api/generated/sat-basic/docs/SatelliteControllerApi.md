# SatelliteControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satelliteControllerBatchSatelliteIds**](#satellitecontrollerbatchsatelliteids) | **POST** /satellite/batchSatelliteIds | 同批次卫星ID|
|[**satelliteControllerGetInstructionVirtualChannel**](#satellitecontrollergetinstructionvirtualchannel) | **POST** /satellite/getInstructionVirtualChannel | 获取卫星指令发送虚拟信道识别字|
|[**satelliteControllerHistoryMap**](#satellitecontrollerhistorymap) | **POST** /satellite/historyMap | 获取历史在管卫星|
|[**satelliteControllerList**](#satellitecontrollerlist) | **POST** /satellite/list | 卫星列表|
|[**satelliteControllerLockStatus**](#satellitecontrollerlockstatus) | **GET** /satellite/lockStatus | 卫星上行锁定状态|
|[**satelliteControllerQueryAuthedSatellite**](#satellitecontrollerqueryauthedsatellite) | **POST** /satellite/queryAuthedSatellite | 卫星授权分组信息|
|[**satelliteControllerToggleSatelliteStatus**](#satellitecontrollertogglesatellitestatus) | **POST** /satellite/toggleSatelliteStatus | 启用/禁用卫星|
|[**satelliteControllerTotalInfo**](#satellitecontrollertotalinfo) | **GET** /satellite/totalInfo | 卫星统计|
|[**satelliteControllerUpdateAvatar**](#satellitecontrollerupdateavatar) | **POST** /satellite/updateAvatar | 更新卫星头像|
|[**satelliteControllerUpdateSatellite**](#satellitecontrollerupdatesatellite) | **POST** /satellite/updateSatellite | 更新卫星信息|

# **satelliteControllerBatchSatelliteIds**
> CommonResponseListLong satelliteControllerBatchSatelliteIds(querySatelliteDTO)

查询同批次卫星ID

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.satelliteControllerBatchSatelliteIds(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseListLong**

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

# **satelliteControllerGetInstructionVirtualChannel**
> CommonResponseMapStringString satelliteControllerGetInstructionVirtualChannel(querySatelliteDTO)

获取卫星指令发送虚拟信道识别字

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.satelliteControllerGetInstructionVirtualChannel(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseMapStringString**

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

# **satelliteControllerHistoryMap**
> CommonResponseMapLongString satelliteControllerHistoryMap()

获取历史在管卫星（包含退役卫星）

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

const { status, data } = await apiInstance.satelliteControllerHistoryMap();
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

# **satelliteControllerList**
> CommonResponseListShowSatelliteVo satelliteControllerList(querySatelliteListDTO)

查询卫星列表

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QuerySatelliteListDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let querySatelliteListDTO: QuerySatelliteListDTO; //

const { status, data } = await apiInstance.satelliteControllerList(
    querySatelliteListDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteListDTO** | **QuerySatelliteListDTO**|  | |


### Return type

**CommonResponseListShowSatelliteVo**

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

# **satelliteControllerLockStatus**
> CommonResponseBoolean satelliteControllerLockStatus()

查询卫星上行锁定状态

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let satelliteDTO: QuerySatelliteDTO; // (default to undefined)

const { status, data } = await apiInstance.satelliteControllerLockStatus(
    satelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteDTO** | **QuerySatelliteDTO** |  | defaults to undefined|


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

# **satelliteControllerQueryAuthedSatellite**
> CommonResponseMapStringListBSatellite satelliteControllerQueryAuthedSatellite(queryMenuSatelliteDTO)

查询卫星授权分组信息

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QueryMenuSatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let queryMenuSatelliteDTO: QueryMenuSatelliteDTO; //

const { status, data } = await apiInstance.satelliteControllerQueryAuthedSatellite(
    queryMenuSatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryMenuSatelliteDTO** | **QueryMenuSatelliteDTO**|  | |


### Return type

**CommonResponseMapStringListBSatellite**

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

# **satelliteControllerToggleSatelliteStatus**
> CommonResponseObject satelliteControllerToggleSatelliteStatus(querySatelliteDTO)

启用/禁用卫星

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.satelliteControllerToggleSatelliteStatus(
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

# **satelliteControllerTotalInfo**
> CommonResponseSatelliteTotalVo satelliteControllerTotalInfo()

查询卫星统计信息

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

const { status, data } = await apiInstance.satelliteControllerTotalInfo();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseSatelliteTotalVo**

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

# **satelliteControllerUpdateAvatar**
> CommonResponseString satelliteControllerUpdateAvatar()

更新卫星头像

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    SatelliteControllerUpdateAvatarRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let satelliteId: string; // (default to undefined)
let satelliteControllerUpdateAvatarRequest: SatelliteControllerUpdateAvatarRequest; // (optional)

const { status, data } = await apiInstance.satelliteControllerUpdateAvatar(
    satelliteId,
    satelliteControllerUpdateAvatarRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteControllerUpdateAvatarRequest** | **SatelliteControllerUpdateAvatarRequest**|  | |
| **satelliteId** | [**string**] |  | defaults to undefined|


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

# **satelliteControllerUpdateSatellite**
> CommonResponseString satelliteControllerUpdateSatellite(saveSatelliteVo)

更新卫星信息

### Example

```typescript
import {
    SatelliteControllerApi,
    Configuration,
    SaveSatelliteVo
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteControllerApi(configuration);

let saveSatelliteVo: SaveSatelliteVo; //

const { status, data } = await apiInstance.satelliteControllerUpdateSatellite(
    saveSatelliteVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveSatelliteVo** | **SaveSatelliteVo**|  | |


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

