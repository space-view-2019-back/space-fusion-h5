# OrbitControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-space-dynamics*

| Method                                                                            | HTTP request                          | Description |
| --------------------------------------------------------------------------------- | ------------------------------------- | ----------- |
| [**orbitControllerMeanOrbitChart**](#orbitcontrollermeanorbitchart)               | **POST** /orbit/meanOrbitChart        |             |
| [**orbitControllerMeanOrbitElementChart**](#orbitcontrollermeanorbitelementchart) | **POST** /orbit/meanOrbitElementChart |             |
| [**orbitControllerMeanOrbitList**](#orbitcontrollermeanorbitlist)                 | **POST** /orbit/meanOrbitList         |             |
| [**orbitControllerSateFormation**](#orbitcontrollersateformation)                 | **POST** /orbit/sateFormation         |             |
| [**orbitControllerSateFormationTest**](#orbitcontrollersateformationtest)         | **POST** /orbit/sateFormationTest     |             |
| [**orbitControllerTest**](#orbitcontrollertest)                                   | **POST** /orbit/test2                 |             |

# **orbitControllerMeanOrbitChart**

> CommonResponseObject orbitControllerMeanOrbitChart(querySignSatMeanOrbitDTO)

### Example

```typescript
import {
  Configuration,
  OrbitControllerApi,
  QuerySignSatMeanOrbitDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

let querySignSatMeanOrbitDTO: QuerySignSatMeanOrbitDTO //

const { status, data } = await apiInstance.orbitControllerMeanOrbitChart(
  querySignSatMeanOrbitDTO
)
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **querySignSatMeanOrbitDTO** | **QuerySignSatMeanOrbitDTO** |             |       |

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

# **orbitControllerMeanOrbitElementChart**

> CommonResponseObject orbitControllerMeanOrbitElementChart(queryMeanOrbitElementDTO)

### Example

```typescript
import {
  Configuration,
  OrbitControllerApi,
  QueryMeanOrbitElementDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

let queryMeanOrbitElementDTO: QueryMeanOrbitElementDTO //

const { status, data } = await apiInstance.orbitControllerMeanOrbitElementChart(
  queryMeanOrbitElementDTO
)
```

### Parameters

| Name                         | Type                         | Description | Notes |
| ---------------------------- | ---------------------------- | ----------- | ----- |
| **queryMeanOrbitElementDTO** | **QueryMeanOrbitElementDTO** |             |       |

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

# **orbitControllerMeanOrbitList**

> CommonResponseObject orbitControllerMeanOrbitList(queryMeanOrbitDTO)

### Example

```typescript
import { Configuration, OrbitControllerApi, QueryMeanOrbitDTO } from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

let queryMeanOrbitDTO: QueryMeanOrbitDTO //

const { status, data } =
  await apiInstance.orbitControllerMeanOrbitList(queryMeanOrbitDTO)
```

### Parameters

| Name                  | Type                  | Description | Notes |
| --------------------- | --------------------- | ----------- | ----- |
| **queryMeanOrbitDTO** | **QueryMeanOrbitDTO** |             |       |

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

# **orbitControllerSateFormation**

> CommonResponseSateFormationVo orbitControllerSateFormation(querySateFormationDto)

### Example

```typescript
import { Configuration, OrbitControllerApi, QuerySateFormationDto } from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

let querySateFormationDto: QuerySateFormationDto //

const { status, data } = await apiInstance.orbitControllerSateFormation(
  querySateFormationDto
)
```

### Parameters

| Name                      | Type                      | Description | Notes |
| ------------------------- | ------------------------- | ----------- | ----- |
| **querySateFormationDto** | **QuerySateFormationDto** |             |       |

### Return type

**CommonResponseSateFormationVo**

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

# **orbitControllerSateFormationTest**

> CommonResponseSateFormationVo orbitControllerSateFormationTest(querySateFormationDto)

### Example

```typescript
import { Configuration, OrbitControllerApi, QuerySateFormationDto } from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

let querySateFormationDto: QuerySateFormationDto //

const { status, data } = await apiInstance.orbitControllerSateFormationTest(
  querySateFormationDto
)
```

### Parameters

| Name                      | Type                      | Description | Notes |
| ------------------------- | ------------------------- | ----------- | ----- |
| **querySateFormationDto** | **QuerySateFormationDto** |             |       |

### Return type

**CommonResponseSateFormationVo**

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

# **orbitControllerTest**

> CommonResponseObject orbitControllerTest()

### Example

```typescript
import { Configuration, OrbitControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new OrbitControllerApi(configuration)

const { status, data } = await apiInstance.orbitControllerTest()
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
