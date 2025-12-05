# PropagateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**propagateControllerGetOrbitalPeriod**](#propagatecontrollergetorbitalperiod) | **POST** /propagate/getOrbitalPeriod | 获取平均轨道周期|
|[**propagateControllerPropagatePeriodNumber**](#propagatecontrollerpropagateperiodnumber) | **POST** /propagate/propagatePeriodNumber | 推导轨道周期数|

# **propagateControllerGetOrbitalPeriod**
> CommonResponseLong propagateControllerGetOrbitalPeriod(orbitalPeriodDTO)

计算指定时间段内卫星的平均轨道周期（单位：分钟）

### Example

```typescript
import {
    PropagateControllerApi,
    Configuration,
    OrbitalPeriodDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new PropagateControllerApi(configuration);

let orbitalPeriodDTO: OrbitalPeriodDTO; //

const { status, data } = await apiInstance.propagateControllerGetOrbitalPeriod(
    orbitalPeriodDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **orbitalPeriodDTO** | **OrbitalPeriodDTO**|  | |


### Return type

**CommonResponseLong**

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

# **propagateControllerPropagatePeriodNumber**
> CommonResponseInteger propagateControllerPropagatePeriodNumber(periodNumberDTO)

根据给定的时间和卫星信息，推导对应的轨道周期数

### Example

```typescript
import {
    PropagateControllerApi,
    Configuration,
    PeriodNumberDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new PropagateControllerApi(configuration);

let periodNumberDTO: PeriodNumberDTO; //

const { status, data } = await apiInstance.propagateControllerPropagatePeriodNumber(
    periodNumberDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **periodNumberDTO** | **PeriodNumberDTO**|  | |


### Return type

**CommonResponseInteger**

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

