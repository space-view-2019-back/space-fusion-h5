# SatelliteUnitControllerApi

All URIs are relative to *http://10.67.206.11:32101/sat-basic*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**satelliteUnitControllerAssignRuleList**](#satelliteunitcontrollerassignrulelist) | **POST** /satelliteUnit/assignRuleList | 查询部件授权信息|
|[**satelliteUnitControllerDelete**](#satelliteunitcontrollerdelete) | **POST** /satelliteUnit/delete | 删除部件信息|
|[**satelliteUnitControllerGetProviderConfig**](#satelliteunitcontrollergetproviderconfig) | **POST** /satelliteUnit/getProviderConfig | 获取部件供应商列表|
|[**satelliteUnitControllerGetQueryConfig**](#satelliteunitcontrollergetqueryconfig) | **POST** /satelliteUnit/getQueryConfig | 获取部件列表|
|[**satelliteUnitControllerGetTotalQueryInfo**](#satelliteunitcontrollergettotalqueryinfo) | **POST** /satelliteUnit/getTotalQueryInfo | 获取部件统计查询列表|
|[**satelliteUnitControllerGetUnitQueryList**](#satelliteunitcontrollergetunitquerylist) | **POST** /satelliteUnit/getUnitQueryList | 获取卫星部件列表|
|[**satelliteUnitControllerList**](#satelliteunitcontrollerlist) | **POST** /satelliteUnit/list | 查询部件列表|
|[**satelliteUnitControllerSaveSatelliteUnit**](#satelliteunitcontrollersavesatelliteunit) | **POST** /satelliteUnit/saveSatelliteUnit | 保存部件信息|
|[**satelliteUnitControllerValidUnitInfo**](#satelliteunitcontrollervalidunitinfo) | **POST** /satelliteUnit/validUnitInfo | 校验部件入库条件|

# **satelliteUnitControllerAssignRuleList**
> CommonResponseMapStringListQueryWatchVo satelliteUnitControllerAssignRuleList()

查询部件关联的监控规则授权信息

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let unitId: string; // (default to undefined)

const { status, data } = await apiInstance.satelliteUnitControllerAssignRuleList(
    unitId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **unitId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseMapStringListQueryWatchVo**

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

# **satelliteUnitControllerDelete**
> CommonResponse satelliteUnitControllerDelete()

根据ID删除当前用户创建的卫星部件信息

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let dataId: string; // (default to undefined)

const { status, data } = await apiInstance.satelliteUnitControllerDelete(
    dataId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **dataId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponse**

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

# **satelliteUnitControllerGetProviderConfig**
> CommonResponseListString satelliteUnitControllerGetProviderConfig()

获取卫星部件供应商配置列表

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

const { status, data } = await apiInstance.satelliteUnitControllerGetProviderConfig();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseListString**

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

# **satelliteUnitControllerGetQueryConfig**
> CommonResponseSatelliteUnitQueryVo satelliteUnitControllerGetQueryConfig()

获取卫星部件分组配置列表

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

const { status, data } = await apiInstance.satelliteUnitControllerGetQueryConfig();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CommonResponseSatelliteUnitQueryVo**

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

# **satelliteUnitControllerGetTotalQueryInfo**
> CommonResponseListVueSelectVO satelliteUnitControllerGetTotalQueryInfo()

按部件或卫星维度获取部件统计查询下拉结构

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let groupByUnit: boolean; // (default to undefined)

const { status, data } = await apiInstance.satelliteUnitControllerGetTotalQueryInfo(
    groupByUnit
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **groupByUnit** | [**boolean**] |  | defaults to undefined|


### Return type

**CommonResponseListVueSelectVO**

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

# **satelliteUnitControllerGetUnitQueryList**
> CommonResponseListVueSelectVO satelliteUnitControllerGetUnitQueryList()

根据卫星ID获取其部件分组下拉列表

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let satelliteId: string; // (default to undefined)

const { status, data } = await apiInstance.satelliteUnitControllerGetUnitQueryList(
    satelliteId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **satelliteId** | [**string**] |  | defaults to undefined|


### Return type

**CommonResponseListVueSelectVO**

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

# **satelliteUnitControllerList**
> CommonResponsePageBSatelliteUnit satelliteUnitControllerList(querySatelliteUnitBo)

分页查询卫星部件列表

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration,
    QuerySatelliteUnitBo
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let querySatelliteUnitBo: QuerySatelliteUnitBo; //

const { status, data } = await apiInstance.satelliteUnitControllerList(
    querySatelliteUnitBo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **querySatelliteUnitBo** | **QuerySatelliteUnitBo**|  | |


### Return type

**CommonResponsePageBSatelliteUnit**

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

# **satelliteUnitControllerSaveSatelliteUnit**
> CommonResponse satelliteUnitControllerSaveSatelliteUnit(saveSatelliteUnitBo)

新增或更新卫星部件信息

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration,
    SaveSatelliteUnitBo
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let saveSatelliteUnitBo: SaveSatelliteUnitBo; //

const { status, data } = await apiInstance.satelliteUnitControllerSaveSatelliteUnit(
    saveSatelliteUnitBo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **saveSatelliteUnitBo** | **SaveSatelliteUnitBo**|  | |


### Return type

**CommonResponse**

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

# **satelliteUnitControllerValidUnitInfo**
> CommonResponse satelliteUnitControllerValidUnitInfo(validSatelliteUnitBo)

校验卫星部件是否存在重复设备信息

### Example

```typescript
import {
    SatelliteUnitControllerApi,
    Configuration,
    ValidSatelliteUnitBo
} from './api';

const configuration = new Configuration();
const apiInstance = new SatelliteUnitControllerApi(configuration);

let validSatelliteUnitBo: ValidSatelliteUnitBo; //

const { status, data } = await apiInstance.satelliteUnitControllerValidUnitInfo(
    validSatelliteUnitBo
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **validSatelliteUnitBo** | **ValidSatelliteUnitBo**|  | |


### Return type

**CommonResponse**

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

