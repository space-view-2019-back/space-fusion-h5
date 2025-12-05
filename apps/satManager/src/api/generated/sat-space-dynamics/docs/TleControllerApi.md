# TleControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**tleControllerQuery**](#tlecontrollerquery) | **POST** /tle/query | 查询TLE数据|
|[**tleControllerQueryByZte**](#tlecontrollerquerybyzte) | **POST** /tle/queryByZte | 根据ZTE条件查询TLE|
|[**tleControllerTest**](#tlecontrollertest) | **POST** /tle/test | TLE测试|

# **tleControllerQuery**
> CommonResponseListBTle tleControllerQuery(queryTleDTO)

查询指定卫星在固定时间段内的TLE数据

### Example

```typescript
import {
    TleControllerApi,
    Configuration,
    QueryTleDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TleControllerApi(configuration);

let queryTleDTO: QueryTleDTO; //

const { status, data } = await apiInstance.tleControllerQuery(
    queryTleDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTleDTO** | **QueryTleDTO**|  | |


### Return type

**CommonResponseListBTle**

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

# **tleControllerQueryByZte**
> ZteBatchTleDataVo tleControllerQueryByZte(zteTleQueryVo)

根据ZTE系统的条件查询TLE数据

### Example

```typescript
import {
    TleControllerApi,
    Configuration,
    ZteTleQueryVo
} from './api';

const configuration = new Configuration();
const apiInstance = new TleControllerApi(configuration);

let zteTleQueryVo: ZteTleQueryVo; //

const { status, data } = await apiInstance.tleControllerQueryByZte(
    zteTleQueryVo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **zteTleQueryVo** | **ZteTleQueryVo**|  | |


### Return type

**ZteBatchTleDataVo**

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

# **tleControllerTest**
> CommonResponseObject tleControllerTest()

TLE数据测试接口

### Example

```typescript
import {
    TleControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new TleControllerApi(configuration);

let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.tleControllerTest(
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

