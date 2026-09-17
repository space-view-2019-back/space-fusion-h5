# ProviderControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**providerControllerList**](#providercontrollerlist) | **GET** /provider/list | 获取供应商列表|
|[**providerControllerSendInstruction**](#providercontrollersendinstruction) | **POST** /provider/emergencyApply/notify | 设备应急使用申请响应|
|[**providerControllerTotalInfo**](#providercontrollertotalinfo) | **POST** /provider/screenList | 获取大屏供应商列表|
|[**providerControllerWorkPlanChange**](#providercontrollerworkplanchange) | **POST** /provider/workPlanChange/notify | 设备工作计划更动通知|
|[**providerControllerWorkPlanList**](#providercontrollerworkplanlist) | **POST** /provider/workPlan/List | 工作计划列表|

# **providerControllerList**
> CommonResponseListBProvider providerControllerList()

获取全部供应商列表

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

const { status, data } = await apiInstance.providerControllerList();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListBProvider**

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

# **providerControllerSendInstruction**
> CommonResponseBoolean providerControllerSendInstruction(respEmergencyApplyHeaderVO)

响应设备应急使用申请并更新相关计划

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    RespEmergencyApplyHeaderVO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let respEmergencyApplyHeaderVO: RespEmergencyApplyHeaderVO; //

const { status, data } = await apiInstance.providerControllerSendInstruction(
    respEmergencyApplyHeaderVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **respEmergencyApplyHeaderVO** | **RespEmergencyApplyHeaderVO**|  | |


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

# **providerControllerTotalInfo**
> CommonResponseListScreenProviderVo providerControllerTotalInfo(queryMenuSatelliteDTO)

根据授权卫星获取大屏供应商列表

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    QueryMenuSatelliteDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let queryMenuSatelliteDTO: QueryMenuSatelliteDTO; //

const { status, data } = await apiInstance.providerControllerTotalInfo(
    queryMenuSatelliteDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **queryMenuSatelliteDTO** | **QueryMenuSatelliteDTO**|  | |


### Return type

**CommonResponseListScreenProviderVo**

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

# **providerControllerWorkPlanChange**
> CommonResponseBoolean providerControllerWorkPlanChange()

通知设备工作计划更动并取消相关遥测计划

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let satelliteCatlogNum: string; // (default to undefined)
let stationId: string; // (default to undefined)
let startTime: string; // (default to undefined)
let endTime: string; // (default to undefined)

const { status, data } = await apiInstance.providerControllerWorkPlanChange(
    satelliteCatlogNum,
    stationId,
    startTime,
    endTime
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteCatlogNum** | [**string**] |  | defaults to undefined|
| **stationId** | [**string**] |  | defaults to undefined|
| **startTime** | [**string**] |  | defaults to undefined|
| **endTime** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseBoolean**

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

# **providerControllerWorkPlanList**
> CommonResponseObject providerControllerWorkPlanList(reqWorkPlanVO)

查询设备工作计划列表

### Example

```typescript
import {
    ProviderControllerApi,
    Configuration,
    ReqWorkPlanVO
} from './api';

const configuration = new Configuration();
const apiInstance = new ProviderControllerApi(configuration);

let reqWorkPlanVO: ReqWorkPlanVO; //

const { status, data } = await apiInstance.providerControllerWorkPlanList(
    reqWorkPlanVO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **reqWorkPlanVO** | **ReqWorkPlanVO**|  | |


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

