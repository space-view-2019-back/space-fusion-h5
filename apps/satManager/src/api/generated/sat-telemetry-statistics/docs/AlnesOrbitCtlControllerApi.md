# AlnesOrbitCtlControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

| Method                            | HTTP request                         | Description |
| --------------------------------- | ------------------------------------ | ----------- |
| [**autoCalc**](#autocalc)         | **POST** /alnesOrbitCtl/autoCalc     |             |
| [**generateFile**](#generatefile) | **POST** /alnesOrbitCtl/generateFile |             |
| [**listPage1**](#listpage1)       | **POST** /alnesOrbitCtl/listPage     |             |
| [**manualCalc**](#manualcalc)     | **POST** /alnesOrbitCtl/manualCalc   |             |

# **autoCalc**

> CommonResponseObject autoCalc()

### Example

```typescript
import { AlnesOrbitCtlControllerApi, Configuration } from './api'

const configuration = new Configuration()
const apiInstance = new AlnesOrbitCtlControllerApi(configuration)

let telemetryPlanId: string // (default to undefined)

const { status, data } = await apiInstance.autoCalc(telemetryPlanId)
```

### Parameters

| Name                | Type         | Description | Notes                 |
| ------------------- | ------------ | ----------- | --------------------- |
| **telemetryPlanId** | [**string**] |             | defaults to undefined |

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

# **generateFile**

> CommonResponseObject generateFile(generateOrbitalCtlPlanDTO)

### Example

```typescript
import {
  AlnesOrbitCtlControllerApi,
  Configuration,
  GenerateOrbitalCtlPlanDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new AlnesOrbitCtlControllerApi(configuration)

let generateOrbitalCtlPlanDTO: GenerateOrbitalCtlPlanDTO //

const { status, data } = await apiInstance.generateFile(
  generateOrbitalCtlPlanDTO
)
```

### Parameters

| Name                          | Type                          | Description | Notes |
| ----------------------------- | ----------------------------- | ----------- | ----- |
| **generateOrbitalCtlPlanDTO** | **GenerateOrbitalCtlPlanDTO** |             |       |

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

# **listPage1**

> CommonResponsePageBAlnesOrbitCtl listPage1(queryOrbitalCtlCalcDTO)

### Example

```typescript
import {
  AlnesOrbitCtlControllerApi,
  Configuration,
  QueryOrbitalCtlCalcDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new AlnesOrbitCtlControllerApi(configuration)

let queryOrbitalCtlCalcDTO: QueryOrbitalCtlCalcDTO //

const { status, data } = await apiInstance.listPage1(queryOrbitalCtlCalcDTO)
```

### Parameters

| Name                       | Type                       | Description | Notes |
| -------------------------- | -------------------------- | ----------- | ----- |
| **queryOrbitalCtlCalcDTO** | **QueryOrbitalCtlCalcDTO** |             |       |

### Return type

**CommonResponsePageBAlnesOrbitCtl**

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

# **manualCalc**

> CommonResponseObject manualCalc(orbitalCtlManualCalcParamDTO)

### Example

```typescript
import {
  AlnesOrbitCtlControllerApi,
  Configuration,
  OrbitalCtlManualCalcParamDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new AlnesOrbitCtlControllerApi(configuration)

let orbitalCtlManualCalcParamDTO: OrbitalCtlManualCalcParamDTO //

const { status, data } = await apiInstance.manualCalc(
  orbitalCtlManualCalcParamDTO
)
```

### Parameters

| Name                             | Type                             | Description | Notes |
| -------------------------------- | -------------------------------- | ----------- | ----- |
| **orbitalCtlManualCalcParamDTO** | **OrbitalCtlManualCalcParamDTO** |             |       |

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
