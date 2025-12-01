# StationControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                            | HTTP request                          | Description |
| --------------------------------------------------------------------------------- | ------------------------------------- | ----------- |
| [**stationControllerChange**](#stationcontrollerchange)                           | **POST** /station/change              |             |
| [**stationControllerChangeDetailStatus**](#stationcontrollerchangedetailstatus)   | **POST** /station/changeDetailStatus  |             |
| [**stationControllerChangeStatus**](#stationcontrollerchangestatus)               | **POST** /station/changeStatus        |             |
| [**stationControllerList**](#stationcontrollerlist)                               | **POST** /station/list                |             |
| [**stationControllerReceiveInfo**](#stationcontrollerreceiveinfo)                 | **POST** /station/receiveInfo         |             |
| [**stationControllerRemoveStation**](#stationcontrollerremovestation)             | **POST** /station/removeStation       |             |
| [**stationControllerSatelliteList**](#stationcontrollersatellitelist)             | **POST** /station/satelliteList       |             |
| [**stationControllerSaveOrUpdateStation**](#stationcontrollersaveorupdatestation) | **POST** /station/saveOrUpdateStation |             |

# **stationControllerChange**

> CommonResponseObject stationControllerChange()

### Example

```typescript
import { Configuration, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let telemetryPlanId: string // (default to undefined)
let stationId: string // (default to undefined)

const { status, data } = await apiInstance.stationControllerChange(
  telemetryPlanId,
  stationId
)
```

### Parameters

| Name                | Type         | Description | Notes                 |
| ------------------- | ------------ | ----------- | --------------------- |
| **telemetryPlanId** | [**string**] |             | defaults to undefined |
| **stationId**       | [**string**] |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **stationControllerChangeDetailStatus**

> CommonResponseObject stationControllerChangeDetailStatus(stationChangeStatus)

### Example

```typescript
import { Configuration, StationChangeStatus, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let stationChangeStatus: StationChangeStatus //

const { status, data } =
  await apiInstance.stationControllerChangeDetailStatus(stationChangeStatus)
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **stationChangeStatus** | **StationChangeStatus** |             |       |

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

# **stationControllerChangeStatus**

> CommonResponseObject stationControllerChangeStatus(stationChangeStatus)

### Example

```typescript
import { Configuration, StationChangeStatus, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let stationChangeStatus: StationChangeStatus //

const { status, data } =
  await apiInstance.stationControllerChangeStatus(stationChangeStatus)
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **stationChangeStatus** | **StationChangeStatus** |             |       |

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

# **stationControllerList**

> CommonResponseListBStation stationControllerList(queryStationDTO)

### Example

```typescript
import { Configuration, QueryStationDTO, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let queryStationDTO: QueryStationDTO //

const { status, data } =
  await apiInstance.stationControllerList(queryStationDTO)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **queryStationDTO** | **QueryStationDTO** |             |       |

### Return type

**CommonResponseListBStation**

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

# **stationControllerReceiveInfo**

> CommonResponseStationVO stationControllerReceiveInfo(stationReceiveDTO)

### Example

```typescript
import { Configuration, StationControllerApi, StationReceiveDTO } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let stationReceiveDTO: StationReceiveDTO //

const { status, data } =
  await apiInstance.stationControllerReceiveInfo(stationReceiveDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **stationReceiveDTO** | **StationReceiveDTO** |             |       |

### Return type

**CommonResponseStationVO**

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

# **stationControllerRemoveStation**

> CommonResponseObject stationControllerRemoveStation()

### Example

```typescript
import { Configuration, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let id: Array<string> // (default to undefined)

const { status, data } = await apiInstance.stationControllerRemoveStation(id)
```

### Parameters

| Name   | Type                    | Description | Notes                 |
| ------ | ----------------------- | ----------- | --------------------- |
| **id** | **Array&lt;string&gt;** |             | defaults to undefined |

### Return type

**CommonResponseObject**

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

# **stationControllerSatelliteList**

> CommonResponseListScreenProviderVo stationControllerSatelliteList(querySatelliteDTO)

### Example

```typescript
import { Configuration, QuerySatelliteDTO, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.stationControllerSatelliteList(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseListScreenProviderVo**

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

# **stationControllerSaveOrUpdateStation**

> CommonResponseObject stationControllerSaveOrUpdateStation(saveStationDTO)

### Example

```typescript
import { Configuration, SaveStationDTO, StationControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new StationControllerApi(configuration)

let saveStationDTO: SaveStationDTO //

const { status, data } =
  await apiInstance.stationControllerSaveOrUpdateStation(saveStationDTO)
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **saveStationDTO** | **SaveStationDTO** |             |       |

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
