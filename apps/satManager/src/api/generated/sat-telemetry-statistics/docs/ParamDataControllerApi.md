# ParamDataControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-telemetry-statistics*

| Method                                  | HTTP request                        | Description |
| --------------------------------------- | ----------------------------------- | ----------- |
| [**analyze**](#analyze)                 | **GET** /paramData/analyze          |             |
| [**analyze1**](#analyze1)               | **HEAD** /paramData/analyze         |             |
| [**analyze2**](#analyze2)               | **POST** /paramData/analyze         |             |
| [**analyze3**](#analyze3)               | **PUT** /paramData/analyze          |             |
| [**analyze4**](#analyze4)               | **PATCH** /paramData/analyze        |             |
| [**analyze5**](#analyze5)               | **DELETE** /paramData/analyze       |             |
| [**analyze6**](#analyze6)               | **OPTIONS** /paramData/analyze      |             |
| [**exportToExcel**](#exporttoexcel)     | **POST** /paramData/exportToExcel   |             |
| [**imageGenerate**](#imagegenerate)     | **POST** /paramData/imageGenerate   |             |
| [**joinParam**](#joinparam)             | **POST** /paramData/joinParam       |             |
| [**joinParam1**](#joinparam1)           | **POST** /paramData/joiInstruction  |             |
| [**paramList**](#paramlist)             | **POST** /paramData/paramList       |             |
| [**query**](#query)                     | **POST** /paramData/query           |             |
| [**queryForEcharts**](#queryforecharts) | **POST** /paramData/queryForEcharts |             |
| [**queryForTable**](#queryfortable)     | **POST** /paramData/queryForTable   |             |
| [**queryParam**](#queryparam)           | **POST** /paramData/queryParam      |             |
| [**sbtParamData**](#sbtparamdata)       | **POST** /paramData/sbtQuery        |             |
| [**unpackPackage**](#unpackpackage)     | **POST** /paramData/unpackPackage   |             |

# **analyze**

> CommonResponseMapLongMapStringListParamReportVO analyze()

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO // (default to undefined)

const { status, data } = await apiInstance.analyze(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes                 |
| ------------------------ | ------------------------ | ----------- | --------------------- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             | defaults to undefined |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze1**

> CommonResponseMapLongMapStringListParamReportVO analyze1(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze1(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze2**

> CommonResponseMapLongMapStringListParamReportVO analyze2(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze2(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze3**

> CommonResponseMapLongMapStringListParamReportVO analyze3(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze3(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze4**

> CommonResponseMapLongMapStringListParamReportVO analyze4(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze4(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze5**

> CommonResponseMapLongMapStringListParamReportVO analyze5(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze5(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **analyze6**

> CommonResponseMapLongMapStringListParamReportVO analyze6(batchParamAnalyzeDTO)

### Example

```typescript
import {
  BatchParamAnalyzeDTO,
  Configuration,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let batchParamAnalyzeDTO: BatchParamAnalyzeDTO //

const { status, data } = await apiInstance.analyze6(batchParamAnalyzeDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **batchParamAnalyzeDTO** | **BatchParamAnalyzeDTO** |             |       |

### Return type

**CommonResponseMapLongMapStringListParamReportVO**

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

# **exportToExcel**

> exportToExcel(paramDataQueryConditionDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  ParamDataQueryConditionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO //

const { status, data } = await apiInstance.exportToExcel(
  paramDataQueryConditionDTO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO** |             |       |

### Return type

void (empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: Not defined

### HTTP response details

| Status code | Description | Response headers |
| ----------- | ----------- | ---------------- |
| **200**     | OK          | -                |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **imageGenerate**

> CommonResponseObject imageGenerate(bTelemetryPlan)

### Example

```typescript
import { BTelemetryPlan, Configuration, ParamDataControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let bTelemetryPlan: BTelemetryPlan //

const { status, data } = await apiInstance.imageGenerate(bTelemetryPlan)
```

### Parameters

| Name               | Type               | Description | Notes |
| ------------------ | ------------------ | ----------- | ----- |
| **bTelemetryPlan** | **BTelemetryPlan** |             |       |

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

# **joinParam**

> CommonResponseListParamJoinParamVo joinParam(paramJoinParamDTO)

### Example

```typescript
import { Configuration, ParamDataControllerApi, ParamJoinParamDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let paramJoinParamDTO: ParamJoinParamDTO //

const { status, data } = await apiInstance.joinParam(paramJoinParamDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **paramJoinParamDTO** | **ParamJoinParamDTO** |             |       |

### Return type

**CommonResponseListParamJoinParamVo**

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

# **joinParam1**

> CommonResponsePageInstructionJoinParamVo joinParam1(instructionJoinParamDTO)

### Example

```typescript
import {
  Configuration,
  InstructionJoinParamDTO,
  ParamDataControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let instructionJoinParamDTO: InstructionJoinParamDTO //

const { status, data } = await apiInstance.joinParam1(instructionJoinParamDTO)
```

### Parameters

| Name                        | Type                        | Description | Notes |
| --------------------------- | --------------------------- | ----------- | ----- |
| **instructionJoinParamDTO** | **InstructionJoinParamDTO** |             |       |

### Return type

**CommonResponsePageInstructionJoinParamVo**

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

# **paramList**

> CommonResponseListAnomalyAnalyzeParamVo paramList(queryParamDataDTO)

### Example

```typescript
import { Configuration, ParamDataControllerApi, QueryParamDataDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let queryParamDataDTO: QueryParamDataDTO //

const { status, data } = await apiInstance.paramList(queryParamDataDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **queryParamDataDTO** | **QueryParamDataDTO** |             |       |

### Return type

**CommonResponseListAnomalyAnalyzeParamVo**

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

# **query**

> CommonResponseObject query(paramDataQueryConditionDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  ParamDataQueryConditionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO //

const { status, data } = await apiInstance.query(paramDataQueryConditionDTO)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO** |             |       |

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

# **queryForEcharts**

> CommonResponseObject queryForEcharts(paramDataQueryConditionDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  ParamDataQueryConditionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO //

const { status, data } = await apiInstance.queryForEcharts(
  paramDataQueryConditionDTO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO** |             |       |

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

# **queryForTable**

> CommonResponseListMapStringObject queryForTable(paramDataQueryConditionDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  ParamDataQueryConditionDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let paramDataQueryConditionDTO: ParamDataQueryConditionDTO //

const { status, data } = await apiInstance.queryForTable(
  paramDataQueryConditionDTO
)
```

### Parameters

| Name                           | Type                           | Description | Notes |
| ------------------------------ | ------------------------------ | ----------- | ----- |
| **paramDataQueryConditionDTO** | **ParamDataQueryConditionDTO** |             |       |

### Return type

**CommonResponseListMapStringObject**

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

# **queryParam**

> CommonResponseMapStringListBParamData queryParam(queryParamDataDTO)

### Example

```typescript
import { Configuration, ParamDataControllerApi, QueryParamDataDTO } from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let queryParamDataDTO: QueryParamDataDTO //

const { status, data } = await apiInstance.queryParam(queryParamDataDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **queryParamDataDTO** | **QueryParamDataDTO** |             |       |

### Return type

**CommonResponseMapStringListBParamData**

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

# **sbtParamData**

> CommonResponseObject sbtParamData(querySbtParamDataDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  QuerySbtParamDataDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let querySbtParamDataDTO: QuerySbtParamDataDTO //

const { status, data } = await apiInstance.sbtParamData(querySbtParamDataDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **querySbtParamDataDTO** | **QuerySbtParamDataDTO** |             |       |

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

# **unpackPackage**

> CommonResponseListPackageParamVo unpackPackage(queryPackageParamDTO)

### Example

```typescript
import {
  Configuration,
  ParamDataControllerApi,
  QueryPackageParamDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new ParamDataControllerApi(configuration)

let queryPackageParamDTO: QueryPackageParamDTO //

const { status, data } = await apiInstance.unpackPackage(queryPackageParamDTO)
```

### Parameters

| Name                     | Type                     | Description | Notes |
| ------------------------ | ------------------------ | ----------- | ----- |
| **queryPackageParamDTO** | **QueryPackageParamDTO** |             |       |

### Return type

**CommonResponseListPackageParamVo**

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
