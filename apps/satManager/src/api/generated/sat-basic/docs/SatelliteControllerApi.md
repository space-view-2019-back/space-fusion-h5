# SatelliteControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                                  | HTTP request                                     | Description |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------- |
| [**satelliteControllerGetInstructionVirtualChannel**](#satellitecontrollergetinstructionvirtualchannel) | **POST** /satellite/getInstructionVirtualChannel |             |
| [**satelliteControllerList**](#satellitecontrollerlist)                                                 | **POST** /satellite/list                         |             |
| [**satelliteControllerLockStatus**](#satellitecontrollerlockstatus)                                     | **GET** /satellite/lockStatus                    |             |
| [**satelliteControllerQueryAuthedSatellite**](#satellitecontrollerqueryauthedsatellite)                 | **GET** /satellite/queryAuthedSatellite          |             |
| [**satelliteControllerToggleSatelliteStatus**](#satellitecontrollertogglesatellitestatus)               | **POST** /satellite/toggleSatelliteStatus        |             |
| [**satelliteControllerTotalInfo**](#satellitecontrollertotalinfo)                                       | **GET** /satellite/totalInfo                     |             |
| [**satelliteControllerUpdateAvatar**](#satellitecontrollerupdateavatar)                                 | **POST** /satellite/updateAvatar                 |             |
| [**satelliteControllerUpdateSatellite**](#satellitecontrollerupdatesatellite)                           | **POST** /satellite/updateSatellite              |             |

# **satelliteControllerGetInstructionVirtualChannel**

> CommonResponseMapStringString satelliteControllerGetInstructionVirtualChannel(querySatelliteDTO)

### Example

```typescript
import { Configuration, QuerySatelliteDTO, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.satelliteControllerGetInstructionVirtualChannel(
    querySatelliteDTO
  )
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseMapStringString**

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

# **satelliteControllerList**

> CommonResponseListShowSatelliteVo satelliteControllerList(querySatelliteListDTO)

### Example

```typescript
import {
  Configuration,
  QuerySatelliteListDTO,
  SatelliteControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let querySatelliteListDTO: QuerySatelliteListDTO //

const { status, data } = await apiInstance.satelliteControllerList(
  querySatelliteListDTO
)
```

### Parameters

| Name                      | Type                      | Description | Notes |
| ------------------------- | ------------------------- | ----------- | ----- |
| **querySatelliteListDTO** | **QuerySatelliteListDTO** |             |       |

### Return type

**CommonResponseListShowSatelliteVo**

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

# **satelliteControllerLockStatus**

> CommonResponseBoolean satelliteControllerLockStatus()

### Example

```typescript
import { Configuration, QuerySatelliteDTO, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let satelliteDTO: QuerySatelliteDTO // (default to undefined)

const { status, data } =
  await apiInstance.satelliteControllerLockStatus(satelliteDTO)
```

### Parameters

| Name             | Type                  | Description | Notes                 |
| ---------------- | --------------------- | ----------- | --------------------- |
| **satelliteDTO** | **QuerySatelliteDTO** |             | defaults to undefined |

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

# **satelliteControllerQueryAuthedSatellite**

> CommonResponseMapStringListBSatellite satelliteControllerQueryAuthedSatellite()

### Example

```typescript
import { Configuration, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let type: number // (optional) (default to undefined)

const { status, data } =
  await apiInstance.satelliteControllerQueryAuthedSatellite(type)
```

### Parameters

| Name     | Type         | Description | Notes                            |
| -------- | ------------ | ----------- | -------------------------------- |
| **type** | [**number**] |             | (optional) defaults to undefined |

### Return type

**CommonResponseMapStringListBSatellite**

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

# **satelliteControllerToggleSatelliteStatus**

> CommonResponseObject satelliteControllerToggleSatelliteStatus(querySatelliteDTO)

### Example

```typescript
import { Configuration, QuerySatelliteDTO, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.satelliteControllerToggleSatelliteStatus(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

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

# **satelliteControllerTotalInfo**

> CommonResponseSatelliteTotalVo satelliteControllerTotalInfo()

### Example

```typescript
import { Configuration, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

const { status, data } = await apiInstance.satelliteControllerTotalInfo()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseSatelliteTotalVo**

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

# **satelliteControllerUpdateAvatar**

> CommonResponseString satelliteControllerUpdateAvatar()

### Example

```typescript
import { Configuration, SatelliteControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let satelliteId: string // (default to undefined)
let file: File // (default to undefined)

const { status, data } = await apiInstance.satelliteControllerUpdateAvatar(
  satelliteId,
  file
)
```

### Parameters

| Name            | Type         | Description | Notes                 |
| --------------- | ------------ | ----------- | --------------------- |
| **satelliteId** | [**string**] |             | defaults to undefined |
| **file**        | [**File**]   |             | defaults to undefined |

### Return type

**CommonResponseString**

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

# **satelliteControllerUpdateSatellite**

> CommonResponse satelliteControllerUpdateSatellite(saveSatelliteVo)

### Example

```typescript
import { Configuration, SatelliteControllerApi, SaveSatelliteVo } from './api'

const configuration = new Configuration()
const apiInstance = new SatelliteControllerApi(configuration)

let saveSatelliteVo: SaveSatelliteVo //

const { status, data } =
  await apiInstance.satelliteControllerUpdateSatellite(saveSatelliteVo)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **saveSatelliteVo** | **SaveSatelliteVo** |             |       |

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
