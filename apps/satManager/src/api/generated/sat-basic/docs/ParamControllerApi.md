# ParamControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramControllerGetAuthRangeParam**](#paramcontrollergetauthrangeparam) | **POST** /param/getAuthRangeParam | 获取授权范围参数|
|[**paramControllerGetErrorParam**](#paramcontrollergeterrorparam) | **POST** /param/getErrorParam | 获取当前卫星的报警参数|
|[**paramControllerGetParamAssignInfo**](#paramcontrollergetparamassigninfo) | **POST** /param/getParamAssignInfo | 获取用户参数分配信息|
|[**paramControllerGetParamTotal**](#paramcontrollergetparamtotal) | **POST** /param/getParamTotal | 获取卫星参数统计|
|[**paramControllerParamGroup**](#paramcontrollerparamgroup) | **POST** /param/paramGroup | 获取参数包分组|
|[**paramControllerRefreshParamCache**](#paramcontrollerrefreshparamcache) | **POST** /param/refreshParamCache | 刷新参数缓存|
|[**paramControllerSearchParam**](#paramcontrollersearchparam) | **POST** /param/searchParam | 参数检索|

# **paramControllerGetAuthRangeParam**
> CommonResponseListVueBigSelectVO paramControllerGetAuthRangeParam(querySatelliteDTO)

获取授权范围参数

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.paramControllerGetAuthRangeParam(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetErrorParam**
> CommonResponseListVueBigSelectVO paramControllerGetErrorParam(querySatelliteDTO)

获取当前卫星的报警参数

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.paramControllerGetErrorParam(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetParamAssignInfo**
> CommonResponseListVueBigSelectVO paramControllerGetParamAssignInfo(queryAuthParamDTO)

获取用户参数分配信息

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    QueryAuthParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let queryAuthParamDTO: QueryAuthParamDTO; //

const { status, data } = await apiInstance.paramControllerGetParamAssignInfo(
    queryAuthParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAuthParamDTO** | **QueryAuthParamDTO**|  | |


### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetParamTotal**
> CommonResponseParamTotalVo paramControllerGetParamTotal(querySatellitesDTO)

获取卫星参数统计信息

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    QuerySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let querySatellitesDTO: QuerySatellitesDTO; //

const { status, data } = await apiInstance.paramControllerGetParamTotal(
    querySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatellitesDTO** | **QuerySatellitesDTO**|  | |


### Return type

**CommonResponseParamTotalVo**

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

# **paramControllerParamGroup**
> CommonResponseListPackageGroup paramControllerParamGroup(querySatellitesDTO)

获取参数包分组

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    QuerySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let querySatellitesDTO: QuerySatellitesDTO; //

const { status, data } = await apiInstance.paramControllerParamGroup(
    querySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatellitesDTO** | **QuerySatellitesDTO**|  | |


### Return type

**CommonResponseListPackageGroup**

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

# **paramControllerRefreshParamCache**
> CommonResponseObject paramControllerRefreshParamCache()

根据卫星标识刷新参数缓存

### Example

```typescript
import {
    ParamControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let data: string; // (default to undefined)

const { status, data } = await apiInstance.paramControllerRefreshParamCache(
    data
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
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

# **paramControllerSearchParam**
> CommonResponseListSearchParamVo paramControllerSearchParam(searchParamDTO)

根据条件检索参数

### Example

```typescript
import {
    ParamControllerApi,
    Configuration,
    SearchParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let searchParamDTO: SearchParamDTO; //

const { status, data } = await apiInstance.paramControllerSearchParam(
    searchParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **searchParamDTO** | **SearchParamDTO**|  | |


### Return type

**CommonResponseListSearchParamVo**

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

