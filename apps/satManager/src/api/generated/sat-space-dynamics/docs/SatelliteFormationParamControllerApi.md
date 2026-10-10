# SatelliteFormationParamControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satelliteFormationParamControllerBatchRemove**](#satelliteformationparamcontrollerbatchremove) | **POST** /satelliteFormationParam/batchRemove | 批量删除卫星相对参数|
|[**satelliteFormationParamControllerBatchSave**](#satelliteformationparamcontrollerbatchsave) | **POST** /satelliteFormationParam/batchSave | 批量添加卫星相对参数|
|[**satelliteFormationParamControllerFormationParamList**](#satelliteformationparamcontrollerformationparamlist) | **POST** /satelliteFormationParam/formationParamList | 构型基础参数|
|[**satelliteFormationParamControllerGetById**](#satelliteformationparamcontrollergetbyid) | **GET** /satelliteFormationParam/getById | 根据ID查询|
|[**satelliteFormationParamControllerLastMeanOrbit**](#satelliteformationparamcontrollerlastmeanorbit) | **POST** /satelliteFormationParam/lastMeanOrbit | 最新的卫星轨道平根|
|[**satelliteFormationParamControllerList**](#satelliteformationparamcontrollerlist) | **POST** /satelliteFormationParam/list | 列表查询|
|[**satelliteFormationParamControllerRemove**](#satelliteformationparamcontrollerremove) | **POST** /satelliteFormationParam/remove | 删除卫星相对参数|
|[**satelliteFormationParamControllerSatelliteList**](#satelliteformationparamcontrollersatellitelist) | **GET** /satelliteFormationParam/satelliteList | 备选基准星卫星选择列表|
|[**satelliteFormationParamControllerSaveOrUpdate**](#satelliteformationparamcontrollersaveorupdate) | **POST** /satelliteFormationParam/saveOrUpdate | 卫星构型参数|

# **satelliteFormationParamControllerBatchRemove**
> CommonResponseObject satelliteFormationParamControllerBatchRemove(batchSatelliteFormationParamDTO)


### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    BatchSatelliteFormationParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let batchSatelliteFormationParamDTO: BatchSatelliteFormationParamDTO; //

const { status, data } = await apiInstance.satelliteFormationParamControllerBatchRemove(
    batchSatelliteFormationParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSatelliteFormationParamDTO** | **BatchSatelliteFormationParamDTO**|  | |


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

# **satelliteFormationParamControllerBatchSave**
> CommonResponseObject satelliteFormationParamControllerBatchSave(batchSatelliteFormationParamDTO)


### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    BatchSatelliteFormationParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let batchSatelliteFormationParamDTO: BatchSatelliteFormationParamDTO; //

const { status, data } = await apiInstance.satelliteFormationParamControllerBatchSave(
    batchSatelliteFormationParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSatelliteFormationParamDTO** | **BatchSatelliteFormationParamDTO**|  | |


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

# **satelliteFormationParamControllerFormationParamList**
> CommonResponseSatelliteFormationParamViewVO satelliteFormationParamControllerFormationParamList()

查询构型基础参数列表，不分页；Body 可选 startTime/endTime 按数据更新时间(updateTime)筛选卫星列表，不传则不过滤

### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    QueryFormationParamListDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let queryFormationParamListDTO: QueryFormationParamListDTO; // (optional)

const { status, data } = await apiInstance.satelliteFormationParamControllerFormationParamList(
    queryFormationParamListDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryFormationParamListDTO** | **QueryFormationParamListDTO**|  | |


### Return type

**CommonResponseSatelliteFormationParamViewVO**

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

# **satelliteFormationParamControllerGetById**
> CommonResponseBSatelliteFormationParam satelliteFormationParamControllerGetById()

根据 id 查询卫星相对参数详情

### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.satelliteFormationParamControllerGetById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBSatelliteFormationParam**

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

# **satelliteFormationParamControllerLastMeanOrbit**
> CommonResponseBAlnesMeanOrbit satelliteFormationParamControllerLastMeanOrbit(querySatelliteDTO)


### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.satelliteFormationParamControllerLastMeanOrbit(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseBAlnesMeanOrbit**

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

# **satelliteFormationParamControllerList**
> CommonResponseListBSatelliteFormationParam satelliteFormationParamControllerList()

查询卫星相对参数列表，不分页；Body 可选 satelliteId、refSatelliteId、type 作为条件过滤，不传则查全表

### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    QuerySatelliteFormationParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let querySatelliteFormationParamDTO: QuerySatelliteFormationParamDTO; // (optional)

const { status, data } = await apiInstance.satelliteFormationParamControllerList(
    querySatelliteFormationParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteFormationParamDTO** | **QuerySatelliteFormationParamDTO**|  | |


### Return type

**CommonResponseListBSatelliteFormationParam**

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

# **satelliteFormationParamControllerRemove**
> CommonResponseObject satelliteFormationParamControllerRemove()

根据 id 删除卫星相对参数

### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.satelliteFormationParamControllerRemove(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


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

# **satelliteFormationParamControllerSatelliteList**
> CommonResponseListBSatellite satelliteFormationParamControllerSatelliteList()


### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

const { status, data } = await apiInstance.satelliteFormationParamControllerSatelliteList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBSatellite**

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

# **satelliteFormationParamControllerSaveOrUpdate**
> CommonResponseObject satelliteFormationParamControllerSaveOrUpdate(saveSatelliteFormationParamDTO)

id 为空为新增，id 不为空为更新

### Example

```typescript
import {
    SatelliteFormationParamControllerApi,
    Configuration,
    SaveSatelliteFormationParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteFormationParamControllerApi(configuration);

let saveSatelliteFormationParamDTO: SaveSatelliteFormationParamDTO; //

const { status, data } = await apiInstance.satelliteFormationParamControllerSaveOrUpdate(
    saveSatelliteFormationParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveSatelliteFormationParamDTO** | **SaveSatelliteFormationParamDTO**|  | |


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

