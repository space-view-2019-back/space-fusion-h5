# OpsOverviewControllerApi

All URIs are relative to *http://10.67.206.152:32101/space-fusion-biz-ops*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**opsOverviewControllerKpi**](#opsoverviewcontrollerkpi) | **POST** /ops-overview/kpi | 顶部KPI|
|[**opsOverviewControllerProjectTable**](#opsoverviewcontrollerprojecttable) | **POST** /ops-overview/project-table | 项目总览明细|

# **opsOverviewControllerKpi**
> CommonResponseOpsKpiVO opsOverviewControllerKpi()

项目数、合同总金额、已回款、未回款、回款率（金额单位：万元）

### Example

```typescript
import {
    OpsOverviewControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OpsOverviewControllerApi(configuration);

const { status, data } = await apiInstance.opsOverviewControllerKpi();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseOpsKpiVO**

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

# **opsOverviewControllerProjectTable**
> CommonResponsePageOpsProjectTableVO opsOverviewControllerProjectTable(opsProjectTableQueryDTO)

分页返回项目明细：编号、类型、负责人、合同额、已回款、回款率、预算执行率（未建预算时标记）

### Example

```typescript
import {
    OpsOverviewControllerApi,
    Configuration,
    OpsProjectTableQueryDTO
} from './api';

const configuration = new Configuration();
const apiInstance = new OpsOverviewControllerApi(configuration);

let opsProjectTableQueryDTO: OpsProjectTableQueryDTO; //

const { status, data } = await apiInstance.opsOverviewControllerProjectTable(
    opsProjectTableQueryDTO
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **opsProjectTableQueryDTO** | **OpsProjectTableQueryDTO**|  | |


### Return type

**CommonResponsePageOpsProjectTableVO**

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

