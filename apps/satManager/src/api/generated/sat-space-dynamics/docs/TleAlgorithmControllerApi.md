# TleAlgorithmControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**tleAlgorithmControllerTleAlgorithmCalc**](#tlealgorithmcontrollertlealgorithmcalc) | **POST** /tleAlgorithm/tleAlgorithmCalc | TEL轨道算法计算|
|[**tleAlgorithmControllerTleAlgorithmTimingTask**](#tlealgorithmcontrollertlealgorithmtimingtask) | **POST** /tleAlgorithm/tleAlgorithmTimingTask | tle定时算法任务|

# **tleAlgorithmControllerTleAlgorithmCalc**
> CommonResponseListOrbitEvolutionAnalysisDTO tleAlgorithmControllerTleAlgorithmCalc(tleBatchQueryAlgorithmCalcDTO)

TEL轨道算法计算

### Example

```typescript
import {
    TleAlgorithmControllerApi,
    Configuration,
    TleBatchQueryAlgorithmCalcDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TleAlgorithmControllerApi(configuration);

let tleBatchQueryAlgorithmCalcDTO: TleBatchQueryAlgorithmCalcDTO; //

const { status, data } = await apiInstance.tleAlgorithmControllerTleAlgorithmCalc(
    tleBatchQueryAlgorithmCalcDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **tleBatchQueryAlgorithmCalcDTO** | **TleBatchQueryAlgorithmCalcDTO**|  | |


### Return type

**CommonResponseListOrbitEvolutionAnalysisDTO**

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

# **tleAlgorithmControllerTleAlgorithmTimingTask**
> CommonResponseObject tleAlgorithmControllerTleAlgorithmTimingTask(tleAlgorithmTimingTaskDTO)

tle定时算法任务

### Example

```typescript
import {
    TleAlgorithmControllerApi,
    Configuration,
    TleAlgorithmTimingTaskDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TleAlgorithmControllerApi(configuration);

let tleAlgorithmTimingTaskDTO: TleAlgorithmTimingTaskDTO; //

const { status, data } = await apiInstance.tleAlgorithmControllerTleAlgorithmTimingTask(
    tleAlgorithmTimingTaskDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **tleAlgorithmTimingTaskDTO** | **TleAlgorithmTimingTaskDTO**|  | |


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

