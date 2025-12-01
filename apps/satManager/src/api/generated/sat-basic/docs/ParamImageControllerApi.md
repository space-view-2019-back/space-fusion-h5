# ParamImageControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                      | HTTP request                      | Description |
| --------------------------------------------------------------------------- | --------------------------------- | ----------- |
| [**paramImageControllerList**](#paramimagecontrollerlist)                   | **POST** /paramImage/list         |             |
| [**paramImageControllerSatelliteList**](#paramimagecontrollersatellitelist) | **GET** /paramImage/satelliteList |             |

# **paramImageControllerList**

> CommonResponseObject paramImageControllerList(queryParamImageDto)

### Example

```typescript
import {
  Configuration,
  ParamImageControllerApi,
  QueryParamImageDto,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamImageControllerApi(configuration)

let queryParamImageDto: QueryParamImageDto //

const { status, data } =
  await apiInstance.paramImageControllerList(queryParamImageDto)
```

### Parameters

| Name                   | Type                   | Description | Notes |
| ---------------------- | ---------------------- | ----------- | ----- |
| **queryParamImageDto** | **QueryParamImageDto** |             |       |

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

# **paramImageControllerSatelliteList**

> CommonResponseObject paramImageControllerSatelliteList()

### Example

```typescript
import { Configuration, ParamImageControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ParamImageControllerApi(configuration)

const { status, data } = await apiInstance.paramImageControllerSatelliteList()
```

### Parameters

This endpoint does not have any parameters.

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
