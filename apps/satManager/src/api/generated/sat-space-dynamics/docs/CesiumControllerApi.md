# CesiumControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**cesiumControllerGetCzmlByCondition**](#cesiumcontrollergetczmlbycondition) | **POST** /cesium/getCzmlByCondition | 生成CZML数据|

# **cesiumControllerGetCzmlByCondition**
> CommonResponseString cesiumControllerGetCzmlByCondition(querySatellitesDTO)

根据卫星ID生成CZML格式的数据，用于Cesium三维可视化展示

### Example

```typescript
import {
    CesiumControllerApi,
    Configuration,
    QuerySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CesiumControllerApi(configuration);

let querySatellitesDTO: QuerySatellitesDTO; //

const { status, data } = await apiInstance.cesiumControllerGetCzmlByCondition(
    querySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatellitesDTO** | **QuerySatellitesDTO**|  | |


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

