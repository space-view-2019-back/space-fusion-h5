# ParamDataControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramDataControllerBatchDownload**](#paramdatacontrollerbatchdownload) | **POST** /paramData/batchDownload | 提交批量遥测导出任务|
|[**paramDataControllerBatchDownloadList**](#paramdatacontrollerbatchdownloadlist) | **GET** /paramData/batchDownloadList | 查询批量遥测导出任务列表|
|[**paramDataControllerGenerateParamData**](#paramdatacontrollergenerateparamdata) | **POST** /paramData/generateParamData | 参数报告生成|
|[**paramDataControllerImageGenerate**](#paramdatacontrollerimagegenerate) | **POST** /paramData/imageGenerate | 图像生成|
|[**paramDataControllerJoinParam**](#paramdatacontrollerjoinparam) | **POST** /paramData/joinParam | 参数关联参数|
|[**paramDataControllerJoinParam_0**](#paramdatacontrollerjoinparam_0) | **POST** /paramData/joiInstruction | 指令关联参数查询|
|[**paramDataControllerParamList**](#paramdatacontrollerparamlist) | **POST** /paramData/paramList | 参数列表查询|
|[**paramDataControllerQuery**](#paramdatacontrollerquery) | **POST** /paramData/query | 历史遥测参数数据(按照星时分组)|
|[**paramDataControllerQueryForEcharts**](#paramdatacontrollerqueryforecharts) | **POST** /paramData/queryForEcharts | 获得历史遥测参数数据(为Echarts显示特殊优化)|
|[**paramDataControllerQueryForTable**](#paramdatacontrollerqueryfortable) | **POST** /paramData/queryForTable | 获得历史遥测参数数据(为Table显示特殊优化)|
|[**paramDataControllerQueryGnssData**](#paramdatacontrollerquerygnssdata) | **POST** /paramData/queryGnssData | 查询GNSS数据|
|[**paramDataControllerQueryList**](#paramdatacontrollerquerylist) | **POST** /paramData/queryList | 遥测查询(内部使用)|
|[**paramDataControllerQueryParam**](#paramdatacontrollerqueryparam) | **POST** /paramData/queryParam | 查询参数数据|
|[**paramDataControllerSbtParamData**](#paramdatacontrollersbtparamdata) | **POST** /paramData/sbtQuery | SBT参数数据查询|
|[**paramDataControllerUnpackPackage**](#paramdatacontrollerunpackpackage) | **POST** /paramData/unpackPackage | 遥测包解析|

# **paramDataControllerBatchDownload**
> CommonResponseString paramDataControllerBatchDownload(paramDataQueryConditionDTO)

异步生成Excel并上传OBS，返回taskId供前端轮询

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

const { status, data } = await apiInstance.paramDataControllerBatchDownload(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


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

# **paramDataControllerBatchDownloadList**
> CommonResponseListTelemetryDownloadTaskBO paramDataControllerBatchDownloadList()

查询当前用户7天内的批量导出任务状态

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

const { status, data } = await apiInstance.paramDataControllerBatchDownloadList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListTelemetryDownloadTaskBO**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **paramDataControllerGenerateParamData**
> CommonResponseString paramDataControllerGenerateParamData(generateParamReportDTO)

根据报告ID开始生成报告

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    GenerateParamReportDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let generateParamReportDTO: GenerateParamReportDTO; //

const { status, data } = await apiInstance.paramDataControllerGenerateParamData(
    generateParamReportDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **generateParamReportDTO** | **GenerateParamReportDTO**|  | |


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

# **paramDataControllerImageGenerate**
> CommonResponseObject paramDataControllerImageGenerate(alnesImageGenerateDTO)

根据遥测计划生成图像

### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    AlnesImageGenerateDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let alnesImageGenerateDTO: AlnesImageGenerateDTO; //

const { status, data } = await apiInstance.paramDataControllerImageGenerate(
    alnesImageGenerateDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **alnesImageGenerateDTO** | **AlnesImageGenerateDTO**|  | |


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

# **paramDataControllerQueryGnssData**
> CommonResponseListSatelliteGnssData paramDataControllerQueryGnssData(querySatelliteGnssData)


### Example

```typescript
import {
    ParamDataControllerApi,
    Configuration,
    QuerySatelliteGnssData
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamDataControllerApi(configuration);

let querySatelliteGnssData: QuerySatelliteGnssData; //

const { status, data } = await apiInstance.paramDataControllerQueryGnssData(
    querySatelliteGnssData
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteGnssData** | **QuerySatelliteGnssData**|  | |


### Return type

**CommonResponseListSatelliteGnssData**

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

# **paramDataControllerQueryList**
> CommonResponseListQueryParamResultVO paramDataControllerQueryList(paramDataQueryConditionDTO)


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

const { status, data } = await apiInstance.paramDataControllerQueryList(
    paramDataQueryConditionDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO**|  | |


### Return type

**CommonResponseListQueryParamResultVO**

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

