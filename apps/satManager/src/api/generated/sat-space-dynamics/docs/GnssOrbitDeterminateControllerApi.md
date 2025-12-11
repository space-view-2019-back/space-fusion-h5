# GnssOrbitDeterminateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**gnssOrbitDeterminateControllerPredictSatelliteState**](#gnssorbitdeterminatecontrollerpredictsatellitestate) | **POST** /gnssOrbitDeterminate/predictSatelliteState | 预测卫星状态|

# **gnssOrbitDeterminateControllerPredictSatelliteState**
> CommonResponseObject gnssOrbitDeterminateControllerPredictSatelliteState(gnssPredictDTO)

使用GNSS数据和卡尔曼滤波算法预测指定时间的卫星状态，并与TLE预测结果进行对比

### Example

```typescript
import {
    GnssOrbitDeterminateControllerApi,
    Configuration,
    GnssPredictDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new GnssOrbitDeterminateControllerApi(configuration);

let gnssPredictDTO: GnssPredictDTO; //

const { status, data } = await apiInstance.gnssOrbitDeterminateControllerPredictSatelliteState(
    gnssPredictDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **gnssPredictDTO** | **GnssPredictDTO**|  | |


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

