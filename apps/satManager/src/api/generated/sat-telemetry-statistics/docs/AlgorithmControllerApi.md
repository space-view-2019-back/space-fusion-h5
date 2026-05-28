# AlgorithmControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**algorithmControllerAlgorithmPackageList**](#algorithmcontrolleralgorithmpackagelist) | **POST** /algorithm/algorithmPackageList | 获取算法包列表|
|[**algorithmControllerFindAlgorithmList**](#algorithmcontrollerfindalgorithmlist) | **POST** /algorithm/findAlgorithmList | 查询算法|
|[**algorithmControllerOutsideCallBack**](#algorithmcontrolleroutsidecallback) | **POST** /algorithm/outsideCallBack | 出境回调计算|
|[**algorithmControllerQueryAlgorithmForEcharts**](#algorithmcontrollerqueryalgorithmforecharts) | **POST** /algorithm/queryAlgorithmForEcharts | 查询算法计算结果(为Echarts显示特殊优化)|
|[**algorithmControllerTimerJobCalculate**](#algorithmcontrollertimerjobcalculate) | **POST** /algorithm/timerJobCalculate | 定时计算|
|[**algorithmControllerTleUpdateCallBack**](#algorithmcontrollertleupdatecallback) | **POST** /algorithm/tleUpdateCallBack | tleUpdate回调|

# **algorithmControllerAlgorithmPackageList**
> CommonResponseListAlgorithmPackageVo algorithmControllerAlgorithmPackageList(queryAlgorithmPackageDTO)

获取算法包列表

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration,
    QueryAlgorithmPackageDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let queryAlgorithmPackageDTO: QueryAlgorithmPackageDTO; //

const { status, data } = await apiInstance.algorithmControllerAlgorithmPackageList(
    queryAlgorithmPackageDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAlgorithmPackageDTO** | **QueryAlgorithmPackageDTO**|  | |


### Return type

**CommonResponseListAlgorithmPackageVo**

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

# **algorithmControllerFindAlgorithmList**
> CommonResponseListFindAlgorithmVo algorithmControllerFindAlgorithmList(findAlgorithmListDTO)

查询算法

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration,
    FindAlgorithmListDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let findAlgorithmListDTO: FindAlgorithmListDTO; //

const { status, data } = await apiInstance.algorithmControllerFindAlgorithmList(
    findAlgorithmListDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **findAlgorithmListDTO** | **FindAlgorithmListDTO**|  | |


### Return type

**CommonResponseListFindAlgorithmVo**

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

# **algorithmControllerOutsideCallBack**
> CommonResponseObject algorithmControllerOutsideCallBack(outsideCallBackParamDataDTO)

计算出境回调参数数据

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration,
    OutsideCallBackParamDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let outsideCallBackParamDataDTO: OutsideCallBackParamDataDTO; //

const { status, data } = await apiInstance.algorithmControllerOutsideCallBack(
    outsideCallBackParamDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **outsideCallBackParamDataDTO** | **OutsideCallBackParamDataDTO**|  | |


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

# **algorithmControllerQueryAlgorithmForEcharts**
> CommonResponseMapStringParamChartInfoVO algorithmControllerQueryAlgorithmForEcharts(paramDataQueryConditionDTO)

查询b_algorithm_calc_record，按algorithmSatelliteId分组，为Echarts曲线展示特殊优化

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration,
    ParamDataQueryConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO; //

const { status, data } = await apiInstance.algorithmControllerQueryAlgorithmForEcharts(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


### Return type

**CommonResponseMapStringParamChartInfoVO**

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

# **algorithmControllerTimerJobCalculate**
> CommonResponseObject algorithmControllerTimerJobCalculate(algorithmTimerJobParamDataDTO)

定时计算

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration,
    AlgorithmTimerJobParamDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let algorithmTimerJobParamDataDTO: AlgorithmTimerJobParamDataDTO; //

const { status, data } = await apiInstance.algorithmControllerTimerJobCalculate(
    algorithmTimerJobParamDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **algorithmTimerJobParamDataDTO** | **AlgorithmTimerJobParamDataDTO**|  | |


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

# **algorithmControllerTleUpdateCallBack**
> CommonResponseObject algorithmControllerTleUpdateCallBack(orbitEvolutionAnalysisDTO)

tleParse回调

### Example

```typescript
import {
    AlgorithmControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new AlgorithmControllerApi(configuration);

let orbitEvolutionAnalysisDTO: Array<OrbitEvolutionAnalysisDTO>; //

const { status, data } = await apiInstance.algorithmControllerTleUpdateCallBack(
    orbitEvolutionAnalysisDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **orbitEvolutionAnalysisDTO** | **Array<OrbitEvolutionAnalysisDTO>**|  | |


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

