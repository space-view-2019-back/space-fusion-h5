# SatelliteExtControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**bSatelliteExtControllerDelete**](#bsatelliteextcontrollerdelete) | **POST** /satelliteExt/delete | 删除卫星扩展配置|
|[**bSatelliteExtControllerGetById**](#bsatelliteextcontrollergetbyid) | **POST** /satelliteExt/getById | 根据id查询卫星扩展配置|
|[**bSatelliteExtControllerList**](#bsatelliteextcontrollerlist) | **POST** /satelliteExt/list | 查询卫星扩展配置列表|
|[**bSatelliteExtControllerListBySatelliteIdsAndType**](#bsatelliteextcontrollerlistbysatelliteidsandtype) | **POST** /satelliteExt/listBySatelliteIdsAndType | 批量查询卫星扩展配置|
|[**bSatelliteExtControllerSave**](#bsatelliteextcontrollersave) | **POST** /satelliteExt/save | 新增卫星扩展配置|
|[**bSatelliteExtControllerUpdate**](#bsatelliteextcontrollerupdate) | **POST** /satelliteExt/update | 修改卫星扩展配置|

# **bSatelliteExtControllerDelete**
> CommonResponseObject bSatelliteExtControllerDelete()

删除

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.bSatelliteExtControllerDelete(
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

# **bSatelliteExtControllerGetById**
> CommonResponseBSatelliteExt bSatelliteExtControllerGetById()

根据id查询

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.bSatelliteExtControllerGetById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBSatelliteExt**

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

# **bSatelliteExtControllerList**
> CommonResponseListBSatelliteExt bSatelliteExtControllerList()

可按satelliteId/type筛选

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration,
    BSatelliteExt
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let bSatelliteExt: BSatelliteExt; // (optional)

const { status, data } = await apiInstance.bSatelliteExtControllerList(
    bSatelliteExt
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **bSatelliteExt** | **BSatelliteExt**|  | |


### Return type

**CommonResponseListBSatelliteExt**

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

# **bSatelliteExtControllerListBySatelliteIdsAndType**
> CommonResponseListSatelliteExtDTO bSatelliteExtControllerListBySatelliteIdsAndType()

按satelliteIds+type批量查询

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let satelliteIds: Array<string>; // (default to undefined)
let type: string; // (default to undefined)

const { status, data } = await apiInstance.bSatelliteExtControllerListBySatelliteIdsAndType(
    satelliteIds,
    type
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteIds** | **Array&lt;string&gt;** |  | defaults to undefined|
| **type** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseListSatelliteExtDTO**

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

# **bSatelliteExtControllerSave**
> CommonResponseObject bSatelliteExtControllerSave(bSatelliteExt)

新增

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration,
    BSatelliteExt
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let bSatelliteExt: BSatelliteExt; //

const { status, data } = await apiInstance.bSatelliteExtControllerSave(
    bSatelliteExt
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **bSatelliteExt** | **BSatelliteExt**|  | |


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

# **bSatelliteExtControllerUpdate**
> CommonResponseObject bSatelliteExtControllerUpdate(bSatelliteExt)

修改

### Example

```typescript
import {
    SatelliteExtControllerApi,
    Configuration,
    BSatelliteExt
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteExtControllerApi(configuration);

let bSatelliteExt: BSatelliteExt; //

const { status, data } = await apiInstance.bSatelliteExtControllerUpdate(
    bSatelliteExt
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **bSatelliteExt** | **BSatelliteExt**|  | |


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

