# SatelliteUnitControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                    | HTTP request                              | Description |
| ----------------------------------------------------------------------------------------- | ----------------------------------------- | ----------- |
| [**satelliteUnitControllerAssignRuleList**](#satelliteunitcontrollerassignrulelist)       | **POST** /satelliteUnit/assignRuleList    |             |
| [**satelliteUnitControllerDelete**](#satelliteunitcontrollerdelete)                       | **POST** /satelliteUnit/delete            |             |
| [**satelliteUnitControllerGetProviderConfig**](#satelliteunitcontrollergetproviderconfig) | **POST** /satelliteUnit/getProviderConfig |             |
| [**satelliteUnitControllerGetQueryConfig**](#satelliteunitcontrollergetqueryconfig)       | **POST** /satelliteUnit/getQueryConfig    |             |
| [**satelliteUnitControllerGetTotalQueryInfo**](#satelliteunitcontrollergettotalqueryinfo) | **POST** /satelliteUnit/getTotalQueryInfo |             |
| [**satelliteUnitControllerGetUnitQueryList**](#satelliteunitcontrollergetunitquerylist)   | **POST** /satelliteUnit/getUnitQueryList  |             |
| [**satelliteUnitControllerList**](#satelliteunitcontrollerlist)                           | **POST** /satelliteUnit/list              |             |
| [**satelliteUnitControllerSaveSatelliteUnit**](#satelliteunitcontrollersavesatelliteunit) | **POST** /satelliteUnit/saveSatelliteUnit |             |
| [**satelliteUnitControllerValidUnitInfo**](#satelliteunitcontrollervalidunitinfo)         | **POST** /satelliteUnit/validUnitInfo     |             |

# **satelliteUnitControllerAssignRuleList**

> CommonResponseMapStringListQueryWatchVo satelliteUnitControllerAssignRuleList()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let unitId: string // (default to undefined)

const { status, data } =
  await apiInstance.satelliteUnitControllerAssignRuleList(unitId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **unitId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseMapStringListQueryWatchVo**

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

# **satelliteUnitControllerDelete**

> CommonResponse satelliteUnitControllerDelete()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let dataId: string // (default to undefined)

const { status, data } = await apiInstance.satelliteUnitControllerDelete(dataId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **dataId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponse**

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

# **satelliteUnitControllerGetProviderConfig**

> CommonResponseListString satelliteUnitControllerGetProviderConfig()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

const { status, data } =
  await apiInstance.satelliteUnitControllerGetProviderConfig()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseListString**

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

# **satelliteUnitControllerGetQueryConfig**

> CommonResponseSatelliteUnitQueryVo satelliteUnitControllerGetQueryConfig()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

const { status, data } =
  await apiInstance.satelliteUnitControllerGetQueryConfig()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseSatelliteUnitQueryVo**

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

# **satelliteUnitControllerGetTotalQueryInfo**

> CommonResponseListVueSelectVO satelliteUnitControllerGetTotalQueryInfo()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let groupByUnit: boolean // (default to undefined)

const { status, data } =
  await apiInstance.satelliteUnitControllerGetTotalQueryInfo(groupByUnit)
```

### Parameters

| Name            | Type          | Description | Notes                 |
| --------------- | ------------- | ----------- | --------------------- |
| **groupByUnit** | [**boolean**] |             | defaults to undefined |

### Return type

**CommonResponseListVueSelectVO**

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

# **satelliteUnitControllerGetUnitQueryList**

> CommonResponseListVueSelectVO satelliteUnitControllerGetUnitQueryList()

### Example

```typescript
import { Configuration, SatelliteUnitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let satelliteId: string // (default to undefined)

const { status, data } =
  await apiInstance.satelliteUnitControllerGetUnitQueryList(satelliteId)
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseListVueSelectVO**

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

# **satelliteUnitControllerList**

> CommonResponsePageBSatelliteUnit satelliteUnitControllerList(querySatelliteUnitBo)

### Example

```typescript
import {
  Configuration,
  QuerySatelliteUnitBo,
  SatelliteUnitControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let querySatelliteUnitBo: QuerySatelliteUnitBo //

const { status, data } =
  await apiInstance.satelliteUnitControllerList(querySatelliteUnitBo)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **querySatelliteUnitBo** | **QuerySatelliteUnitBo** |             |       |

### Return type

**CommonResponsePageBSatelliteUnit**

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

# **satelliteUnitControllerSaveSatelliteUnit**

> CommonResponse satelliteUnitControllerSaveSatelliteUnit(saveSatelliteUnitBo)

### Example

```typescript
import {
  Configuration,
  SatelliteUnitControllerApi,
  SaveSatelliteUnitBo,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let saveSatelliteUnitBo: SaveSatelliteUnitBo //

const { status, data } =
  await apiInstance.satelliteUnitControllerSaveSatelliteUnit(
    saveSatelliteUnitBo
  )
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **saveSatelliteUnitBo** | **SaveSatelliteUnitBo** |             |       |

### Return type

**CommonResponse**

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

# **satelliteUnitControllerValidUnitInfo**

> CommonResponse satelliteUnitControllerValidUnitInfo(validSatelliteUnitBo)

### Example

```typescript
import {
  Configuration,
  SatelliteUnitControllerApi,
  ValidSatelliteUnitBo,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteUnitControllerApi(configuration)

let validSatelliteUnitBo: ValidSatelliteUnitBo //

const { status, data } =
  await apiInstance.satelliteUnitControllerValidUnitInfo(validSatelliteUnitBo)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **validSatelliteUnitBo** | **ValidSatelliteUnitBo** |             |       |

### Return type

**CommonResponse**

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
