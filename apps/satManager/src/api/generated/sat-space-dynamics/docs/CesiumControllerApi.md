# CesiumControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**cesiumControllerGetCzmlByCondition**](#cesiumcontrollergetczmlbycondition) | **POST** /cesium/getCzmlByCondition | 生成CZML数据|

# **cesiumControllerGetCzmlByCondition**
> CommonResponseString cesiumControllerGetCzmlByCondition(queryAnySatellitesDTO)

根据卫星ID生成CZML格式的数据，用于Cesium三维可视化展示

### Example

```typescript
import {
    CesiumControllerApi,
    Configuration,
    QueryAnySatellitesDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new CesiumControllerApi(configuration);

let queryAnySatellitesDTO: QueryAnySatellitesDTO; //

const { status, data } = await apiInstance.cesiumControllerGetCzmlByCondition(
    queryAnySatellitesDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAnySatellitesDTO** | **QueryAnySatellitesDTO**|  | |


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

