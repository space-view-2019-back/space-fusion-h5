# TelemetryPlanControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**telemetryPlanControllerBatchRemove**](#telemetryplancontrollerbatchremove) | **POST** /telemetryPlan/batchRemove | 批量删除测控任务|
|[**telemetryPlanControllerBatchSavePlanIns**](#telemetryplancontrollerbatchsaveplanins) | **POST** /telemetryPlan/batchSavePlanIns | 批量添加圈次指令|
|[**telemetryPlanControllerGetInstructionsByPlanId**](#telemetryplancontrollergetinstructionsbyplanid) | **POST** /telemetryPlan/getInstructionsByPlanId | 获取测控圈次对应的上注指令|
|[**telemetryPlanControllerGetLastTelemetryPlan**](#telemetryplancontrollergetlasttelemetryplan) | **POST** /telemetryPlan/getLastTelemetryPlan | 获取卫星最近的圈次信息|
|[**telemetryPlanControllerGetTelemetryPlanIns**](#telemetryplancontrollergettelemetryplanins) | **POST** /telemetryPlan/getTelemetryPlanIns | 获取测控计划指令|
|[**telemetryPlanControllerGetTelemetryPlanTotal**](#telemetryplancontrollergettelemetryplantotal) | **POST** /telemetryPlan/getTelemetryPlanTotal | 获取过境圈次统计信息|
|[**telemetryPlanControllerGetUploadInstructions**](#telemetryplancontrollergetuploadinstructions) | **POST** /telemetryPlan/getUploadInstructions | 获取软件上注指令|
|[**telemetryPlanControllerRemovePlanIns**](#telemetryplancontrollerremoveplanins) | **POST** /telemetryPlan/removePlanIns | 删除圈次指令|
|[**telemetryPlanControllerSaveBatch**](#telemetryplancontrollersavebatch) | **POST** /telemetryPlan/saveBatch | 批量保存测控任务|
|[**telemetryPlanControllerSaveOrUpdatePlanIns**](#telemetryplancontrollersaveorupdateplanins) | **POST** /telemetryPlan/saveOrUpdatePlanIns | 添加/编辑圈次指令|
|[**telemetryPlanControllerUpdate**](#telemetryplancontrollerupdate) | **POST** /telemetryPlan/update | 添加或修改测控任务|
|[**telemetryPlanControllerUpdateDesc**](#telemetryplancontrollerupdatedesc) | **POST** /telemetryPlan/updateDesc | 添加或修改圈次描述|
|[**telemetryPlanControllerUpdateDutyLog**](#telemetryplancontrollerupdatedutylog) | **POST** /telemetryPlan/updateDutyLog | 更新测控值班日志|

# **telemetryPlanControllerBatchRemove**
> CommonResponseObject telemetryPlanControllerBatchRemove(batchRemoveDTO)

批量删除测控任务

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

批量添加或编辑圈次指令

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

根据测控圈次ID获取对应的上注指令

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

根据提供的卫星ID，查询并返回该卫星的最近一次已开始的遥测圈次信息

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

获取测控计划指令列表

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

根据传入的卫星信息筛选出相关的圈次数据，统计各个状态下的圈次数量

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

获取软件上注指令列表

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

删除指定的圈次指令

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

批量保存多个测控任务，接收来自前端的任务计划数据列表，并进行数据校验、排序和手动合并处理后保存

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

添加或编辑圈次指令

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

添加或修改测控任务，接收来自前端的任务计划信息，并批量保存测控任务数据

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

添加或修改圈次描述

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

# **telemetryPlanControllerUpdateDutyLog**
> CommonResponseBoolean telemetryPlanControllerUpdateDutyLog(updateTelemetryDutyLogDto)

更新指定圈次的值班日志

### Example

```typescript
import {
    TelemetryPlanControllerApi,
    Configuration,
    UpdateTelemetryDutyLogDto
} from './api';

const configuration = new Configuration();
const apiInstance = new TelemetryPlanControllerApi(configuration);

let updateTelemetryDutyLogDto: UpdateTelemetryDutyLogDto; //

const { status, data } = await apiInstance.telemetryPlanControllerUpdateDutyLog(
    updateTelemetryDutyLogDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateTelemetryDutyLogDto** | **UpdateTelemetryDutyLogDto**|  | |


### Return type

**CommonResponseBoolean**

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

