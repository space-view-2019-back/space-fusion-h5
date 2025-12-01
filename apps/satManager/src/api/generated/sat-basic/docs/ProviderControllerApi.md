# ProviderControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                      | HTTP request                             | Description |
| --------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| [**providerControllerList**](#providercontrollerlist)                       | **GET** /provider/list                   |             |
| [**providerControllerSendInstruction**](#providercontrollersendinstruction) | **POST** /provider/emergencyApply/notify |             |
| [**providerControllerStationList**](#providercontrollerstationlist)         | **GET** /provider/stationList            |             |
| [**providerControllerTotalInfo**](#providercontrollertotalinfo)             | **GET** /provider/screenList             |             |
| [**providerControllerWorkPlanChange**](#providercontrollerworkplanchange)   | **POST** /provider/workPlanChange/notify |             |
| [**providerControllerWorkPlanList**](#providercontrollerworkplanlist)       | **POST** /provider/workPlan/List         |             |

# **providerControllerList**

> CommonResponseListBProvider providerControllerList()

### Example

```typescript
import { Configuration, ProviderControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

const { status, data } = await apiInstance.providerControllerList()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseListBProvider**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **providerControllerSendInstruction**

> CommonResponseBoolean providerControllerSendInstruction(respEmergencyApplyHeaderVO)

### Example

```typescript
import {
  Configuration,
  ProviderControllerApi,
  RespEmergencyApplyHeaderVO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

let respEmergencyApplyHeaderVO: RespEmergencyApplyHeaderVO //

const { status, data } = await apiInstance.providerControllerSendInstruction(
  respEmergencyApplyHeaderVO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **respEmergencyApplyHeaderVO** | **RespEmergencyApplyHeaderVO** |             |       |

### Return type

**CommonResponseBoolean**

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

# **providerControllerStationList**

> CommonResponseListScreenProviderVo providerControllerStationList()

### Example

```typescript
import { Configuration, ProviderControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

const { status, data } = await apiInstance.providerControllerStationList()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseListScreenProviderVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **providerControllerTotalInfo**

> CommonResponseListScreenProviderVo providerControllerTotalInfo()

### Example

```typescript
import { Configuration, ProviderControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

let menuId: string // (default to undefined)

const { status, data } = await apiInstance.providerControllerTotalInfo(menuId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **menuId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseListScreenProviderVo**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **providerControllerWorkPlanChange**

> CommonResponseBoolean providerControllerWorkPlanChange()

### Example

```typescript
import { Configuration, ProviderControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

let satelliteCatlogNum: string // (default to undefined)
let stationId: string // (default to undefined)
let startTime: string // (default to undefined)
let endTime: string // (default to undefined)

const { status, data } = await apiInstance.providerControllerWorkPlanChange(
  satelliteCatlogNum,
  stationId,
  startTime,
  endTime
)
```

### Parameters

| Name                   | Type         | Description | Notes                 |
| ---------------------- | ------------ | ----------- | --------------------- |
| **satelliteCatlogNum** | [**string**] |             | defaults to undefined |
| **stationId**          | [**string**] |             | defaults to undefined |
| **startTime**          | [**string**] |             | defaults to undefined |
| **endTime**            | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseBoolean**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: _/_

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **providerControllerWorkPlanList**

> CommonResponseObject providerControllerWorkPlanList(reqWorkPlanVO)

### Example

```typescript
import { Configuration, ProviderControllerApi, ReqWorkPlanVO } from './api'

const configuration = new Configuration()
const apiInstance = new ProviderControllerApi(configuration)

let reqWorkPlanVO: ReqWorkPlanVO //

const { status, data } =
  await apiInstance.providerControllerWorkPlanList(reqWorkPlanVO)
```

### Parameters

| Name              | Type              | Description | Notes |
| ----------------- | ----------------- | ----------- | ----- |
| **reqWorkPlanVO** | **ReqWorkPlanVO** |             |       |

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
