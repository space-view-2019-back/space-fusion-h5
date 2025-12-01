# TaskPlanControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                            | HTTP request                          | Description |
| --------------------------------------------------------------------------------- | ------------------------------------- | ----------- |
| [**taskPlanControllerCheckConflict**](#taskplancontrollercheckconflict)           | **POST** /taskPlan/checkConflict      |             |
| [**taskPlanControllerCheckConflictBatch**](#taskplancontrollercheckconflictbatch) | **POST** /taskPlan/checkConflictBatch |             |
| [**taskPlanControllerList**](#taskplancontrollerlist)                             | **POST** /taskPlan/list               |             |
| [**taskPlanControllerListPage**](#taskplancontrollerlistpage)                     | **POST** /taskPlan/listPage           |             |

# **taskPlanControllerCheckConflict**

> CommonResponseObject taskPlanControllerCheckConflict(checkConflictPlanBO)

### Example

```typescript
import {
  CheckConflictPlanBO,
  Configuration,
  TaskPlanControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new TaskPlanControllerApi(configuration)

let checkConflictPlanBO: CheckConflictPlanBO //

const { status, data } =
  await apiInstance.taskPlanControllerCheckConflict(checkConflictPlanBO)
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **checkConflictPlanBO** | **CheckConflictPlanBO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskPlanControllerCheckConflictBatch**

> CommonResponseObject taskPlanControllerCheckConflictBatch(batchCheckConflictPlanBO)

### Example

```typescript
import {
  BatchCheckConflictPlanBO,
  Configuration,
  TaskPlanControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new TaskPlanControllerApi(configuration)

let batchCheckConflictPlanBO: BatchCheckConflictPlanBO //

const { status, data } = await apiInstance.taskPlanControllerCheckConflictBatch(
  batchCheckConflictPlanBO
)
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **batchCheckConflictPlanBO** | **BatchCheckConflictPlanBO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskPlanControllerList**

> CommonResponseObject taskPlanControllerList(queryTelemetryPlanVO)

### Example

```typescript
import {
  Configuration,
  QueryTelemetryPlanVO,
  TaskPlanControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new TaskPlanControllerApi(configuration)

let queryTelemetryPlanVO: QueryTelemetryPlanVO //

const { status, data } =
  await apiInstance.taskPlanControllerList(queryTelemetryPlanVO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryTelemetryPlanVO** | **QueryTelemetryPlanVO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **taskPlanControllerListPage**

> CommonResponseObject taskPlanControllerListPage(queryTelemetryPlanVO)

### Example

```typescript
import {
  Configuration,
  QueryTelemetryPlanVO,
  TaskPlanControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new TaskPlanControllerApi(configuration)

let queryTelemetryPlanVO: QueryTelemetryPlanVO //

const { status, data } =
  await apiInstance.taskPlanControllerListPage(queryTelemetryPlanVO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryTelemetryPlanVO** | **QueryTelemetryPlanVO** |             |       |

### Return type

**CommonResponseObject**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)
