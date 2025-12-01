# ParamControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                      | HTTP request                       | Description |
| --------------------------------------------------------------------------- | ---------------------------------- | ----------- |
| [**paramControllerGetAuthRangeParam**](#paramcontrollergetauthrangeparam)   | **POST** /param/getAuthRangeParam  |             |
| [**paramControllerGetErrorParam**](#paramcontrollergeterrorparam)           | **POST** /param/getErrorParam      |             |
| [**paramControllerGetParamAssignInfo**](#paramcontrollergetparamassigninfo) | **POST** /param/getParamAssignInfo |             |
| [**paramControllerGetParamTotal**](#paramcontrollergetparamtotal)           | **POST** /param/getParamTotal      |             |
| [**paramControllerParamGroup**](#paramcontrollerparamgroup)                 | **POST** /param/paramGroup         |             |
| [**paramControllerRefreshParamCache**](#paramcontrollerrefreshparamcache)   | **POST** /param/refreshParamCache  |             |
| [**paramControllerSearchParam**](#paramcontrollersearchparam)               | **POST** /param/searchParam        |             |

# **paramControllerGetAuthRangeParam**

> CommonResponseListVueBigSelectVO paramControllerGetAuthRangeParam(querySatelliteDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.paramControllerGetAuthRangeParam(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetErrorParam**

> CommonResponseListVueBigSelectVO paramControllerGetErrorParam(querySatelliteDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, QuerySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.paramControllerGetErrorParam(querySatelliteDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **querySatelliteDTO** | **QuerySatelliteDTO** |             |       |

### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetParamAssignInfo**

> CommonResponseListVueBigSelectVO paramControllerGetParamAssignInfo(queryAuthParamDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, QueryAuthParamDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let queryAuthParamDTO: QueryAuthParamDTO //

const { status, data } =
  await apiInstance.paramControllerGetParamAssignInfo(queryAuthParamDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **queryAuthParamDTO** | **QueryAuthParamDTO** |             |       |

### Return type

**CommonResponseListVueBigSelectVO**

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

# **paramControllerGetParamTotal**

> CommonResponseParamTotalVo paramControllerGetParamTotal(queryAnySatelliteDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, QueryAnySatelliteDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let queryAnySatelliteDTO: QueryAnySatelliteDTO //

const { status, data } =
  await apiInstance.paramControllerGetParamTotal(queryAnySatelliteDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryAnySatelliteDTO** | **QueryAnySatelliteDTO** |             |       |

### Return type

**CommonResponseParamTotalVo**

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

# **paramControllerParamGroup**

> CommonResponseListPackageGroup paramControllerParamGroup(querySatellitesDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, QuerySatellitesDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let querySatellitesDTO: QuerySatellitesDTO //

const { status, data } =
  await apiInstance.paramControllerParamGroup(querySatellitesDTO)
```

### Parameters

| Name                   | Type                   | Description | Notes |
| ---------------------- | ---------------------- | ----------- | ----- |
| **querySatellitesDTO** | **QuerySatellitesDTO** |             |       |

### Return type

**CommonResponseListPackageGroup**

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

# **paramControllerRefreshParamCache**

> CommonResponseObject paramControllerRefreshParamCache()

### Example

```typescript
import {
    ParamControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ParamControllerApi(configuration);

let data: string; // (default to undefined)

const { status, data } = await apiInstance.paramControllerRefreshParamCache(
    data
);
```

### Parameters

| Name     | Type         | Description | Notes                 |
| -------- | ------------ | ----------- | --------------------- |
| **data** | [**string**] |             | defaults to undefined |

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

# **paramControllerSearchParam**

> CommonResponseListSearchParamVo paramControllerSearchParam(searchParamDTO)

### Example

```typescript
import { Configuration, ParamControllerApi, SearchParamDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamControllerApi(configuration)

let searchParamDTO: SearchParamDTO //

const { status, data } =
  await apiInstance.paramControllerSearchParam(searchParamDTO)
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **searchParamDTO** | **SearchParamDTO** |             |       |

### Return type

**CommonResponseListSearchParamVo**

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
