# MemoryControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-information*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**memoryControllerRefreshDingTalk**](#memorycontrollerrefreshdingtalk) | **POST** /memory/refreshDingTalk | 刷新钉钉机器人缓存|
|[**memoryControllerRefreshParam**](#memorycontrollerrefreshparam) | **POST** /memory/refreshParam | 刷新参数缓存|
|[**memoryControllerRefreshProvider**](#memorycontrollerrefreshprovider) | **POST** /memory/refreshProvider | 刷新供应商缓存|
|[**memoryControllerRefreshSatellite**](#memorycontrollerrefreshsatellite) | **POST** /memory/refreshSatellite | 刷新卫星缓存|

# **memoryControllerRefreshDingTalk**
> CommonResponseObject memoryControllerRefreshDingTalk()

重新加载所有启用的钉钉机器人配置到内存缓存，包括内置机器人和自定义机器人

### Example

```typescript
import {
    MemoryControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new MemoryControllerApi(configuration);

const { status, data } = await apiInstance.memoryControllerRefreshDingTalk();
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

# **memoryControllerRefreshParam**
> CommonResponseObject memoryControllerRefreshParam()

刷新遥测参数和遥测包的关联关系缓存

### Example

```typescript
import {
    MemoryControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new MemoryControllerApi(configuration);

let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.memoryControllerRefreshParam(
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|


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

# **memoryControllerRefreshProvider**
> CommonResponseObject memoryControllerRefreshProvider()

重新加载所有供应商信息到内存缓存

### Example

```typescript
import {
    MemoryControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new MemoryControllerApi(configuration);

const { status, data } = await apiInstance.memoryControllerRefreshProvider();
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

# **memoryControllerRefreshSatellite**
> CommonResponseObject memoryControllerRefreshSatellite()

重新加载所有卫星信息到内存缓存

### Example

```typescript
import {
    MemoryControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new MemoryControllerApi(configuration);

const { status, data } = await apiInstance.memoryControllerRefreshSatellite();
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

