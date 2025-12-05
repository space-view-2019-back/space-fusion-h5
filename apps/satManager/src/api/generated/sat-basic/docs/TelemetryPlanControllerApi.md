# TelemetryPlanControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**telemetryPlanControllerBatchRemove**](#telemetryplancontrollerbatchremove) | **POST** /telemetryPlan/batchRemove | |
|[**telemetryPlanControllerBatchSavePlanIns**](#telemetryplancontrollerbatchsaveplanins) | **POST** /telemetryPlan/batchSavePlanIns | |
|[**telemetryPlanControllerGetInstructionsByPlanId**](#telemetryplancontrollergetinstructionsbyplanid) | **POST** /telemetryPlan/getInstructionsByPlanId | |
|[**telemetryPlanControllerGetLastTelemetryPlan**](#telemetryplancontrollergetlasttelemetryplan) | **POST** /telemetryPlan/getLastTelemetryPlan | |
|[**telemetryPlanControllerGetTelemetryPlanIns**](#telemetryplancontrollergettelemetryplanins) | **POST** /telemetryPlan/getTelemetryPlanIns | |
|[**telemetryPlanControllerGetTelemetryPlanTotal**](#telemetryplancontrollergettelemetryplantotal) | **POST** /telemetryPlan/getTelemetryPlanTotal | |
|[**telemetryPlanControllerGetUploadInstructions**](#telemetryplancontrollergetuploadinstructions) | **POST** /telemetryPlan/getUploadInstructions | |
|[**telemetryPlanControllerRemovePlanIns**](#telemetryplancontrollerremoveplanins) | **POST** /telemetryPlan/removePlanIns | |
|[**telemetryPlanControllerSaveBatch**](#telemetryplancontrollersavebatch) | **POST** /telemetryPlan/saveBatch | |
|[**telemetryPlanControllerSaveOrUpdatePlanIns**](#telemetryplancontrollersaveorupdateplanins) | **POST** /telemetryPlan/saveOrUpdatePlanIns | |
|[**telemetryPlanControllerUpdate**](#telemetryplancontrollerupdate) | **POST** /telemetryPlan/update | |
|[**telemetryPlanControllerUpdateDesc**](#telemetryplancontrollerupdatedesc) | **POST** /telemetryPlan/updateDesc | |

# **telemetryPlanControllerBatchRemove**
> CommonResponseObject telemetryPlanControllerBatchRemove(batchRemoveDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    BatchRemoveDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let batchRemoveDTO: BatchRemoveDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerBatchRemove(
    batchRemoveDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchRemoveDTO** | **BatchRemoveDTO**|  | |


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

# **telemetryPlanControllerBatchSavePlanIns**
> CommonResponseObject telemetryPlanControllerBatchSavePlanIns(batchSaveTelemetryInsDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    BatchSaveTelemetryInsDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let batchSaveTelemetryInsDTO: BatchSaveTelemetryInsDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerBatchSavePlanIns(
    batchSaveTelemetryInsDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSaveTelemetryInsDTO** | **BatchSaveTelemetryInsDTO**|  | |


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

# **telemetryPlanControllerGetInstructionsByPlanId**
> CommonResponseListRTelemetryPlanInstruction telemetryPlanControllerGetInstructionsByPlanId(queryTelemetryInsDto)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    QueryTelemetryInsDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let queryTelemetryInsDto: QueryTelemetryInsDto; //

const { status, data } = await apiInstance.telemetryPlanControllerGetInstructionsByPlanId(
    queryTelemetryInsDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTelemetryInsDto** | **QueryTelemetryInsDto**|  | |


### Return type

**CommonResponseListRTelemetryPlanInstruction**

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

# **telemetryPlanControllerGetLastTelemetryPlan**
> CommonResponseLastTelemetryPlanVO telemetryPlanControllerGetLastTelemetryPlan(querySatelliteDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerGetLastTelemetryPlan(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


### Return type

**CommonResponseLastTelemetryPlanVO**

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

# **telemetryPlanControllerGetTelemetryPlanIns**
> CommonResponseListRTelemetryPlanInstruction telemetryPlanControllerGetTelemetryPlanIns(queryDataDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    QueryDataDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let queryDataDTO: QueryDataDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerGetTelemetryPlanIns(
    queryDataDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryDataDTO** | **QueryDataDTO**|  | |


### Return type

**CommonResponseListRTelemetryPlanInstruction**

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

# **telemetryPlanControllerGetTelemetryPlanTotal**
> CommonResponseTelemetryTotalVo telemetryPlanControllerGetTelemetryPlanTotal(queryAnySatelliteDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    QueryAnySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let queryAnySatelliteDTO: QueryAnySatelliteDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerGetTelemetryPlanTotal(
    queryAnySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryAnySatelliteDTO** | **QueryAnySatelliteDTO**|  | |


### Return type

**CommonResponseTelemetryTotalVo**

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

# **telemetryPlanControllerGetUploadInstructions**
> CommonResponseObject telemetryPlanControllerGetUploadInstructions(querySatelliteDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    QuerySatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let querySatelliteDTO: QuerySatelliteDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerGetUploadInstructions(
    querySatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteDTO** | **QuerySatelliteDTO**|  | |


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

# **telemetryPlanControllerRemovePlanIns**
> CommonResponseObject telemetryPlanControllerRemovePlanIns(removeTelemetryInsDto)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    RemoveTelemetryInsDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let removeTelemetryInsDto: RemoveTelemetryInsDto; //

const { status, data } = await apiInstance.telemetryPlanControllerRemovePlanIns(
    removeTelemetryInsDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **removeTelemetryInsDto** | **RemoveTelemetryInsDto**|  | |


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

# **telemetryPlanControllerSaveBatch**
> CommonResponseObject telemetryPlanControllerSaveBatch(batchSaveTelemetryPlanDto)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    BatchSaveTelemetryPlanDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let batchSaveTelemetryPlanDto: BatchSaveTelemetryPlanDto; //

const { status, data } = await apiInstance.telemetryPlanControllerSaveBatch(
    batchSaveTelemetryPlanDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchSaveTelemetryPlanDto** | **BatchSaveTelemetryPlanDto**|  | |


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

# **telemetryPlanControllerSaveOrUpdatePlanIns**
> CommonResponseObject telemetryPlanControllerSaveOrUpdatePlanIns(saveTelemetryPlanInstructionDto)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    SaveTelemetryPlanInstructionDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let saveTelemetryPlanInstructionDto: SaveTelemetryPlanInstructionDto; //

const { status, data } = await apiInstance.telemetryPlanControllerSaveOrUpdatePlanIns(
    saveTelemetryPlanInstructionDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveTelemetryPlanInstructionDto** | **SaveTelemetryPlanInstructionDto**|  | |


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

# **telemetryPlanControllerUpdate**
> CommonResponseObject telemetryPlanControllerUpdate(saveTelemetryPlanDto)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    SaveTelemetryPlanDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let saveTelemetryPlanDto: SaveTelemetryPlanDto; //

const { status, data } = await apiInstance.telemetryPlanControllerUpdate(
    saveTelemetryPlanDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveTelemetryPlanDto** | **SaveTelemetryPlanDto**|  | |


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

# **telemetryPlanControllerUpdateDesc**
> CommonResponseObject telemetryPlanControllerUpdateDesc(updateTaskDescDTO)


### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    UpdateTaskDescDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let updateTaskDescDTO: UpdateTaskDescDTO; //

const { status, data } = await apiInstance.telemetryPlanControllerUpdateDesc(
    updateTaskDescDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateTaskDescDTO** | **UpdateTaskDescDTO**|  | |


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

