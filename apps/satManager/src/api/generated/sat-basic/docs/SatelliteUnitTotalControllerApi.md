# SatelliteUnitTotalControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satelliteUnitTotalControllerTotalDetail**](#satelliteunittotalcontrollertotaldetail) | **POST** /satelliteUnitTotal/totalDetail | 部组统计详情|
|[**satelliteUnitTotalControllerTotalInfo**](#satelliteunittotalcontrollertotalinfo) | **POST** /satelliteUnitTotal/totalInfo | 部组统计列表|

# **satelliteUnitTotalControllerTotalDetail**
> CommonResponseShowSatUnitTotalDetail satelliteUnitTotalControllerTotalDetail(querySatUnitTotalDetail)

查询指定规则与时间范围的部组统计详情及计划数据

### Example

```typescript
import {
    SatelliteUnitTotalControllerApi,
    Configuration,
    QuerySatUnitTotalDetail
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitTotalControllerApi(configuration);

let querySatUnitTotalDetail: QuerySatUnitTotalDetail; //

const { status, data } = await apiInstance.satelliteUnitTotalControllerTotalDetail(
    querySatUnitTotalDetail
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatUnitTotalDetail** | **QuerySatUnitTotalDetail**|  | |


### Return type

**CommonResponseShowSatUnitTotalDetail**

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

# **satelliteUnitTotalControllerTotalInfo**
> CommonResponseShowSatelliteUnitTotal satelliteUnitTotalControllerTotalInfo(querySatelliteUnitTotal)

按条件统计卫星部组及关联监控规则数据

### Example

```typescript
import {
    SatelliteUnitTotalControllerApi,
    Configuration,
    QuerySatelliteUnitTotal
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitTotalControllerApi(configuration);

let querySatelliteUnitTotal: QuerySatelliteUnitTotal; //

const { status, data } = await apiInstance.satelliteUnitTotalControllerTotalInfo(
    querySatelliteUnitTotal
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteUnitTotal** | **QuerySatelliteUnitTotal**|  | |


### Return type

**CommonResponseShowSatelliteUnitTotal**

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

