# OrekitControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                                                      | HTTP request                                       | Description |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ----------- |
| [**orekitControllerAnalyseAllYawAngleVisibilityBatch**](#orekitcontrolleranalyseallyawanglevisibilitybatch) | **POST** /orekit/analyseAllYawAngleVisibilityBatch |             |
| [**orekitControllerAnalyseAreaVisibility**](#orekitcontrolleranalyseareavisibility)                         | **POST** /orekit/analyseAreaVisibility             |             |
| [**orekitControllerAnalyseFovTrack**](#orekitcontrolleranalysefovtrack)                                     | **POST** /orekit/analyseFovTrack                   |             |
| [**orekitControllerAnalyseStationVisibility**](#orekitcontrolleranalysestationvisibility)                   | **POST** /orekit/analyseStationVisibility          |             |
| [**orekitControllerAnalyseYawAngleRange**](#orekitcontrolleranalyseyawanglerange)                           | **POST** /orekit/analyseYawAngleRange              |             |

# **orekitControllerAnalyseAllYawAngleVisibilityBatch**

> CommonResponseObject orekitControllerAnalyseAllYawAngleVisibilityBatch(imagingAnalysisConditionDTO)

### Example

```typescript
import { Configuration, OrekitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new OrekitControllerApi(configuration)

let imagingAnalysisConditionDTO: Array<ImagingAnalysisConditionDTO> //

const { status, data } =
  await apiInstance.orekitControllerAnalyseAllYawAngleVisibilityBatch(
    imagingAnalysisConditionDTO
  )
```

### Parameters

| Name                            | Type                                   | Description | Notes |
| ------------------------------- | -------------------------------------- | ----------- | ----- |
| **imagingAnalysisConditionDTO** | **Array<ImagingAnalysisConditionDTO>** |             |       |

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

# **orekitControllerAnalyseAreaVisibility**

> CommonResponseObject orekitControllerAnalyseAreaVisibility(imagingAnalysisConditionDTO)

### Example

```typescript
import {
  Configuration,
  ImagingAnalysisConditionDTO,
  OrekitControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrekitControllerApi(configuration)

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO //

const { status, data } =
  await apiInstance.orekitControllerAnalyseAreaVisibility(
    imagingAnalysisConditionDTO
  )
```

### Parameters

| Name                            | Type                            | Description | Notes |
| ------------------------------- | ------------------------------- | ----------- | ----- |
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO** |             |       |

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

# **orekitControllerAnalyseFovTrack**

> CommonResponseObject orekitControllerAnalyseFovTrack(imagingAnalysisConditionDTO)

### Example

```typescript
import {
  Configuration,
  ImagingAnalysisConditionDTO,
  OrekitControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrekitControllerApi(configuration)

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO //

const { status, data } = await apiInstance.orekitControllerAnalyseFovTrack(
  imagingAnalysisConditionDTO
)
```

### Parameters

| Name                            | Type                            | Description | Notes |
| ------------------------------- | ------------------------------- | ----------- | ----- |
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO** |             |       |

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

# **orekitControllerAnalyseStationVisibility**

> CommonResponseListStationVisibilityResult orekitControllerAnalyseStationVisibility(stationVisibilityAnalysisDTO)

### Example

```typescript
import {
  Configuration,
  OrekitControllerApi,
  StationVisibilityAnalysisDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrekitControllerApi(configuration)

let stationVisibilityAnalysisDTO: StationVisibilityAnalysisDTO //

const { status, data } =
  await apiInstance.orekitControllerAnalyseStationVisibility(
    stationVisibilityAnalysisDTO
  )
```

### Parameters

| Name                             | Type                             | Description | Notes |
| -------------------------------- | -------------------------------- | ----------- | ----- |
| **stationVisibilityAnalysisDTO** | **StationVisibilityAnalysisDTO** |             |       |

### Return type

**CommonResponseListStationVisibilityResult**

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

# **orekitControllerAnalyseYawAngleRange**

> CommonResponseObject orekitControllerAnalyseYawAngleRange(imagingAnalysisConditionDTO)

### Example

```typescript
import {
  Configuration,
  ImagingAnalysisConditionDTO,
  OrekitControllerApi,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrekitControllerApi(configuration)

let imagingAnalysisConditionDTO: ImagingAnalysisConditionDTO //

const { status, data } = await apiInstance.orekitControllerAnalyseYawAngleRange(
  imagingAnalysisConditionDTO
)
```

### Parameters

| Name                            | Type                            | Description | Notes |
| ------------------------------- | ------------------------------- | ----------- | ----- |
| **imagingAnalysisConditionDTO** | **ImagingAnalysisConditionDTO** |             |       |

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
