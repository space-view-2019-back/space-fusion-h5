# ParamDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramDataControllerAnalyze**](#paramdatacontrolleranalyze) | **POST** /paramData/analyze | 历史数据统计|
|[**paramDataControllerExportToExcel**](#paramdatacontrollerexporttoexcel) | **POST** /paramData/exportToExcel | 历史遥测导出Excel|
|[**paramDataControllerImageGenerate**](#paramdatacontrollerimagegenerate) | **POST** /paramData/imageGenerate | 图像生成|
|[**paramDataControllerJoinParam**](#paramdatacontrollerjoinparam) | **POST** /paramData/joinParam | 参数关联参数|
|[**paramDataControllerJoinParam_0**](#paramdatacontrollerjoinparam_0) | **POST** /paramData/joiInstruction | 指令关联参数查询|
|[**paramDataControllerParamList**](#paramdatacontrollerparamlist) | **POST** /paramData/paramList | 参数列表查询|
|[**paramDataControllerQuery**](#paramdatacontrollerquery) | **POST** /paramData/query | 历史遥测参数数据(按照星时分组)|
|[**paramDataControllerQueryForEcharts**](#paramdatacontrollerqueryforecharts) | **POST** /paramData/queryForEcharts | 获得历史遥测参数数据(为Echarts显示特殊优化)|
|[**paramDataControllerQueryForTable**](#paramdatacontrollerqueryfortable) | **POST** /paramData/queryForTable | 获得历史遥测参数数据(为Table显示特殊优化)|
|[**paramDataControllerQueryParam**](#paramdatacontrollerqueryparam) | **POST** /paramData/queryParam | 查询参数数据|
|[**paramDataControllerSbtParamData**](#paramdatacontrollersbtparamdata) | **POST** /paramData/sbtQuery | SBT参数数据查询|
|[**paramDataControllerUnpackPackage**](#paramdatacontrollerunpackpackage) | **POST** /paramData/unpackPackage | 遥测包解析|

# **paramDataControllerAnalyze**
> CommonResponseMapLongMapStringListParamReportVO paramDataControllerAnalyze(batchParamAnalyzeDTO)

对历史遥测参数数据进行统计分析

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    BatchParamAnalyzeDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO; //

const { status, data } = await apiInstance.paramDataControllerAnalyze(
    batchParamAnalyzeDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO**|  | |


### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **paramDataControllerExportToExcel**
> paramDataControllerExportToExcel(paramDataQueryConditionDTO)

导出历史遥测参数数据到Excel文件

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    ParamDataQueryConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO; //

const { status, data } = await apiInstance.paramDataControllerExportToExcel(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


### Return type

void (empty response body)

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **paramDataControllerImageGenerate**
> CommonResponseObject paramDataControllerImageGenerate(bTelemetryPlan)

根据遥测计划生成图像

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    BTelemetryPlan
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let bTelemetryPlan: BTelemetryPlan; //

const { status, data } = await apiInstance.paramDataControllerImageGenerate(
    bTelemetryPlan
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **bTelemetryPlan** | **BTelemetryPlan**|  | |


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

# **paramDataControllerJoinParam**
> CommonResponseListParamJoinParamVo paramDataControllerJoinParam(paramJoinParamDTO)

参数关联参数查询

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    ParamJoinParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let paramJoinParamDTO: ParamJoinParamDTO; //

const { status, data } = await apiInstance.paramDataControllerJoinParam(
    paramJoinParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramJoinParamDTO** | **ParamJoinParamDTO**|  | |


### Return type

**CommonResponseListParamJoinParamVo**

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

# **paramDataControllerJoinParam_0**
> CommonResponsePageInstructionJoinParamVo paramDataControllerJoinParam_0(instructionJoinParamDTO)

查询指令关联的参数数据

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    InstructionJoinParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let instructionJoinParamDTO: InstructionJoinParamDTO; //

const { status, data } = await apiInstance.paramDataControllerJoinParam_0(
    instructionJoinParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **instructionJoinParamDTO** | **InstructionJoinParamDTO**|  | |


### Return type

**CommonResponsePageInstructionJoinParamVo**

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

# **paramDataControllerParamList**
> CommonResponseListAnomalyAnalyzeParamVo paramDataControllerParamList(queryParamDataDTO)

查询参数列表

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    QueryParamDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let queryParamDataDTO: QueryParamDataDTO; //

const { status, data } = await apiInstance.paramDataControllerParamList(
    queryParamDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamDataDTO** | **QueryParamDataDTO**|  | |


### Return type

**CommonResponseListAnomalyAnalyzeParamVo**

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

# **paramDataControllerQuery**
> CommonResponseObject paramDataControllerQuery(paramDataQueryConditionDTO)

查询历史遥测参数数据，按照星时分组

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    ParamDataQueryConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO; //

const { status, data } = await apiInstance.paramDataControllerQuery(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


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

# **paramDataControllerQueryForEcharts**
> CommonResponseMapStringParamChartInfoVO paramDataControllerQueryForEcharts(paramDataQueryConditionDTO)

获得历史遥测参数数据，为Echarts显示特殊优化，遥测参数曲线页面专用

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    ParamDataQueryConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO; //

const { status, data } = await apiInstance.paramDataControllerQueryForEcharts(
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

# **paramDataControllerQueryForTable**
> CommonResponseListMapStringObject paramDataControllerQueryForTable(paramDataQueryConditionDTO)

获得历史遥测参数数据，为Table显示特殊优化，遥测参数查询页面专用

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    ParamDataQueryConditionDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO; //

const { status, data } = await apiInstance.paramDataControllerQueryForTable(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


### Return type

**CommonResponseListMapStringObject**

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

# **paramDataControllerQueryParam**
> CommonResponseMapStringListBParamData paramDataControllerQueryParam(queryParamDataDTO)

查询参数数据

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    QueryParamDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let queryParamDataDTO: QueryParamDataDTO; //

const { status, data } = await apiInstance.paramDataControllerQueryParam(
    queryParamDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryParamDataDTO** | **QueryParamDataDTO**|  | |


### Return type

**CommonResponseMapStringListBParamData**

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

# **paramDataControllerSbtParamData**
> CommonResponseObject paramDataControllerSbtParamData(querySbtParamDataDTO)

SBT参数数据查询

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    QuerySbtParamDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let querySbtParamDataDTO: QuerySbtParamDataDTO; //

const { status, data } = await apiInstance.paramDataControllerSbtParamData(
    querySbtParamDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySbtParamDataDTO** | **QuerySbtParamDataDTO**|  | |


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

# **paramDataControllerUnpackPackage**
> CommonResponseListPackageParamVo paramDataControllerUnpackPackage(queryPackageParamDTO)

解析遥测包数据，返回参数列表

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    QueryPackageParamDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let queryPackageParamDTO: QueryPackageParamDTO; //

const { status, data } = await apiInstance.paramDataControllerUnpackPackage(
    queryPackageParamDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryPackageParamDTO** | **QueryPackageParamDTO**|  | |


### Return type

**CommonResponseListPackageParamVo**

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

