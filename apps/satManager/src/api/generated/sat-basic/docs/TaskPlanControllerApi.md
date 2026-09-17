# TaskPlanControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**taskPlanControllerCheckConflict**](#taskplancontrollercheckconflict) | **POST** /taskPlan/checkConflict | 任务冲突检测|
|[**taskPlanControllerCheckConflictBatch**](#taskplancontrollercheckconflictbatch) | **POST** /taskPlan/checkConflictBatch | 批量任务冲突检测|
|[**taskPlanControllerList**](#taskplancontrollerlist) | **POST** /taskPlan/list | 查询任务列表|
|[**taskPlanControllerListPage**](#taskplancontrollerlistpage) | **POST** /taskPlan/listPage | 任务列表（分页）|

# **taskPlanControllerCheckConflict**
> CommonResponseObject taskPlanControllerCheckConflict(checkConflictPlanBO)

对单个任务进行站点与时间冲突检测

### Example

```typescript
import {
    TaskPlanControllerApi,
    Configuration,
    CheckConflictPlanBO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskPlanControllerApi(configuration);

let checkConflictPlanBO: CheckConflictPlanBO; //

const { status, data } = await apiInstance.taskPlanControllerCheckConflict(
    checkConflictPlanBO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **checkConflictPlanBO** | **CheckConflictPlanBO**|  | |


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

# **taskPlanControllerCheckConflictBatch**
> CommonResponseObject taskPlanControllerCheckConflictBatch(batchCheckConflictPlanBO)

对多个任务进行冲突检测

### Example

```typescript
import {
    TaskPlanControllerApi,
    Configuration,
    BatchCheckConflictPlanBO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskPlanControllerApi(configuration);

let batchCheckConflictPlanBO: BatchCheckConflictPlanBO; //

const { status, data } = await apiInstance.taskPlanControllerCheckConflictBatch(
    batchCheckConflictPlanBO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **batchCheckConflictPlanBO** | **BatchCheckConflictPlanBO**|  | |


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

# **taskPlanControllerList**
> CommonResponseObject taskPlanControllerList(queryTelemetryPlanVO)

查询数传、测控、成像等任务列表，支持按时间、卫星、地面站等条件筛选

### Example

```typescript
import {
    TaskPlanControllerApi,
    Configuration,
    QueryTelemetryPlanVO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskPlanControllerApi(configuration);

let queryTelemetryPlanVO: QueryTelemetryPlanVO; //

const { status, data } = await apiInstance.taskPlanControllerList(
    queryTelemetryPlanVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTelemetryPlanVO** | **QueryTelemetryPlanVO**|  | |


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

# **taskPlanControllerListPage**
> CommonResponseObject taskPlanControllerListPage(queryTelemetryPlanVO)

分页查询数传、测控、成像等任务列表

### Example

```typescript
import {
    TaskPlanControllerApi,
    Configuration,
    QueryTelemetryPlanVO
} from './api';

const configuration = new Configuration();
const apiInstance = new TaskPlanControllerApi(configuration);

let queryTelemetryPlanVO: QueryTelemetryPlanVO; //

const { status, data } = await apiInstance.taskPlanControllerListPage(
    queryTelemetryPlanVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryTelemetryPlanVO** | **QueryTelemetryPlanVO**|  | |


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

