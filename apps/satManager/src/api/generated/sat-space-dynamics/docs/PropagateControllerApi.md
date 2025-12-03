# PropagateControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                                    | HTTP request                              | Description |
| ----------------------------------------------------------------------------------------- | ----------------------------------------- | ----------- |
| [**propagateControllerGetOrbitalPeriod**](#propagatecontrollergetorbitalperiod)           | **POST** /propagate/getOrbitalPeriod      |             |
| [**propagateControllerPropagatePeriodNumber**](#propagatecontrollerpropagateperiodnumber) | **POST** /propagate/propagatePeriodNumber |             |

# **propagateControllerGetOrbitalPeriod**

> CommonResponseLong propagateControllerGetOrbitalPeriod(orbitalPeriodDTO)

### Example

```typescript
import { Configuration, OrbitalPeriodDTO, PropagateControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new PropagateControllerApi(configuration)

let orbitalPeriodDTO: OrbitalPeriodDTO //

const { status, data } =
  await apiInstance.propagateControllerGetOrbitalPeriod(orbitalPeriodDTO)
```

### Parameters

| Name                 | Type                 | Description | Notes |
| -------------------- | -------------------- | ----------- | ----- |
| **orbitalPeriodDTO** | **OrbitalPeriodDTO** |             |       |

### Return type

**CommonResponseLong**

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

# **propagateControllerPropagatePeriodNumber**

> CommonResponseInteger propagateControllerPropagatePeriodNumber(periodNumberDTO)

### Example

```typescript
import { Configuration, PeriodNumberDTO, PropagateControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new PropagateControllerApi(configuration)

let periodNumberDTO: PeriodNumberDTO //

const { status, data } =
  await apiInstance.propagateControllerPropagatePeriodNumber(periodNumberDTO)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **periodNumberDTO** | **PeriodNumberDTO** |             |       |

### Return type

**CommonResponseInteger**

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
