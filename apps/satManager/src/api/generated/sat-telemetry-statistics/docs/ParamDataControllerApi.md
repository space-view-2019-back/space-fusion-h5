# ParamDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**paramDataControllerAnalyze**](#paramdatacontrolleranalyze) | **POST** /paramData/analyze | |
|[**paramDataControllerExportToExcel**](#paramdatacontrollerexporttoexcel) | **POST** /paramData/exportToExcel | |
|[**paramDataControllerImageGenerate**](#paramdatacontrollerimagegenerate) | **POST** /paramData/imageGenerate | |
|[**paramDataControllerJoinParam**](#paramdatacontrollerjoinparam) | **POST** /paramData/joinParam | |
|[**paramDataControllerJoinParam_0**](#paramdatacontrollerjoinparam_0) | **POST** /paramData/joiInstruction | |
|[**paramDataControllerParamList**](#paramdatacontrollerparamlist) | **POST** /paramData/paramList | |
|[**paramDataControllerQuery**](#paramdatacontrollerquery) | **POST** /paramData/query | |
|[**paramDataControllerQueryForEcharts**](#paramdatacontrollerqueryforecharts) | **POST** /paramData/queryForEcharts | |
|[**paramDataControllerQueryForTable**](#paramdatacontrollerqueryfortable) | **POST** /paramData/queryForTable | |
|[**paramDataControllerQueryParam**](#paramdatacontrollerqueryparam) | **POST** /paramData/queryParam | |
|[**paramDataControllerSbtParamData**](#paramdatacontrollersbtparamdata) | **POST** /paramData/sbtQuery | |
|[**paramDataControllerUnpackPackage**](#paramdatacontrollerunpackpackage) | **POST** /paramData/unpackPackage | |

# **paramDataControllerAnalyze**
> CommonResponseMapLongMapStringListParamReportVO paramDataControllerAnalyze(batchParamAnalyzeDTO)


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
> CommonResponseObject paramDataControllerQueryForEcharts(paramDataQueryConditionDTO)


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

# **paramDataControllerQueryForTable**
> CommonResponseListMapStringObject paramDataControllerQueryForTable(paramDataQueryConditionDTO)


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

