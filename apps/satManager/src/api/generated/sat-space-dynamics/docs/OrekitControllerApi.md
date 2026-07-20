# OrekitControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-space-dynamics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**orekitControllerAnalyseAllYawAngleVisibilityBatch**](#orekitcontrolleranalyseallyawanglevisibilitybatch) | **POST** /orekit/analyseAllYawAngleVisibilityBatch | 批量成像区域可见性分析|
|[**orekitControllerAnalyseAreaVisibility**](#orekitcontrolleranalyseareavisibility) | **POST** /orekit/analyseAreaVisibility | 成像区域可见性分析|
|[**orekitControllerAnalyseFovTrack**](#orekitcontrolleranalysefovtrack) | **POST** /orekit/analyseFovTrack | 获取卫星视场轨迹|
|[**orekitControllerAnalyseStationVisibility**](#orekitcontrolleranalysestationvisibility) | **POST** /orekit/analyseStationVisibility | 测控分析可见性|
|[**orekitControllerAnalyseYawAngleRange**](#orekitcontrolleranalyseyawanglerange) | **POST** /orekit/analyseYawAngleRange | 分析可见侧摆角范围|
|[**orekitControllerCalculateEclipseCycles**](#orekitcontrollercalculateeclipsecycles) | **POST** /orekit/calculateEclipseCycles | 查询卫星地影周期|
|[**orekitControllerGetSunVectorJ2000Batch**](#orekitcontrollergetsunvectorj2000batch) | **POST** /orekit/getSunVectorJ2000Batch | 批量获取J2000太阳方向矢量|
|[**orekitControllerPropagateGnssOrbitError**](#orekitcontrollerpropagategnssorbiterror) | **POST** /orekit/propagateGnssOrbitError | GNSS轨道递推误差计算|
|[**orekitControllerPropagateGnssOrbitErrorBatch**](#orekitcontrollerpropagategnssorbiterrorbatch) | **POST** /orekit/propagateGnssOrbitErrorBatch | GNSS轨道递推误差批量计算|
|[**orekitControllerQueryTleEclipseWindows**](#orekitcontrollerquerytleeclipsewindows) | **POST** /orekit/queryTleEclipseWindows | 查询卫星月度地影时间窗口|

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

# **orekitControllerGetSunVectorJ2000Batch**
> CommonResponseListSunVectorJ2000VO orekitControllerGetSunVectorJ2000Batch(sunVectorJ2000DTO)

按输入时刻批量计算EME2000坐标系下地球到太阳的归一化单位方向矢量，供太敏诊断算法使用

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let sunVectorJ2000DTO: Array<SunVectorJ2000DTO>; //

const { status, data } = await apiInstance.orekitControllerGetSunVectorJ2000Batch(
    sunVectorJ2000DTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **sunVectorJ2000DTO** | **Array<SunVectorJ2000DTO>**|  | |


### Return type

**CommonResponseListSunVectorJ2000VO**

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

# **orekitControllerPropagateGnssOrbitError**
> CommonResponseGnssOrbitPropagateVO orekitControllerPropagateGnssOrbitError(gnssOrbitPropagateDTO)

将前一时刻GNSS递推至当前时刻，返回轨道姿态误差欧拉角，供星上异常定位算法使用

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    GnssOrbitPropagateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let gnssOrbitPropagateDTO: GnssOrbitPropagateDTO; //

const { status, data } = await apiInstance.orekitControllerPropagateGnssOrbitError(
    gnssOrbitPropagateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **gnssOrbitPropagateDTO** | **GnssOrbitPropagateDTO**|  | |


### Return type

**CommonResponseGnssOrbitPropagateVO**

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

# **orekitControllerPropagateGnssOrbitErrorBatch**
> CommonResponseListGnssOrbitPropagateVO orekitControllerPropagateGnssOrbitErrorBatch(gnssOrbitPropagateDTO)

批量将前一时刻GNSS递推至当前时刻，返回轨道姿态误差欧拉角列表，供星上异常定位算法使用

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let gnssOrbitPropagateDTO: Array<GnssOrbitPropagateDTO>; //

const { status, data } = await apiInstance.orekitControllerPropagateGnssOrbitErrorBatch(
    gnssOrbitPropagateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **gnssOrbitPropagateDTO** | **Array<GnssOrbitPropagateDTO>**|  | |


### Return type

**CommonResponseListGnssOrbitPropagateVO**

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

# **orekitControllerQueryTleEclipseWindows**
> CommonResponseListTleWindowItemVO orekitControllerQueryTleEclipseWindows(tleWindowQueryDTO)

取上月最后一周最新TLE，计算当月1日起35天内的地影进出时间窗口列表

### Example

```typescript
import {
    OrekitControllerApi,
    Configuration,
    TleWindowQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OrekitControllerApi(configuration);

let tleWindowQueryDTO: TleWindowQueryDTO; //

const { status, data } = await apiInstance.orekitControllerQueryTleEclipseWindows(
    tleWindowQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **tleWindowQueryDTO** | **TleWindowQueryDTO**|  | |


### Return type

**CommonResponseListTleWindowItemVO**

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

