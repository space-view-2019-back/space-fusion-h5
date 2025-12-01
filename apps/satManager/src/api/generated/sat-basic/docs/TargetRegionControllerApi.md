# TargetRegionControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                            | HTTP request                  | Description |
| ----------------------------------------------------------------- | ----------------------------- | ----------- |
| [**targetRegionControllerList**](#targetregioncontrollerlist)     | **GET** /targetRegion/list    |             |
| [**targetRegionControllerRemove**](#targetregioncontrollerremove) | **POST** /targetRegion/remove |             |
| [**targetRegionControllerSave**](#targetregioncontrollersave)     | **POST** /targetRegion/save   |             |

# **targetRegionControllerList**

> CommonResponseObject targetRegionControllerList()

### Example

```typescript
import { Configuration, TargetRegionControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new TargetRegionControllerApi(configuration)

const { status, data } = await apiInstance.targetRegionControllerList()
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

# **targetRegionControllerRemove**

> CommonResponseObject targetRegionControllerRemove()

### Example

```typescript
import { Configuration, TargetRegionControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new TargetRegionControllerApi(configuration)

let dataId: string // (default to undefined)

const { status, data } = await apiInstance.targetRegionControllerRemove(dataId)
```

### Parameters

| Name       | Type         | Description | Notes                 |
| ---------- | ------------ | ----------- | --------------------- |
| **dataId** | [**string**] |             | defaults to undefined |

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

# **targetRegionControllerSave**

> CommonResponseObject targetRegionControllerSave(saveTargetRegionDTO)

### Example

```typescript
import {
  Configuration,
  SaveTargetRegionDTO,
  TargetRegionControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new TargetRegionControllerApi(configuration)

let saveTargetRegionDTO: SaveTargetRegionDTO //

const { status, data } =
  await apiInstance.targetRegionControllerSave(saveTargetRegionDTO)
```

### Parameters

| Name                    | Type                    | Description | Notes |
| ----------------------- | ----------------------- | ----------- | ----- |
| **saveTargetRegionDTO** | **SaveTargetRegionDTO** |             |       |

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
