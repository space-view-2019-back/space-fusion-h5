# InstructionGroupControllerApi

All URIs are relative to *http://10.67.206.150:32101/sat-basic*

| Method                                                                                | HTTP request                            | Description |
| ------------------------------------------------------------------------------------- | --------------------------------------- | ----------- |
| [**instructionGroupControllerGetList**](#instructiongroupcontrollergetlist)           | **POST** /instructionGroup/getList      |             |
| [**instructionGroupControllerGetMapping**](#instructiongroupcontrollergetmapping)     | **POST** /instructionGroup/getMapping   |             |
| [**instructionGroupControllerRemove**](#instructiongroupcontrollerremove)             | **POST** /instructionGroup/remove       |             |
| [**instructionGroupControllerSaveOrUpdate**](#instructiongroupcontrollersaveorupdate) | **POST** /instructionGroup/saveOrUpdate |             |

# **instructionGroupControllerGetList**

> CommonResponseObject instructionGroupControllerGetList(querySatelliteDTO)

### Example

```typescript
import {
  Configuration,
  InstructionGroupControllerApi,
  QuerySatelliteDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new InstructionGroupControllerApi(configuration)

let querySatelliteDTO: QuerySatelliteDTO //

const { status, data } =
  await apiInstance.instructionGroupControllerGetList(querySatelliteDTO)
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

# **instructionGroupControllerGetMapping**

> CommonResponseMapLongString instructionGroupControllerGetMapping()

### Example

```typescript
import { Configuration, InstructionGroupControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new InstructionGroupControllerApi(configuration)

const { status, data } =
  await apiInstance.instructionGroupControllerGetMapping()
```

### Parameters

This endpoint does not have any parameters.

### Return type

**CommonResponseMapLongString**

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

# **instructionGroupControllerRemove**

> CommonResponseObject instructionGroupControllerRemove()

### Example

```typescript
import { Configuration, InstructionGroupControllerApi } from './api'

const configuration = new Configuration()
const apiInstance = new InstructionGroupControllerApi(configuration)

let groupId: string // (default to undefined)

const { status, data } =
  await apiInstance.instructionGroupControllerRemove(groupId)
```

### Parameters

| Name        | Type         | Description | Notes                 |
| ----------- | ------------ | ----------- | --------------------- |
| **groupId** | [**string**] |             | defaults to undefined |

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

# **instructionGroupControllerSaveOrUpdate**

> CommonResponseObject instructionGroupControllerSaveOrUpdate(saveInsGroupDTO)

### Example

```typescript
import {
  Configuration,
  InstructionGroupControllerApi,
  SaveInsGroupDTO,
} from './api'

const configuration = new Configuration()
const apiInstance = new InstructionGroupControllerApi(configuration)

let saveInsGroupDTO: SaveInsGroupDTO //

const { status, data } =
  await apiInstance.instructionGroupControllerSaveOrUpdate(saveInsGroupDTO)
```

### Parameters

| Name                | Type                | Description | Notes |
| ------------------- | ------------------- | ----------- | ----- |
| **saveInsGroupDTO** | **SaveInsGroupDTO** |             |       |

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
