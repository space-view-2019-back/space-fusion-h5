# OrekitControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**orekitControllerAnalyseAllYawAngleVisibilityBatch**](#orekitcontrolleranalyseallyawanglevisibilitybatch) | **POST** /orekit/analyseAllYawAngleVisibilityBatch | 批量成像区域可见性分析|
|[**orekitControllerAnalyseAreaVisibility**](#orekitcontrolleranalyseareavisibility) | **POST** /orekit/analyseAreaVisibility | 成像区域可见性分析|
|[**orekitControllerAnalyseFovTrack**](#orekitcontrolleranalysefovtrack) | **POST** /orekit/analyseFovTrack | 获取卫星视场轨迹|
|[**orekitControllerAnalyseStationVisibility**](#orekitcontrolleranalysestationvisibility) | **POST** /orekit/analyseStationVisibility | 测控分析可见性|
|[**orekitControllerAnalyseYawAngleRange**](#orekitcontrolleranalyseyawanglerange) | **POST** /orekit/analyseYawAngleRange | 分析可见侧摆角范围|
|[**orekitControllerCalculateEclipseCycles**](#orekitcontrollercalculateeclipsecycles) | **POST** /orekit/calculateEclipseCycles | 查询卫星地影周期|

# **orekitControllerAnalyseAllYawAngleVisibilityBatch**
> CommonResponseObject orekitControllerAnalyseAllYawAngleVisibilityBatch(imagingBatchAnalysisConditionDTO)

批量分析多个目标的成像区域可见性

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    ImagingBatchAnalysisConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let imagingBatchAnalysisConditionDTO: ImagingBatchAnalysisConditionDTO; //

const { status, data } = await apiInstance.orekitControllerAnalyseAllYawAngleVisibilityBatch(
    imagingBatchAnalysisConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingBatchAnalysisConditionDTO** | **ImagingBatchAnalysisConditionDTO**|  | |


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

# **orekitControllerAnalyseAreaVisibility**
> CommonResponseObject orekitControllerAnalyseAreaVisibility(imagingAnalysisConditionDTO)

分析卫星对指定目标区域的成像可见性

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    ImagingAnalysisConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO; //

const { status, data } = await apiInstance.orekitControllerAnalyseAreaVisibility(
    imagingAnalysisConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO**|  | |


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

# **orekitControllerAnalyseFovTrack**
> CommonResponseObject orekitControllerAnalyseFovTrack(imagingAnalysisConditionDTO)

获取指定时间段内卫星的视场轨迹数据

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    ImagingAnalysisConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO; //

const { status, data } = await apiInstance.orekitControllerAnalyseFovTrack(
    imagingAnalysisConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO**|  | |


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

# **orekitControllerAnalyseStationVisibility**
> CommonResponseListStationVisibilityResult orekitControllerAnalyseStationVisibility(stationVisibilityAnalysisDTO)

分析卫星与地面站之间的可见性，包括测控和数传两种任务类型

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    StationVisibilityAnalysisDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let stationVisibilityAnalysisDTO: StationVisibilityAnalysisDTO; //

const { status, data } = await apiInstance.orekitControllerAnalyseStationVisibility(
    stationVisibilityAnalysisDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **stationVisibilityAnalysisDTO** | **StationVisibilityAnalysisDTO**|  | |


### Return type

**CommonResponseListStationVisibilityResult**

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

# **orekitControllerAnalyseYawAngleRange**
> CommonResponseObject orekitControllerAnalyseYawAngleRange(imagingAnalysisConditionDTO)

分析卫星对目标区域的可见侧摆角范围

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    ImagingAnalysisConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO; //

const { status, data } = await apiInstance.orekitControllerAnalyseYawAngleRange(
    imagingAnalysisConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO**|  | |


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

# **orekitControllerCalculateEclipseCycles**
> CommonResponseEclipseCycleResultVO orekitControllerCalculateEclipseCycles(eclipseCycleQueryDTO)

计算指定时间段内卫星各圈的地影进出时间及阳照时长，返回轨道切片列表

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    EclipseCycleQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let eclipseCycleQueryDTO: EclipseCycleQueryDTO; //

const { status, data } = await apiInstance.orekitControllerCalculateEclipseCycles(
    eclipseCycleQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **eclipseCycleQueryDTO** | **EclipseCycleQueryDTO**|  | |


### Return type

**CommonResponseEclipseCycleResultVO**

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

